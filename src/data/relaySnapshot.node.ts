// Relay mode: the office runs on a remote host (e.g. a VPS) that has no access
// to OpenBot's `openbot.db`. A small sync agent next to OpenBot
// (`scripts/sync-agent.ts`) reads the database locally and pushes the same
// browser-safe snapshot `/api/agents` would serve. This module keeps the last
// snapshot received and, optionally, mirrors it to a JSON file so a container
// restart does not blank the board until the next push.
//
// Nothing here touches SQLite. The relay only ever stores what the agent sent.

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createHash, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';
import { ACTIVITY_KINDS, AGENT_PHASES } from './openbotSource.ts';

export function isRelayMode(): boolean {
  return (process.env.OFFICE_MODE ?? '').trim().toLowerCase() === 'relay';
}

const activitySchema = z.object({
  kind: z.enum(ACTIVITY_KINDS),
  variant: z.string().max(64).optional(),
  priority: z.number(),
  resetsAt: z.string().max(64).optional(),
});

const relayAgentSchema = z.object({
  agentId: z.string().min(1).max(128),
  name: z.string().max(256),
  role: z.string().max(256),
  avatarColor: z.string().max(64).nullable(),
  avatarHue: z.number(),
  avatarSeed: z.string().max(128).nullable(),
  workspaceBytes: z.number().int().nonnegative().nullable(),
  phase: z.enum(AGENT_PHASES),
  activity: activitySchema.nullable(),
  unreadCount: z.number().int().nonnegative(),
});

const RELAY_AVATAR_MIME = ['image/webp', 'image/png', 'image/jpeg', 'image/gif'] as const;
const AVATAR_MAX_B64 = Math.ceil((2 * 1024 * 1024 * 4) / 3) + 4;

const avatarSchema = z.object({
  mime: z.enum(RELAY_AVATAR_MIME),
  data: z.string().max(AVATAR_MAX_B64),
});

/**
 * Wire shape of `POST /api/sync`. `avatar` is optional on purpose: the agent
 * only sends the image when it changed, and an absent field keeps the last one.
 * `null` means "no avatar any more".
 */
export const syncPayloadSchema = z.object({
  agents: z.array(relayAgentSchema).max(500),
  profile: z.object({ name: z.string().max(64).nullable() }),
  avatar: avatarSchema.nullable().optional(),
});

export type SyncPayload = z.infer<typeof syncPayloadSchema>;
export type RelayAgent = z.infer<typeof relayAgentSchema>;

interface Snapshot {
  agents: RelayAgent[];
  profile: { name: string | null };
  avatar: { mime: string; data: string } | null;
  receivedAt: number;
}

let snapshot: Snapshot | null = null;
let loadedFromDisk = false;

function snapshotFile(): string | null {
  const file = process.env.OFFICE_SNAPSHOT_FILE?.trim();
  return file ? file : null;
}

const storedSchema = syncPayloadSchema.extend({ receivedAt: z.number() });

function loadFromDisk(): void {
  if (loadedFromDisk) return;
  loadedFromDisk = true;
  const file = snapshotFile();
  if (!file || !existsSync(file)) return;
  try {
    const parsed = storedSchema.parse(JSON.parse(readFileSync(file, 'utf8')));
    snapshot = {
      agents: parsed.agents,
      profile: parsed.profile,
      avatar: parsed.avatar ?? null,
      receivedAt: parsed.receivedAt,
    };
  } catch (err) {
    console.error('[relay] ignoring unreadable snapshot file:', err instanceof Error ? err.message : err);
  }
}

function persist(): void {
  const file = snapshotFile();
  if (!file || !snapshot) return;
  try {
    mkdirSync(dirname(file), { recursive: true });
    const tmp = `${file}.tmp`;
    writeFileSync(tmp, JSON.stringify(snapshot));
    renameSync(tmp, file);
  } catch (err) {
    console.error('[relay] could not persist snapshot:', err instanceof Error ? err.message : err);
  }
}

export function storeSnapshot(payload: SyncPayload, now = Date.now()): void {
  loadFromDisk();
  const avatar = payload.avatar === undefined ? (snapshot?.avatar ?? null) : payload.avatar;
  snapshot = { agents: payload.agents, profile: payload.profile, avatar, receivedAt: now };
  persist();
}

export function getSnapshot(): Readonly<Snapshot> | null {
  loadFromDisk();
  return snapshot;
}

/** Test hook: forget everything held in memory. */
export function resetSnapshotForTests(): void {
  snapshot = null;
  loadedFromDisk = false;
}

/**
 * Constant-time check of an `Authorization: Bearer <token>` header against
 * `OFFICE_SYNC_TOKEN`. Hashing both sides first keeps the comparison length
 * independent. A missing or short server token disables the endpoint.
 */
export function isAuthorizedSync(header: string | undefined): boolean {
  const expected = process.env.OFFICE_SYNC_TOKEN?.trim() ?? '';
  if (expected.length < 24) return false;
  const match = /^Bearer\s+(.+)$/i.exec(header?.trim() ?? '');
  if (!match) return false;
  const a = createHash('sha256').update(match[1].trim()).digest();
  const b = createHash('sha256').update(expected).digest();
  return timingSafeEqual(a, b);
}

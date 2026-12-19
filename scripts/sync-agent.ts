// Sync agent: runs on the machine where OpenBot lives, reads `openbot.db`
// read-only (the exact same code path as `/api/agents`) and pushes the
// browser-safe snapshot to an office running in relay mode on a remote host:
//
//   OFFICE_MODE=relay  +  OFFICE_SYNC_TOKEN=<secret>   (on the VPS)
//   OFFICE_SYNC_URL=https://<host>/api/sync  +  same OFFICE_SYNC_TOKEN (here)
//
// Only outbound HTTPS is used, so nothing on this machine is exposed. The
// database never leaves the machine; only the ~5 KB roster, the profile name
// and (when it changes) the profile avatar are sent.
//
// Run with: npm run sync   (reads .env.sync, then .env)

import { createHash } from 'node:crypto';
import { fetchAgentProfiles, closeOpenBotDb, resolveDbPath } from '../src/data/openbotSource.node.ts';
import { loadProfileAvatar, loadWorkspaceProfile } from '../vite-plugin-openbot.ts';

for (const file of ['.env.sync', '.env']) {
  try {
    process.loadEnvFile?.(file);
  } catch {
    /* optional */
  }
}

const SYNC_URL = process.env.OFFICE_SYNC_URL?.trim() ?? '';
const SYNC_TOKEN = process.env.OFFICE_SYNC_TOKEN?.trim() ?? '';
const INTERVAL_MS = Math.max(1000, Number(process.env.OFFICE_SYNC_INTERVAL_MS) || 3000);
// Send even an unchanged roster this often, so the office can tell "quiet"
// from "offline" (it flags a snapshot older than 30 s).
const HEARTBEAT_MS = 10_000;
const AVATAR_CHECK_MS = 60_000;
const AVATAR_RESEND_MS = 10 * 60_000;
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_BACKOFF_MS = 60_000;

function fail(message: string): never {
  console.error(`[sync] ${message}`);
  process.exit(1);
}

if (!SYNC_URL) fail('OFFICE_SYNC_URL is not set (e.g. https://office.example.com/api/sync)');
let parsedUrl: URL;
try {
  parsedUrl = new URL(SYNC_URL);
} catch {
  fail(`OFFICE_SYNC_URL is not a valid URL: ${SYNC_URL}`);
}
const isLoopback = ['localhost', '127.0.0.1', '[::1]'].includes(parsedUrl.hostname);
if (parsedUrl.protocol !== 'https:' && !isLoopback) {
  fail('OFFICE_SYNC_URL must use https:// (the token would travel in clear text)');
}
if (SYNC_TOKEN.length < 24) fail('OFFICE_SYNC_TOKEN must be at least 24 characters');

let lastRosterHash = '';
let lastSentAt = 0;
let lastAvatarCheck = 0;
let lastAvatarHash: string | null = null;
let lastAvatarSentAt = 0;
let lastError = '';
let failures = 0;

function sha(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

async function buildAvatarField(now: number): Promise<{ mime: string; data: string } | null | undefined> {
  if (now - lastAvatarCheck < AVATAR_CHECK_MS && now - lastAvatarSentAt < AVATAR_RESEND_MS) return undefined;
  lastAvatarCheck = now;
  const hit = await loadProfileAvatar();
  const field = hit ? { mime: hit.mime, data: hit.bytes.toString('base64') } : null;
  const hash = field ? sha(field.data) : 'none';
  if (hash === lastAvatarHash && now - lastAvatarSentAt < AVATAR_RESEND_MS) return undefined;
  return field;
}

async function tick(): Promise<void> {
  const now = Date.now();
  const agents = fetchAgentProfiles().map((p) => ({
    agentId: p.agentId,
    name: p.name,
    role: p.role,
    avatarColor: p.avatarColor,
    avatarHue: p.avatarHue,
    avatarSeed: p.avatarSeed,
    workspaceBytes: p.workspaceBytes,
    phase: p.phase,
    activity: p.activity,
    unreadCount: p.unreadCount,
  }));
  const profile = loadWorkspaceProfile();
  const rosterHash = sha(JSON.stringify({ agents, profile }));
  const avatar = await buildAvatarField(now);

  if (rosterHash === lastRosterHash && avatar === undefined && now - lastSentAt < HEARTBEAT_MS) return;

  const body = JSON.stringify(avatar === undefined ? { agents, profile } : { agents, profile, avatar });
  const res = await fetch(SYNC_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${SYNC_TOKEN}` },
    body,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    redirect: 'error',
  });
  if (!res.ok) throw new Error(`server answered HTTP ${res.status}${res.status === 401 ? ' (check OFFICE_SYNC_TOKEN)' : ''}`);

  lastRosterHash = rosterHash;
  lastSentAt = now;
  if (avatar !== undefined) {
    lastAvatarHash = avatar ? sha(avatar.data) : 'none';
    lastAvatarSentAt = now;
  }
}

async function loop(): Promise<void> {
  let delay = INTERVAL_MS;
  try {
    await tick();
    if (failures > 0 || lastError) console.log(`[sync] back online, ${new Date().toLocaleTimeString()}`);
    failures = 0;
    lastError = '';
  } catch (err) {
    failures += 1;
    const message = err instanceof Error ? err.message : String(err);
    if (message !== lastError) {
      console.error(`[sync] ${new Date().toLocaleTimeString()} ${message}`);
      lastError = message;
    }
    delay = Math.min(MAX_BACKOFF_MS, INTERVAL_MS * 2 ** Math.min(failures, 5));
  }
  setTimeout(() => void loop(), delay);
}

const dbPath = resolveDbPath();
console.log(`[sync] reading ${dbPath}`);
// SQLite in WAL mode needs shared-memory locking, which WSL's /mnt/<drive>
// mount (9p/drvfs) does not provide: every read fails with "disk I/O error".
if (process.platform === 'linux' && /^\/mnt\/[a-z]\//i.test(dbPath)) {
  console.warn(
    '[sync] WARNING: this looks like WSL reading a Windows drive. SQLite cannot read OpenBot\'s\n' +
      '[sync] database through /mnt/<drive> ("disk I/O error"). Run the agent with Node for Windows\n' +
      '[sync] instead (PowerShell: cd C:\\openbot-virtual-office; npm install; npm run sync).',
  );
}
console.log(`[sync] pushing to ${parsedUrl.origin}${parsedUrl.pathname} every ${INTERVAL_MS} ms`);

const shutdown = () => {
  closeOpenBotDb();
  process.exit(0);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

void loop();

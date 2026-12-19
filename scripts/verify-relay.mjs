// Verifies relay mode (office on a VPS fed by scripts/sync-agent.ts): token
// check, payload validation, avatar carry-over, and that the sync route stays
// absent outside relay mode so a local install keeps its no-write guarantee.
// Run with: node scripts/verify-relay.mjs
import { readFileSync } from 'node:fs';
import {
  isAuthorizedSync,
  isRelayMode,
  storeSnapshot,
  getSnapshot,
  syncPayloadSchema,
  resetSnapshotForTests,
} from '../src/data/relaySnapshot.node.ts';

let fail = 0;
const check = (label, ok, extra = '') => {
  if (!ok) fail += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'} ${label}${extra ? ` — ${extra}` : ''}`);
};

const TOKEN = 'x'.repeat(32);
delete process.env.OFFICE_SNAPSHOT_FILE;

process.env.OFFICE_MODE = '';
check('relay mode is off by default', isRelayMode() === false);
process.env.OFFICE_MODE = 'relay';
check('OFFICE_MODE=relay turns it on', isRelayMode() === true);

process.env.OFFICE_SYNC_TOKEN = 'short';
check('a short server token disables sync', isAuthorizedSync('Bearer short') === false);
process.env.OFFICE_SYNC_TOKEN = TOKEN;
check('right bearer token is accepted', isAuthorizedSync(`Bearer ${TOKEN}`) === true);
check('wrong token is refused', isAuthorizedSync(`Bearer ${'y'.repeat(32)}`) === false);
check('missing header is refused', isAuthorizedSync(undefined) === false);
check('basic scheme is refused', isAuthorizedSync(`Basic ${TOKEN}`) === false);

const agent = {
  agentId: 'a1', name: 'Ana', role: 'dev', avatarColor: null, avatarHue: 10, avatarSeed: 's',
  workspaceBytes: null, phase: 'working', activity: { kind: 'working', priority: 3 }, unreadCount: 0,
};
check('valid payload parses', syncPayloadSchema.safeParse({ agents: [agent], profile: { name: 'R' } }).success);
check('unknown phase is rejected',
  !syncPayloadSchema.safeParse({ agents: [{ ...agent, phase: 'dancing' }], profile: { name: null } }).success);
check('svg avatar is rejected',
  !syncPayloadSchema.safeParse({ agents: [], profile: { name: null }, avatar: { mime: 'image/svg+xml', data: '' } }).success);

resetSnapshotForTests();
check('no snapshot before the first push', getSnapshot() === null);
storeSnapshot({ agents: [agent], profile: { name: 'R' }, avatar: { mime: 'image/png', data: 'AAAA' } }, 1000);
storeSnapshot({ agents: [], profile: { name: 'R' } }, 2000);
check('absent avatar keeps the previous one', getSnapshot()?.avatar?.data === 'AAAA');
check('receivedAt follows the latest push', getSnapshot()?.receivedAt === 2000);
storeSnapshot({ agents: [], profile: { name: 'R' }, avatar: null }, 3000);
check('null avatar clears it', getSnapshot()?.avatar === null);

const plugin = readFileSync(new URL('../vite-plugin-openbot.ts', import.meta.url), 'utf8');
const syncFn = plugin.slice(plugin.indexOf('function handleSyncRequest'));
check('sync route 404s outside relay mode', /if \(!isRelayMode\(\)\) \{\s*sendJson\(res, 404/.test(syncFn));
check('sync route checks the token before reading the body',
  syncFn.indexOf('isAuthorizedSync') > 0 && syncFn.indexOf('isAuthorizedSync') < syncFn.indexOf("req.on('data'"));
const node = readFileSync(new URL('../src/data/relaySnapshot.node.ts', import.meta.url), 'utf8');
check('relay store never imports better-sqlite3', !node.includes('better-sqlite3'));

if (fail > 0) {
  console.error(`\n${fail} check(s) failed`);
  process.exit(1);
}
console.log('\nALL PASS');

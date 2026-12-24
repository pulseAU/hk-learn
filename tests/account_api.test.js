// The account API and two devices sharing one account, against a real Postgres.
//   TEST_DATABASE_URL=postgres://... npm run test:account
import assert from 'node:assert/strict';
import { startServer } from './account_server.mjs';

const PORT = 8411;
const base = `http://127.0.0.1:${PORT}`;
const app = await startServer(PORT, process.env.TEST_DATABASE_URL);
await app.sql.unsafe('DROP TABLE IF EXISTS children, sessions, parents');

// A device is its own localStorage, its own copy of store.js and its own cookie.
async function device(name) {
  const memory = new Map();
  const storage = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k) };
  let cookie = '';
  const call = async (path, method = 'GET', body, headers = {}) => {
    const r = await fetch(base + path, { method, headers: { cookie, ...(body ? { 'Content-Type': 'application/json' } : {}), ...headers }, body: body && JSON.stringify(body) });
    const set = r.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return { status: r.status, body: await r.json(), setCookie: set };
  };
  const api = {
    list: async () => (await call('/api/progress')).body,
    put: async (child) => { const r = await call('/api/progress', 'PUT', child); return r.status === 409 ? { ...r.body, conflict: true } : r.body; },
    remove: async (id) => (await call('/api/progress', 'DELETE', { id })).body,
  };
  globalThis.localStorage = storage;
  const store = await import(`../js/store.js?device=${name}`);
  const use = () => { globalThis.localStorage = storage; return store; };
  const { syncAll, syncChanges } = await import('../js/sync.js');
  let parent = null;
  return {
    call,
    get store() { return use(); },
    async signIn(who) { const r = await call('/api/session', 'POST', { credential: await app.token(who) }); assert.equal(r.status, 200); parent = r.body.parent.id; return r; },
    sync: (opts = {}) => { use(); return syncAll({ store, api, parent, ...opts }); },
    push: () => { use(); return syncChanges({ store, api, parent }); },
  };
}

const child = (store, name, rounds) => {
  const s = store.load();
  s.profile = { name, grade: 2, avatar: '🐼' };
  s.rounds = rounds; s.xp = rounds * 10;
  store.save(s);
};
const names = (store) => store.childIds().map((id) => `${store.readChild(id).profile.name}:${store.readChild(id).rounds}`).sort();

// Signed out callers and forged or foreign requests get nothing.
const anon = await device('anon');
assert.equal((await anon.call('/api/progress')).status, 401);
assert.equal((await anon.call('/api/session', 'POST', { credential: 'not.a.token' })).status, 401);
assert.equal((await anon.call('/api/session', 'POST', { credential: await app.token('x', { email_verified: false }) })).status, 401);
assert.equal((await anon.call('/api/session', 'POST', { credential: await app.token('x') }, { origin: 'https://evil.example' })).status, 403);

// Progress made before signing in is uploaded, and appears on a second device.
const a = await device('a');
child(a.store, 'Ming', 3);
const signed = await a.signIn('mum');
assert.match(signed.setCookie, /HttpOnly; Secure; SameSite=Lax/);
await a.sync();
const b = await device('b');
await b.signIn('mum');
let pulls = 0;
await b.sync({ onPulled: () => { pulls += 1; } });
assert.deepEqual(names(b.store), ['Ming:3']);
assert.equal(pulls, 1);
assert.equal(b.store.load().profile.name, 'Ming', 'the pulled child becomes the one in use');

// Later practice travels both ways.
child(b.store, 'Ming', 5); await b.push();
await a.sync();
assert.deepEqual(names(a.store), ['Ming:5']);

// Both devices practise while apart. The record that got further is kept on both, whichever syncs first.
child(a.store, 'Ming', 9);
child(b.store, 'Ming', 6);
await b.push(); await a.push();
await b.sync(); await a.sync();
assert.deepEqual(names(a.store), ['Ming:9']);
assert.deepEqual(names(b.store), ['Ming:9']);
child(a.store, 'Ming', 10);
child(b.store, 'Ming', 14);
await b.push(); await a.push();
assert.deepEqual(names(a.store), ['Ming:14']);

// Another parent sees none of it, and cannot touch it by guessing the id.
const id = a.store.childIds()[0];
const other = await device('other');
await other.signIn('dad-elsewhere');
assert.deepEqual((await other.call('/api/progress')).body.children, []);
assert.equal((await other.call('/api/progress', 'PUT', { id, data: { profile: {} }, baseVersion: 1 })).status, 409);
await other.call('/api/progress', 'DELETE', { id });
await a.sync();
assert.deepEqual(names(a.store), ['Ming:14']);

// A second parent signing in on the same device does not receive the first parent's children.
await a.signIn('aunt');
await a.sync();
assert.deepEqual((await a.call('/api/progress')).body.children, []);
await a.signIn('mum');

// Clearing a child removes it from the server and from the other device.
a.store.removeActive();
await a.push();
await b.sync();
assert.deepEqual(names(b.store), []);
assert.deepEqual(names(a.store), []);
const [row] = await app.sql.unsafe('SELECT data FROM children WHERE id = $1', [id]);
assert.equal(row.data, null, 'no data is kept for a removed child');

// Bad input.
assert.equal((await a.call('/api/progress', 'PUT', { id: '../x', data: { profile: {} }, baseVersion: 0 })).status, 400);
assert.equal((await a.call('/api/progress', 'PUT', { id: 'pbigone', data: { profile: {}, x: 'a'.repeat(250000) }, baseVersion: 0 })).status, 413);

// Deleting the account removes everything and ends the session on the other device.
child(a.store, 'Lok', 2); await a.sync();
assert.equal((await a.call('/api/account', 'DELETE')).status, 200);
a.store.disown();
assert.equal((await b.call('/api/progress')).status, 401);
const [{ n }] = await app.sql.unsafe("SELECT count(*)::int AS n FROM parents WHERE email = 'mum@example.com'");
assert.equal(n, 0);
assert.deepEqual(names(a.store), ['Lok:2'], 'the device keeps its own copy');

await app.close();
console.log('Account checks passed.');

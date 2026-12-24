// Keeps the browser's records and the parent's account in step. No DOM in here, so it can be tested in Node.
// `store` is store.js, `api` talks to the server and `parent` is the signed in account id.

// How far along a record is, used only when two devices changed the same child since they last agreed.
const amount = (d) => [
  d.rounds || 0,
  d.xp || 0,
  Object.keys(d.stats || {}).length,
  Object.keys(d.assessments || {}).length,
];
export function further(a, b) {
  const [x, y] = [amount(a), amount(b)];
  for (let i = 0; i < x.length; i += 1) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}

const isDirty = (kid) => !kid || kid.rev !== kid.clean;
const foreign = (kid, parent) => !!(kid && kid.owner && kid.owner !== parent);

function setKid(store, id, kid) {
  const sync = store.readSync();
  sync.kids[id] = kid;
  store.writeSync(sync);
}

async function push(ctx, id, baseVersion, tries = 0) {
  const { store, api, parent } = ctx;
  const before = store.readSync().kids[id] || { owner: null, version: 0, rev: 1, clean: 0 };
  if (foreign(before, parent)) return;
  const data = store.readChild(id);
  if (!data || !data.profile) return;
  const result = await api.put({ id, data, baseVersion });
  if (result.conflict) {
    if (result.current && tries < 2) await settle(ctx, result.current, tries + 1);
    return;
  }
  // Anything changed while the request was in the air is still waiting to be sent.
  const now = store.readSync().kids[id] || before;
  setKid(store, id, { owner: parent, version: result.version, rev: now.rev, clean: before.rev });
}

async function settle(ctx, remote, tries = 0) {
  const { store, parent, canApply } = ctx;
  const { id } = remote;
  const sync = store.readSync();
  const kid = sync.kids[id];
  if (foreign(kid, parent) || sync.deletions.some((d) => d.id === id)) return;
  const local = store.readChild(id);

  if (remote.deleted) {
    if (local && canApply(id)) { store.dropChild(id); ctx.onPulled(); }
    return;
  }
  const take = () => {
    store.writeChild(id, remote.data);
    setKid(store, id, { owner: parent, version: remote.version, rev: 0, clean: 0 });
    ctx.onPulled();
  };
  if (!local || !local.profile) return take();

  if (remote.version <= (kid?.version || 0)) {
    if (isDirty(kid)) await push(ctx, id, remote.version, tries);
    return;
  }
  // The account has moved on since this device last looked.
  if (isDirty(kid) && further(local, remote.data)) return push(ctx, id, remote.version, tries);
  if (canApply(id)) take();
}

async function sendDeletions(ctx) {
  const { store, api, parent } = ctx;
  for (const gone of store.readSync().deletions.filter((d) => d.owner === parent)) {
    await api.remove(gone.id);
    const sync = store.readSync();
    sync.deletions = sync.deletions.filter((d) => d.id !== gone.id);
    store.writeSync(sync);
  }
}

// Both directions. onPulled is called straight after any record on this device is changed or removed.
export async function syncAll({ store, api, parent, canApply = () => true, onPulled = () => {} }) {
  const ctx = { store, api, parent, canApply, onPulled };
  await sendDeletions(ctx);
  const { children } = await api.list();
  for (const remote of children) await settle(ctx, remote);
  const known = new Set(children.map((c) => c.id));
  for (const id of store.childIds()) if (!known.has(id)) await push(ctx, id, 0);
}

// Only what changed here, for the many small saves during practice.
export async function syncChanges({ store, api, parent, canApply = () => true, onPulled = () => {} }) {
  const ctx = { store, api, parent, canApply, onPulled };
  await sendDeletions(ctx);
  for (const id of store.childIds()) {
    const kid = store.readSync().kids[id];
    if (isDirty(kid) && !foreign(kid, parent)) await push(ctx, id, kid?.version || 0);
  }
}

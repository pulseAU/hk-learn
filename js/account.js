// Parent accounts in the browser: is the feature there, who is signed in, and when to sync.
// On a host with no server, such as GitHub Pages, everything here stays switched off.
import * as store from './store.js';
import { syncAll, syncChanges } from './sync.js';

export const account = { clientId: null, parent: null, state: 'idle' }; // state: idle, saving, saved, offline

let hooks = { canApply: () => true, onPulled: () => {}, onStatus: () => {} };
let queue = Promise.resolve();
let timer = 0;

async function request(path, method = 'GET', body) {
  const response = await fetch(path, {
    method,
    credentials: 'same-origin',
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await response.json().catch(() => ({}));
  if (response.status === 409) return { ...json, conflict: true };
  if (!response.ok) throw Object.assign(new Error(json.error || 'request failed'), { status: response.status });
  return json;
}

const api = {
  list: () => request('api/progress'),
  put: (child) => request('api/progress', 'PUT', child),
  remove: (id) => request('api/progress', 'DELETE', { id }),
};

function status(state) {
  account.state = state;
  hooks.onStatus();
}

// One sync at a time, in the order asked.
function run(sync) {
  queue = queue.then(async () => {
    if (!account.parent) return;
    status('saving');
    try {
      await sync({ store, api, parent: account.parent.id, canApply: hooks.canApply, onPulled: hooks.onPulled });
      status('saved');
    } catch (error) {
      if (error.status === 401) account.parent = null;
      status(error.status === 401 ? 'idle' : 'offline');
    }
  });
  return queue;
}

const soon = () => {
  if (!account.parent) return;
  clearTimeout(timer);
  timer = setTimeout(() => run(syncChanges), 2500);
};

export async function startAccount(options) {
  hooks = { ...hooks, ...options };
  // A plain file server has no API, so don't ask it for one. Add ?accounts to try accounts on your own machine.
  const host = location.hostname;
  if (host.endsWith('.github.io')) return;
  if ((host === 'localhost' || host === '127.0.0.1') && !/[?&]accounts\b/.test(location.search)) return;
  try {
    const { googleClientId } = await request('api/config');
    if (!googleClientId) return;
    account.clientId = googleClientId;
    account.parent = (await request('api/session')).parent;
  } catch {
    return; // no server behind this copy
  }
  store.onStoreChange(soon);
  document.addEventListener('visibilitychange', () => run(document.hidden ? syncChanges : syncAll));
  window.addEventListener('online', () => run(syncAll));
  hooks.onStatus();
  await run(syncAll);
}

export async function signIn(credential) {
  account.parent = (await request('api/session', 'POST', { credential })).parent;
  await run(syncAll);
}

export async function signOut() {
  clearTimeout(timer);
  await run(syncChanges);
  await request('api/session', 'DELETE');
  account.parent = null;
  status('idle');
}

export async function deleteAccount() {
  clearTimeout(timer);
  await queue;
  await request('api/account', 'DELETE');
  account.parent = null;
  store.disown();
  status('idle');
}

// Google's script is only loaded when a parent opens the account page.
let google = null;
function loadGoogle() {
  google ||= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.onload = () => resolve(window.google);
    script.onerror = () => { google = null; script.remove(); reject(new Error('blocked')); };
    document.head.appendChild(script);
  });
  return google;
}

export async function googleButton(element, lang, onDone, onFail) {
  try {
    const g = await loadGoogle();
    g.accounts.id.initialize({
      client_id: account.clientId,
      callback: ({ credential }) => signIn(credential).then(onDone, onFail),
    });
    if (element.isConnected) g.accounts.id.renderButton(element, { theme: 'outline', size: 'large', width: 260, locale: lang === 'zh' ? 'zh_HK' : 'en' });
  } catch {
    onFail();
  }
}

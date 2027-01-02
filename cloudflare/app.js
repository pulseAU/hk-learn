// Runs the same account handlers as Vercel inside a Cloudflare Worker, with the same Neon (Postgres) database.
import { AsyncLocalStorage } from 'node:async_hooks';
import postgres from 'postgres';
import { createRemoteJWKSet } from 'jose';
import { createHandlers, googleVerifier } from '../server/core.js';

// A Worker can't share a database connection between requests, so each request opens its own.
const current = new AsyncLocalStorage();
const query = (text, params) => current.getStore().sql.unsafe(text, params);

// core.js was written for Node's request and response objects, so give it small stand-ins.
function nodeStyle(handler, request) {
  const url = new URL(request.url);
  const req = {
    method: request.method,
    url: url.pathname + url.search,
    headers: { ...Object.fromEntries(request.headers), host: url.host },
    async *[Symbol.asyncIterator]() {
      if (request.body) yield* request.body;
    },
  };
  return new Promise((resolve, reject) => {
    const headers = new Headers();
    const res = {
      statusCode: 200,
      setHeader: (name, value) => headers.set(name, value),
      end: (body) => resolve(new Response(body, { status: res.statusCode, headers })),
    };
    handler(req, res).catch(reject);
  });
}

export function makeWorker(googleKeys) {
  let handlers = null;
  return {
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      const name = url.pathname.slice(5);
      if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
      // Without a database the site still works signed out, as it does on Vercel.
      const clientId = env.DATABASE_URL ? (env.GOOGLE_CLIENT_ID || '').trim() : '';
      handlers ||= createHandlers({
        query,
        verifyGoogle: googleVerifier(googleKeys(env), clientId),
        clientId,
        teachers: (env.TEACHER_EMAILS || '').split(','),
      });
      if (!Object.hasOwn(handlers, name)) return env.ASSETS.fetch(request);
      const sql = env.DATABASE_URL ? postgres(env.DATABASE_URL, { prepare: false, max: 1, fetch_types: false }) : null;
      try {
        return await current.run({ sql }, () => nodeStyle(handlers[name], request));
      } finally {
        if (sql) ctx.waitUntil(sql.end({ timeout: 5 }));
      }
    },
  };
}

export const googleKeys = () => createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

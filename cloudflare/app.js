// Runs the same account handlers as Vercel inside a Cloudflare Worker, with D1 as the database.
import { createRemoteJWKSet } from 'jose';
import { createHandlers, googleVerifier } from '../server/core.js';
import { d1Query } from './d1.js';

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
    async fetch(request, env) {
      const url = new URL(request.url);
      if (url.pathname.startsWith('/api/')) {
        const clientId = (env.GOOGLE_CLIENT_ID || '').trim();
        handlers ||= createHandlers({
          query: d1Query(env.DB),
          verifyGoogle: googleVerifier(googleKeys(env), clientId),
          clientId,
          teachers: (env.TEACHER_EMAILS || '').split(','),
        });
        const name = url.pathname.slice(5);
        if (Object.hasOwn(handlers, name)) return nodeStyle(handlers[name], request);
      }
      return env.ASSETS.fetch(request);
    },
  };
}

export const googleKeys = () => createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

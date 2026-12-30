// Serves the site with the account API on a real Postgres, with a test key standing in for Google.
//   TEST_DATABASE_URL=postgres://... node tests/account_server.mjs 8400
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { dirname, join, normalize, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateKeyPair, SignJWT } from 'jose';
import postgres from 'postgres';
import { createHandlers, googleVerifier } from '../server/core.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml' };

export async function startServer(port, databaseUrl) {
  const sql = postgres(databaseUrl, { prepare: false, onnotice: () => {} });
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const clientId = 'test-client';
  const handlers = createHandlers({
    query: (text, params) => sql.unsafe(text, params),
    verifyGoogle: googleVerifier(publicKey, clientId),
    clientId,
    teachers: ['teacher@example.com'],
  });
  const token = (who, extra = {}) => new SignJWT({ email: `${who}@example.com`, email_verified: true, ...extra })
    .setProtectedHeader({ alg: 'RS256' }).setSubject(who).setIssuer('https://accounts.google.com')
    .setAudience(clientId).setIssuedAt().setExpirationTime('1h').sign(privateKey);

  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://local');
    if (url.pathname.startsWith('/api/')) {
      const handler = handlers[url.pathname.slice(5)];
      if (handler) return handler(req, res);
    }
    if (url.pathname === '/test-token') return res.end(await token(url.searchParams.get('who') || 'parent'));
    const path = normalize(url.pathname).replace(/^\/+/, '') || 'index.html';
    try {
      const body = await readFile(join(root, path));
      res.setHeader('Content-Type', TYPES[extname(path)] || 'application/octet-stream');
      res.end(body);
    } catch { res.statusCode = 404; res.end('not found'); }
  });
  await new Promise((done) => server.listen(port, '127.0.0.1', done));
  return { server, sql, token, close: async () => { server.close(); await sql.end(); } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await startServer(Number(process.argv[2] || 8400), process.env.TEST_DATABASE_URL);
  console.log('ready');
}

// Runs the Cloudflare version in Cloudflare's local runtime (wrangler dev), with a local D1 database.
import { spawn } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generateKeyPair, exportJWK, SignJWT } from 'jose';
import { getPlatformProxy } from 'wrangler';

export async function startServer(port) {
  const state = await mkdtemp(join(tmpdir(), 'lg-d1-'));
  const { publicKey, privateKey } = await generateKeyPair('RS256');
  const clientId = 'test-client';
  const jwk = JSON.stringify({ ...(await exportJWK(publicKey)), alg: 'RS256' });
  const child = spawn('npx', ['wrangler', 'dev', 'cloudflare/test-worker.js', '--port', String(port), '--ip', '127.0.0.1',
    '--persist-to', state, '--var', `GOOGLE_CLIENT_ID:${clientId}`, '--var', 'TEACHER_EMAILS:teacher@example.com',
    '--var', `TEST_PUBLIC_JWK:${jwk}`], { stdio: ['ignore', 'pipe', 'pipe'], detached: true });
  let log = '';
  for (const stream of [child.stdout, child.stderr]) stream.on('data', (d) => { log += d; });
  for (let i = 0; ; i += 1) {
    try { if ((await fetch(`http://127.0.0.1:${port}/api/config`)).ok) break; } catch { /* starting */ }
    if (i > 120) throw new Error(`wrangler did not start\n${log}`);
    await new Promise((done) => setTimeout(done, 500));
  }
  const platform = await getPlatformProxy({ persist: { path: join(state, 'v3') } });
  const db = platform.env.DB;
  const token = (who, extra = {}) => new SignJWT({ email: `${who}@example.com`, email_verified: true, ...extra })
    .setProtectedHeader({ alg: 'RS256' }).setSubject(who).setIssuer('https://accounts.google.com')
    .setAudience(clientId).setIssuedAt().setExpirationTime('1h').sign(privateKey);
  return {
    token,
    query: async (text, params = []) => (await db.prepare(text).bind(...params).all()).results,
    close: async () => {
      await platform.dispose();
      process.kill(-child.pid);
      await rm(state, { recursive: true, force: true });
    },
  };
}

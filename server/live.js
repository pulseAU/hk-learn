// The real database (Neon, or any Postgres) and the real Google keys, set up from environment variables.
import postgres from 'postgres';
import { createRemoteJWKSet } from 'jose';
import { createHandlers, googleVerifier } from './core.js';

const url = process.env.DATABASE_URL;
const clientId = url ? (process.env.GOOGLE_CLIENT_ID || '').trim() : '';
const sql = url ? postgres(url, { prepare: false, max: 3, idle_timeout: 20 }) : null;
const keys = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));

export default createHandlers({
  query: (text, params) => sql.unsafe(text, params),
  verifyGoogle: googleVerifier(keys, clientId),
  clientId,
  // Comma separated Google addresses allowed to mark writing. The writing check stays closed until this is set.
  teachers: (process.env.TEACHER_EMAILS || '').split(','),
});

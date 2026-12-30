// The server side of parent accounts. Each file in api/ is a thin wrapper around one handler here, so the
// same code runs on Vercel and in the tests. The tests pass in their own database and Google key.
import { createHash, randomBytes } from 'node:crypto';
import { jwtVerify } from 'jose';

const SESSION_DAYS = 90;
const COOKIE = 'lg_session';
export const MAX_CHILDREN = 8;
export const MAX_BYTES = 200_000;
// Writing check: caps keep one family from filling the teacher's week, and keep uploads small.
export const WRITING_LIMITS = { weekly: 4, text: 6000, plan: 2000, photo: 900_000 };
const SUBMISSION_ID = /^w[a-f0-9]{16}$/;
const CHILD_ID = /^p[a-z0-9]{4,24}$/;

export const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS parents (
     id text PRIMARY KEY, email text NOT NULL, created_at timestamptz NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS sessions (
     token_hash text PRIMARY KEY, parent_id text NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
     expires_at timestamptz NOT NULL)`,
  // A removed child keeps its id, with no data, so the parent's other devices know to remove it too.
  `CREATE TABLE IF NOT EXISTS children (
     parent_id text NOT NULL REFERENCES parents(id) ON DELETE CASCADE, id text NOT NULL,
     data text, version integer NOT NULL, updated_at timestamptz NOT NULL DEFAULT now(),
     PRIMARY KEY (parent_id, id))`,
  `CREATE TABLE IF NOT EXISTS writing (
     id text PRIMARY KEY, parent_id text NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
     child_id text NOT NULL, child_name text NOT NULL, grade integer NOT NULL, task_id text NOT NULL,
     task_title text NOT NULL, plan text NOT NULL, body text NOT NULL, photo text,
     feedback text, created_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz)`,
];

const sha = (s) => createHash('sha256').update(s).digest('hex');

export function googleVerifier(keys, clientId) {
  return async (credential) => {
    const { payload } = await jwtVerify(credential, keys, {
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: clientId,
    });
    if (!payload.sub || !payload.email || !payload.email_verified) throw new Error('unverified account');
    return { sub: payload.sub, email: payload.email };
  };
}

function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.end(JSON.stringify(body));
}

async function readJson(req, limit = MAX_BYTES + 2000) {
  if (req.body && typeof req.body === 'object') return req.body; // Vercel has already parsed it
  const parts = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw Object.assign(new Error('too large'), { status: 413 });
    parts.push(chunk);
  }
  return JSON.parse(Buffer.concat(parts).toString('utf8') || '{}');
}

// Browsers send Origin with every request that changes something. Refuse other sites.
function sameSite(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.host; } catch { return false; }
}

const cookie = (token, seconds) => `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${seconds}`;
const readToken = (req) => (req.headers.cookie || '').split(';').map((c) => c.trim().split('='))
  .find(([name]) => name === COOKIE)?.[1] || null;

// `query(text, params)` resolves to an array of rows.
export function createHandlers({ query, verifyGoogle, clientId, teachers = [] }) {
  const staff = new Set(teachers.map((t) => t.trim().toLowerCase()).filter(Boolean));
  let ready = null;
  const prepare = () => (ready ||= (async () => { for (const sql of SCHEMA) await query(sql, []); })()
    .catch((error) => { ready = null; throw error; }));

  async function parentOf(req) {
    const token = readToken(req);
    if (!token) return null;
    const [row] = await query(
      `SELECT p.id, p.email FROM sessions s JOIN parents p ON p.id = s.parent_id
        WHERE s.token_hash = $1 AND s.expires_at > now()`, [sha(token)]);
    return row || null;
  }

  const handler = (needsDatabase, run) => async (req, res) => {
    try {
      if (req.method !== 'GET' && !sameSite(req)) return send(res, 403, { error: 'wrong origin' });
      if (needsDatabase) {
        if (!clientId) return send(res, 503, { error: 'not set up' });
        await prepare();
      }
      await run(req, res);
    } catch (error) {
      if (error.status) return send(res, error.status, { error: error.message });
      if (error instanceof SyntaxError) return send(res, 400, { error: 'bad request' });
      console.error('[accounts]', error.message);
      send(res, 500, { error: 'server error' });
    }
  };

  const config = handler(false, async (req, res) => send(res, 200, { googleClientId: clientId || null }));

  const session = handler(true, async (req, res) => {
    if (req.method === 'GET') return send(res, 200, { parent: await parentOf(req) });
    if (req.method === 'DELETE') {
      const token = readToken(req);
      if (token) await query('DELETE FROM sessions WHERE token_hash = $1', [sha(token)]);
      return send(res, 200, { parent: null }, { 'Set-Cookie': cookie('', 0) });
    }
    if (req.method !== 'POST') return send(res, 405, { error: 'method not allowed' });
    const { credential } = await readJson(req);
    if (typeof credential !== 'string') return send(res, 400, { error: 'bad request' });
    let who;
    try { who = await verifyGoogle(credential); } catch { return send(res, 401, { error: 'sign in failed' }); }
    // The same Google account always maps to the same id, so a device can tell whose records it holds.
    const id = sha(`google:${who.sub}`).slice(0, 32);
    await query(`INSERT INTO parents (id, email) VALUES ($1, $2)
                 ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email`, [id, who.email]);
    await query('DELETE FROM sessions WHERE expires_at <= now()', []);
    const token = randomBytes(32).toString('hex');
    await query(`INSERT INTO sessions (token_hash, parent_id, expires_at)
                 VALUES ($1, $2, now() + interval '${SESSION_DAYS} days')`, [sha(token), id]);
    send(res, 200, { parent: { id, email: who.email } }, { 'Set-Cookie': cookie(token, SESSION_DAYS * 86400) });
  });

  const shape = (row) => (row.data === null
    ? { id: row.id, version: row.version, deleted: true }
    : { id: row.id, version: row.version, data: JSON.parse(row.data) });

  const progress = handler(true, async (req, res) => {
    const parent = await parentOf(req);
    if (!parent) return send(res, 401, { error: 'signed out' });

    if (req.method === 'GET') {
      const rows = await query('SELECT id, data, version FROM children WHERE parent_id = $1 ORDER BY id', [parent.id]);
      return send(res, 200, { children: rows.map(shape) });
    }

    const body = await readJson(req);
    const { id } = body;
    if (typeof id !== 'string' || !CHILD_ID.test(id)) return send(res, 400, { error: 'bad id' });

    if (req.method === 'DELETE') {
      await query(`UPDATE children SET data = NULL, version = version + 1, updated_at = now()
                    WHERE parent_id = $1 AND id = $2 AND data IS NOT NULL`, [parent.id, id]);
      await query('DELETE FROM writing WHERE parent_id = $1 AND child_id = $2', [parent.id, id]);
      return send(res, 200, { ok: true });
    }

    if (req.method !== 'PUT') return send(res, 405, { error: 'method not allowed' });
    const { data, baseVersion } = body;
    if (!data || typeof data !== 'object' || !data.profile || !Number.isInteger(baseVersion) || baseVersion < 0) {
      return send(res, 400, { error: 'bad request' });
    }
    const text = JSON.stringify(data);
    if (Buffer.byteLength(text) > MAX_BYTES) return send(res, 413, { error: 'too large' });

    // Each save says which version it was made from, so one device cannot silently overwrite another.
    let rows;
    if (baseVersion === 0) {
      const [{ n }] = await query('SELECT count(*)::int AS n FROM children WHERE parent_id = $1 AND data IS NOT NULL', [parent.id]);
      if (n >= MAX_CHILDREN) return send(res, 409, { error: 'too many children' });
      rows = await query(`INSERT INTO children (parent_id, id, data, version) VALUES ($1, $2, $3, 1)
                          ON CONFLICT (parent_id, id) DO NOTHING RETURNING version`, [parent.id, id, text]);
    } else {
      rows = await query(`UPDATE children SET data = $3, version = version + 1, updated_at = now()
                           WHERE parent_id = $1 AND id = $2 AND version = $4 AND data IS NOT NULL
                           RETURNING version`, [parent.id, id, text, baseVersion]);
    }
    if (rows.length) return send(res, 200, { version: rows[0].version });
    const [current] = await query('SELECT id, data, version FROM children WHERE parent_id = $1 AND id = $2', [parent.id, id]);
    if (!current) return send(res, 409, { error: 'missing', current: null });
    send(res, 409, { error: 'changed', current: shape(current) });
  });

  const account = handler(true, async (req, res) => {
    if (req.method !== 'DELETE') return send(res, 405, { error: 'method not allowed' });
    const parent = await parentOf(req);
    if (!parent) return send(res, 401, { error: 'signed out' });
    await query('DELETE FROM parents WHERE id = $1', [parent.id]); // sessions and children go with it
    send(res, 200, { parent: null }, { 'Set-Cookie': cookie('', 0) });
  });

  // Writing check. A parent sends a child's writing, and a teacher named in TEACHER_EMAILS marks it.
  const clip = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
  const item = (r) => ({
    id: r.id, childId: r.child_id, childName: r.child_name, grade: r.grade, taskId: r.task_id, taskTitle: r.task_title,
    plan: r.plan, body: r.body, photo: r.photo, feedback: r.feedback ? JSON.parse(r.feedback) : null,
    createdAt: r.created_at, reviewedAt: r.reviewed_at,
  });

  const writing = handler(false, async (req, res) => {
    const enabled = !!clientId && staff.size > 0;
    if (!enabled) {
      if (req.method === 'GET') return send(res, 200, { enabled: false, list: [] });
      return send(res, 503, { error: 'not set up' });
    }
    await prepare();
    const parent = await parentOf(req);
    if (!parent) {
      if (req.method === 'GET') return send(res, 200, { enabled: true, list: [] });
      return send(res, 401, { error: 'signed out' });
    }
    const teacher = staff.has(parent.email.toLowerCase());

    if (req.method === 'GET') {
      if (new URL(req.url, 'http://local').searchParams.has('teacher')) {
        if (!teacher) return send(res, 403, { error: 'not a teacher' });
        const rows = await query(`SELECT * FROM writing ORDER BY (reviewed_at IS NOT NULL),
          CASE WHEN reviewed_at IS NULL THEN created_at END ASC, reviewed_at DESC LIMIT 60`, []);
        return send(res, 200, { enabled: true, list: rows.map(item) });
      }
      const rows = await query('SELECT * FROM writing WHERE parent_id = $1 ORDER BY created_at DESC LIMIT 40', [parent.id]);
      return send(res, 200, { enabled: true, list: rows.map(item) });
    }

    const body = await readJson(req, WRITING_LIMITS.photo + 40_000);

    if (req.method === 'POST') {
      const { childId, grade, taskId, consent } = body;
      const text = clip(body.text, WRITING_LIMITS.text);
      const photo = typeof body.photo === 'string' ? body.photo : null;
      if (consent !== true) return send(res, 400, { error: 'consent needed' });
      if (typeof childId !== 'string' || !CHILD_ID.test(childId) || !Number.isInteger(grade)
        || !clip(taskId, 40) || (!text && !photo)) return send(res, 400, { error: 'bad request' });
      if (photo && (photo.length > WRITING_LIMITS.photo || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(photo))) {
        return send(res, 413, { error: 'photo too large' });
      }
      const [{ n }] = await query(`SELECT count(*)::int AS n FROM writing
        WHERE parent_id = $1 AND created_at > now() - interval '7 days'`, [parent.id]);
      if (n >= WRITING_LIMITS.weekly) return send(res, 429, { error: 'weekly limit' });
      const id = `w${randomBytes(8).toString('hex')}`;
      await query(`INSERT INTO writing (id, parent_id, child_id, child_name, grade, task_id, task_title, plan, body, photo)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [id, parent.id, childId, clip(body.childName, 24), grade, clip(taskId, 40), clip(body.taskTitle, 120),
        clip(body.plan, WRITING_LIMITS.plan), text, photo]);
      return send(res, 200, { id });
    }

    if (typeof body.id !== 'string' || !SUBMISSION_ID.test(body.id)) return send(res, 400, { error: 'bad id' });

    if (req.method === 'PUT') {
      if (!teacher) return send(res, 403, { error: 'not a teacher' });
      const f = body.feedback || {};
      const feedback = {
        good: clip(f.good, 2000), improve: clip(f.improve, 2000), next: clip(f.next, 500),
        marks: (Array.isArray(f.marks) ? f.marks : []).slice(0, 60)
          .map((m) => ({ quote: clip(m?.quote, 200), fix: clip(m?.fix, 200), note: clip(m?.note, 400) }))
          .filter((m) => m.quote || m.note),
      };
      if (!feedback.good && !feedback.improve && !feedback.marks.length) return send(res, 400, { error: 'empty feedback' });
      const rows = await query('UPDATE writing SET feedback = $2, reviewed_at = now() WHERE id = $1 RETURNING id',
        [body.id, JSON.stringify(feedback)]);
      return rows.length ? send(res, 200, { ok: true }) : send(res, 404, { error: 'missing' });
    }

    if (req.method === 'DELETE') {
      await query('DELETE FROM writing WHERE id = $1 AND parent_id = $2', [body.id, parent.id]);
      return send(res, 200, { ok: true });
    }
    send(res, 405, { error: 'method not allowed' });
  });

  return { config, session, progress, account, writing };
}

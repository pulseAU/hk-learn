// The account code in server/core.js speaks Postgres. D1 is SQLite, so each statement is converted here.
// Times are stored as ISO text, which sorts correctly and reads the same in the browser as before.
const stamp = (change) => `strftime('%Y-%m-%dT%H:%M:%fZ','now'${change ? `,'${change}'` : ''})`;

export function toSqlite(text) {
  return text
    .replace(/now\(\) ([+-]) interval '(\d+) days'/g, (_, sign, days) => stamp(`${sign}${days} days`))
    .replace(/DEFAULT now\(\)/g, `DEFAULT (${stamp()})`)
    .replace(/now\(\)/g, stamp())
    .replace(/::int\b/g, '')
    .replace(/\btimestamptz\b/g, 'text')
    .replace(/\$(\d+)/g, '?$1');
}

export const d1Query = (db) => async (text, params) =>
  (await db.prepare(toSqlite(text)).bind(...params).all()).results;

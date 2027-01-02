// The weekly log of finished rounds. Pure functions, so they can be tested without a page.

const LOG_DAYS = 35;

const dayNumber = (key) => { const [y, m, d] = key.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 86400000); };

// Adds one finished round to the log, keeping about five weeks.
export function logRound(log, day, xp) {
  const prev = log[day] || { rounds: 0, xp: 0 };
  const next = { ...log, [day]: { rounds: prev.rounds + 1, xp: prev.xp + xp } };
  const keep = Object.keys(next).sort().slice(-LOG_DAYS);
  return Object.fromEntries(keep.map((k) => [k, next[k]]));
}

// The last seven days, today first.
export function weekSummary(log, today) {
  const t = dayNumber(today);
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date((t - i) * 86400000);
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
    days.push({ key, ...(log[key] || { rounds: 0, xp: 0 }) });
  }
  return { days, active: days.filter((d) => d.rounds > 0).length, rounds: days.reduce((a, d) => a + d.rounds, 0), xp: days.reduce((a, d) => a + d.xp, 0) };
}

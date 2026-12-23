// Today's mission, the streak, and the weekly log. Pure functions, so they can be tested without a page.
//
// A mission is three short steps. Fix one weak skill, do a mixed round, play one game. Finishing all three pays a bonus.

export const MISSION_BONUS = 10;
export const STEPS = ['weak', 'mix', 'play'];
export const GAMES = ['claw', 'peg', 'rainbow'];
const LOG_DAYS = 35;

const dayNumber = (key) => { const [y, m, d] = key.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 86400000); };
export const gameOfDay = (day) => GAMES[dayNumber(day) % GAMES.length];

// The skill to work on today. A recent paper's weak topics come first, then the skills practice shows as weak,
// then anything not tried yet at the child's own year. A different one of the top three each day.
export function chooseSkill({ day, skills, stats, status, latestPaper, grade }) {
  const byId = new Map(skills.map((s) => [s.id, s]));
  const fromPaper = latestPaper
    ? Object.entries(latestPaper.skills || {})
      .filter(([id, sc]) => byId.has(id) && sc.total && sc.correct / sc.total < 0.6 && status(stats[id]) !== 'strong')
      .sort((a, b) => a[1].correct / a[1].total - b[1].correct / b[1].total).map(([id]) => id)
    : [];
  const rank = { gap: 0, shaky: 1 };
  const fromPractice = skills.filter((s) => status(stats[s.id]) in rank)
    .sort((a, b) => rank[status(stats[a.id])] - rank[status(stats[b.id])] || a.grade - b.grade).map((s) => s.id);
  const unseen = skills.filter((s) => s.grade === grade && status(stats[s.id]) === 'unseen').map((s) => s.id);
  const pool = [...new Set([...fromPaper, ...fromPractice, ...unseen])].slice(0, 3);
  if (pool.length) return pool[dayNumber(day) % pool.length];
  const own = skills.filter((s) => s.grade === grade);   // everything looks strong, so keep the year's skills fresh
  return own.length ? own[dayNumber(day) % own.length].id : null;
}

export const newMission = (day, subject, skill, placed) => ({ day, subject, skill, level: !placed, done: { weak: false, mix: false, play: false }, paid: false });

// Keeps today's mission. A new day starts a new one. Changing subject before doing anything starts one for that subject.
export function ensureMission(m, { day, subject, pick, placed }) {
  const started = m && m.day === day && (m.done.weak || m.done.mix);
  if (m && m.day === day && (m.subject === subject || started)) return m;
  const fresh = newMission(day, subject, pick(), placed);
  if (m && m.day === day && m.done.play) fresh.done.play = true;   // a game played today still counts
  return fresh;
}

export const doneCount = (m) => STEPS.filter((s) => m.done[s]).length;
export const isComplete = (m) => doneCount(m) === STEPS.length;
export const nextStep = (m) => STEPS.find((s) => !m.done[s]) || null;

// Marks a step. Says whether this finished the mission and so earned the bonus.
export function finishStep(m, step) {
  if (!STEPS.includes(step) || m.done[step]) return { m, changed: false, bonus: 0 };
  const next = { ...m, done: { ...m.done, [step]: true } };
  const bonus = isComplete(next) && !next.paid ? MISSION_BONUS : 0;
  return { m: bonus ? { ...next, paid: true } : next, changed: true, bonus };
}

// The streak to show. It is only alive if the last practice was today or yesterday.
export function streakNow(days, today, yesterday) {
  return days && (days.last === today || days.last === yesterday) ? days.count || 0 : 0;
}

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

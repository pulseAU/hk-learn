// Streak rules. Pure functions, so they are easy to test.
// A streak counts consecutive days with a finished round. Milestones pay coins, and some give a freeze.
// A freeze quietly covers one missed day, so a single bad day doesn't wipe a long streak.

export const MILESTONES = [
  { days: 3, coins: 10, freeze: 0 },
  { days: 7, coins: 25, freeze: 1 },
  { days: 14, coins: 50, freeze: 0 },
  { days: 30, coins: 100, freeze: 1 },
  { days: 60, coins: 150, freeze: 1 },
  { days: 100, coins: 300, freeze: 1 },
];
export const MAX_FREEZES = 2;

export const freshBank = () => ({ freezes: 1, claimed: [] });

// Moves the streak on for a finished round. `d` holds the three day keys we need.
// Returns the new days record, the new bank, and what happened.
export function advance(days, bank, d) {
  const b = { freezes: bank?.freezes ?? 1, claimed: [...(bank?.claimed || [])] };
  if (days.last === d.today) return { days, bank: b, froze: false, first: false, newDay: false };
  let count, froze = false;
  if (days.last === d.yesterday) count = (days.count || 0) + 1;
  else if (days.last === d.dayBefore && b.freezes > 0 && (days.count || 0) > 0) { count = days.count + 1; b.freezes -= 1; froze = true; }
  else count = 1;
  return { days: { count, last: d.today }, bank: b, froze, first: count === 1, newDay: true };
}

// Milestones the streak has reached and not yet been paid for. Pays each one once.
export function claim(count, bank) {
  const b = { freezes: bank.freezes, claimed: [...bank.claimed] };
  const won = [];
  for (const m of MILESTONES) {
    if (count >= m.days && !b.claimed.includes(m.days)) {
      b.claimed.push(m.days);
      if (m.freeze) b.freezes = Math.min(MAX_FREEZES, b.freezes + m.freeze);
      won.push(m);
    }
  }
  return { bank: b, won };
}

// A streak that broke starts a fresh set of milestones, so a child can earn them again.
export const resetClaims = (bank, count) => (count === 1 ? { ...bank, claimed: [] } : bank);

export const nextMilestone = (count) => MILESTONES.find((m) => m.days > count) || null;

// The streak to show today. It is alive if the last day was today or yesterday, or the day before with a freeze waiting.
export function shown(days, bank, d) {
  if (!days || !days.count) return 0;
  if (days.last === d.today || days.last === d.yesterday) return days.count;
  if (days.last === d.dayBefore && (bank?.freezes ?? 0) > 0) return days.count;
  return 0;
}

// Sort, match and put-in-order questions keep the child's answer as one string, so it can be saved with an assessment.
// sort: one bin number per item, e.g. "0,1,,0". order: item numbers in the order they were tapped, e.g. "2,0,1".
export const isArrange = (q) => q.kind === 'sort' || q.kind === 'order';

export function slots(q, value = '') {
  if (q.kind === 'sort') { const got = value ? value.split(',') : []; return q.items.map((_, i) => got[i] || ''); }
  return value ? value.split(',') : [];
}

export const isComplete = (q, value) => {
  const s = slots(q, value);
  return s.length === q.items.length && s.every((x) => x !== '');
};

// The new value after a tap. For sort, `bin` is the group chosen for `item`. For order, tapping a placed item takes it back.
export function tap(q, value, item, bin) {
  const s = slots(q, value);
  if (q.kind === 'sort') s[item] = String(bin);
  else if (s.includes(String(item))) s.splice(s.indexOf(String(item)), 1);
  else s.push(String(item));
  return s.join(',');
}

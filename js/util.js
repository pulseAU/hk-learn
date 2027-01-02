// Small helpers shared by the question generators and the engine.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeRng(seed = Date.now() ^ (Math.random() * 1e9)) {
  const f = mulberry32(seed);
  return {
    seed,
    next: f,
    int: (a, b) => a + Math.floor(f() * (b - a + 1)),
    pick: (arr) => arr[Math.floor(f() * arr.length)],
    chance: (p) => f() < p,
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(f() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}

// A bilingual string. zh is Traditional Chinese (Hong Kong written style).
export const bi = (zh, en) => ({ zh, en });

export const NAMES = [
  bi('小明', 'Ming'),
  bi('阿欣', 'Yan'),
  bi('小美', 'Mei'),
  bi('家樂', 'Ka Lok'),
  bi('子晴', 'Chi Ching'),
  bi('浩然', 'Ho Yin'),
];

export function fmtTime(h24, m) {
  const ap = h24 % 24 < 12 ? ['上午', 'a.m.'] : ['下午', 'p.m.'];
  let h = h24 % 12;
  if (h === 0) h = 12;
  const mm = String(m).padStart(2, '0');
  return bi(`${ap[0]}${h}:${mm}`, `${h}:${mm} ${ap[1]}`);
}

export function clockLabel(h, m) {
  return `${h}:${String(m).padStart(2, '0')}`;
}

export function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
export const lcm = (a, b) => (a / gcd(a, b)) * b;

// Fractions are written as {n/d} and turned into stacked fractions by the UI.
export const frac = (n, d) => `{${n}/${d}}`;
export function mixed(n, d) {
  const g = gcd(n, d);
  n /= g;
  d /= g;
  if (d === 1) return String(n);
  const w = Math.floor(n / d);
  const r = n - w * d;
  return w ? `${w} ${frac(r, d)}` : frac(r, d);
}

export function fmtNum(x) {
  return String(Number(Number(x).toFixed(6)));
}

// Build a multiple choice list. `correct` and each wrong option are
// { label, tag? }. Duplicates of the correct label are dropped.
export function makeChoices(rng, correct, wrongs, want = 4) {
  const seen = new Set([JSON.stringify(correct.label)]);
  const out = [{ ...correct, correct: true }];
  for (const w of wrongs) {
    const k = JSON.stringify(w.label);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ ...w, correct: false });
    if (out.length >= want) break;
  }
  return rng.shuffle(out).map((c, i) => ({ id: 'c' + i, ...c }));
}

// Number choices that always come to at least three options. `wrongs` is a
// list of [value, tag?]. Anything below `min` or equal to the answer is dropped,
// then plain neighbours of the answer fill the gaps.
export function numChoices(rng, correct, wrongs, min = 0, want = 4) {
  const list = wrongs.filter(([v]) => v >= min && v !== correct).map(([v, tag]) => ({ label: String(v), tag }));
  for (const d of [1, 2, 3, 4, 5]) {
    for (const v of [correct + d, correct - d]) if (v >= min) list.push({ label: String(v) });
  }
  return makeChoices(rng, { label: String(correct) }, list, want);
}

// Chinese and Putonghua questions stay in Chinese whichever language the menus use.
// Every { zh, en } pair in the question shows its Chinese side, and it is read in `voice` ('zh' Cantonese, 'pth' Putonghua).
function chineseSide(x) {
  if (Array.isArray(x)) return x.map(chineseSide);
  if (!x || typeof x !== 'object') return x;
  if (typeof x.zh === 'string' && typeof x.en === 'string' && Object.keys(x).length === 2) return { zh: x.zh, en: x.zh };
  return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, chineseSide(v)]));
}
export function inChinese(q, voice) {
  const out = chineseSide(q);
  out.voice = voice;
  for (const key of ['visual', 'hintVisual']) if (out[key]) out[key].lang = 'zh';
  return out;
}

// Builders for Science, Humanities and Putonghua. All wording and pictures are written for this site.
// Text is written as 'Chinese=English'. A string with no '=' is used in both languages.

import { bi, makeChoices } from '../util.js';

export const tx = (s) => { const at = s.indexOf('='); return at < 0 ? bi(s, s) : bi(s.slice(0, at), s.slice(at + 1)); };
const pic = (emoji, s) => { const t = tx(s); return emoji ? bi(`${emoji} ${t.zh}`, `${emoji} ${t.en}`) : t; };
const list = (labels, zhSep, enSep) => bi(labels.map((l) => l.zh).join(zhSep), labels.map((l) => l.en).join(enSep));
export const sample = (r, arr, n) => r.shuffle(arr).slice(0, n);
const size = (grade) => (grade <= 0 ? 3 : 4);

function sortQuestion({ text, hint, items, bins, lang }) {
  const answer = items.map((i) => i.bin).join(',');
  const pairs = items.map((i) => bi(`${i.label.zh} → ${bins[i.bin].zh}`, `${i.label.en} → ${bins[i.bin].en}`));
  const q = { kind: 'sort', text, hint, marks: 2, items: items.map((i) => i.label), bins, answer, explain: list(pairs, '；', '; ') };
  if (lang) q.readAloud = { lang, text: `${text.zh} ${items.map((i) => i.label.zh).join('，')}` };
  return q;
}

// Drop each thing into its group. `items` are [emoji, 'zh=en', bin number].
export function sortSkill({ id, grade, strand, name, ask, hint, bins, items }) {
  return {
    id, grade, strand, name,
    gen(r) {
      // at least one thing from each of two groups, so the answer is never "everything in one box"
      let got;
      do got = sample(r, items, size(grade)); while (new Set(got.map((i) => i[2])).size < 2);
      return sortQuestion({
        text: tx(ask), hint: tx(hint), bins: bins.map(tx),
        items: got.map(([e, s, bin]) => ({ label: pic(e, s), bin })),
      });
    },
  };
}

// Pair each thing with its partner. `pairs` are [emoji, 'zh=en', 'partner zh=en'].
export function matchSkill({ id, grade, strand, name, ask, hint, pairs, readPartners = null }) {
  return {
    id, grade, strand, name,
    gen(r) {
      const got = sample(r, pairs, 3);
      const order = r.shuffle([0, 1, 2]);
      const q = sortQuestion({
        text: tx(ask), hint: tx(hint),
        bins: order.map((i) => tx(got[i][2])),
        items: got.map(([e, s], i) => ({ label: pic(e, s), bin: order.indexOf(i) })),
      });
      if (readPartners) q.readAloud = { lang: readPartners, text: `${tx(ask).zh} ${got.map((p) => tx(p[1]).zh).join('，')}` };
      return q;
    },
  };
}

export function orderQuestion(r, { text, hint, labels, lang }) {
  let shown;
  do shown = r.shuffle(labels.map((_, i) => i)); while (shown.every((v, i) => v === i));
  const q = {
    kind: 'order', marks: 2,
    text, hint, items: shown.map((i) => labels[i]),
    answer: labels.map((_, i) => shown.indexOf(i)).join(','),
    explain: list(labels, ' → ', ' → '),
  };
  if (lang) q.readAloud = { lang, text: `${text.zh} ${shown.map((i) => labels[i].zh).join('，')}` };
  return q;
}

// Put steps in order. `steps` are [emoji, 'zh=en'] in the right order. Each question keeps a few of them.
export function orderSkill({ id, grade, strand, name, ask, hint, steps }) {
  return {
    id, grade, strand, name,
    gen(r) {
      const keep = sample(r, steps.map((_, i) => i), Math.min(size(grade), steps.length)).sort((a, b) => a - b);
      return orderQuestion(r, { text: tx(ask), hint: tx(hint), labels: keep.map((i) => pic(steps[i][0], steps[i][1])) });
    },
  };
}

// Tap the words to build the sentence, read aloud in Putonghua.
export function sentenceSkill({ id, grade, strand, name, sentences, ask, lang = 'pth' }) {
  return {
    id, grade, strand, name,
    gen(r) {
      const words = r.pick(sentences).split(' ');
      const q = orderQuestion(r, {
        text: tx(ask || '按普通話的說法，把詞語排成句子。=Put the words in order to make a Putonghua sentence.'),
        hint: tx('先找出「誰」，再找「做甚麼」。=Find who first, then what they do.'),
        labels: words.map(tx),
      });
      if (lang) q.readAloud = { lang, text: words.join('') };
      return q;
    },
  };
}

// Put one whole chain in order. `chains` are lists of [emoji, 'zh=en'] from first to last. No link is left out.
export function chainSkill({ id, grade, strand, name, ask, hint, chains, followUp }) {
  return {
    id, grade, strand, name,
    gen(r) {
      const chain = r.pick(chains);
      const q = orderQuestion(r, { text: tx(ask), hint: tx(hint), labels: chain.map(([e, s]) => pic(e, s)) });
      if (followUp) q.followUp = followUp(tx(chain[0][1]), tx(chain[1][1]));
      return q;
    },
  };
}

// Multiple choice. Each item has question text in both languages, options, an optional visual,
// an optional follow-up and an optional bilingual explanation.
// followUp is ['zh=en question', 'zh=en model answer']: a written second part, printed on papers only.
export function pickSkill({ id, grade, strand, name, hint, items }) {
  return {
    id, grade, strand, name,
    gen(r) {
      const [zh, en, options, visual, followUp, explanation] = r.pick(items);
      const [a, ...w] = options.split('|').map(tx);
      const q = {
        kind: 'choice', text: bi(zh, en), hint: tx(hint), marks: 1,
        choices: makeChoices(r, { label: a }, w.map((label) => ({ label })), Math.min(4, w.length + 1)),
        explain: explanation ? tx(explanation) : bi(`正確答案是「${a.zh}」。`, `The answer is "${a.en}".`),
      };
      if (visual) q.visual = visual;
      if (followUp) q.followUp = { text: tx(followUp[0]), key: tx(followUp[1]) };
      return q;
    },
  };
}

// Hear a word in Putonghua and tap its picture. `words` are [emoji, 'Chinese word=English'].
export function listenSkill({ id, grade, strand, name, words }) {
  return {
    id, grade, strand, name,
    gen(r) {
      const got = sample(r, words, 4);
      const [emoji, word] = got[0];
      const zh = tx(word).zh;
      const label = ([e, s]) => (grade <= 2 ? e : tx(s).zh);
      return {
        kind: 'choice', marks: 1,
        text: tx(grade <= 2 ? '聽一聽，選出正確的圖畫。=Listen and tap the right picture.' : '聽一聽，選出正確的詞語。=Listen and tap the right word.'),
        choices: makeChoices(r, { label: label(got[0]) }, got.slice(1).map((w) => ({ label: label(w) })), 4),
        hint: tx('按喇叭再聽一次，留意聲調。=Press the speaker again and listen for the tones.'),
        explain: bi(`聽到的是「${zh}」${emoji}。`, `You heard "${zh}" (${tx(word).en}) ${emoji}.`),
        readAloud: { lang: 'pth', text: zh },
        listenOnly: true,
      };
    },
  };
}

// Hear something said in Putonghua and pick the best reply. `items` are [what is said, 'right reply|wrong|wrong'].
export function replySkill({ id, grade, strand, name, items }) {
  return {
    id, grade, strand, name,
    gen(r) {
      const [said, options] = r.pick(items);
      const [a, ...w] = options.split('|').map(tx);
      return {
        kind: 'choice', marks: 1, listenOnly: true,
        text: tx('聽一聽，選出最合適的回應。=Listen, then pick the best reply.'),
        choices: makeChoices(r, { label: a }, w.map((label) => ({ label })), Math.min(4, w.length + 1)),
        hint: tx('先聽清楚對方問甚麼。=Listen for what is being asked.'),
        explain: bi(`聽到的是「${said}」，應回答「${a.zh}」。`, `You heard "${said}". The best reply is "${a.zh}".`),
        readAloud: { lang: 'pth', text: said },
      };
    },
  };
}

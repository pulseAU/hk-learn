// Small helpers for the English skill banks.
import { bi } from '../util.js';
import { Q } from './lang.js';

// A fill the blank question. The sentence stays in English in both languages.
export const C = (s, a, w, d = 2, more = {}) =>
  Q(bi(`選出最適合的詞語。\n${s}`, `Choose the best word.\n${s}`), a, w, d,
    { e: more.e || bi(`答案是「${a}」。`, `The answer is "${a}".`), ...more });

// An explanation from one English line and one Chinese line.
export const E = (zh, en) => bi(zh, en);

// Fills the blank of a sentence with the answer, for explanations.
export const fill = (s, a) => s.replace('___', a);

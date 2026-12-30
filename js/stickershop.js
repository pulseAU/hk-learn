// Profile stickers. Everyone starts with the sprout. Points unlock each shelf, and coins buy the stickers on it.
import { bi } from './util.js';

export const STARTER = '🌱';
export const TIERS = [
  { id: 'common', xp: 0, price: 30, name: bi('入門貼紙', 'Starter shelf') },
  { id: 'silver', xp: 300, price: 100, name: bi('銀框貼紙', 'Silver frames') },
  { id: 'gold', xp: 1000, price: 250, name: bi('金框貼紙', 'Gold frames') },
  { id: 'rainbow', xp: 2500, price: 600, name: bi('彩虹傳說貼紙', 'Rainbow legends') },
];
const s = (tier, emoji, zh, en) => ({ tier, emoji, name: bi(zh, en) });
export const CATALOG = [
  s('common', '🚋', '叮叮', 'Ding Ding tram'), s('common', '⛴️', '天星小輪', 'Star Ferry'), s('common', '🥟', '點心', 'Dim sum'), s('common', '🧋', '絲襪奶茶', 'Milk tea'), s('common', '🧇', '雞蛋仔', 'Egg waffle'), s('common', '🚇', '港鐵', 'MTR'),
  s('silver', '🏔️', '太平山頂', 'Victoria Peak'), s('silver', '🌃', '維港夜景', 'Harbour lights'), s('silver', '🏮', '燈籠', 'Lantern'), s('silver', '🧧', '利是', 'Red packet'), s('silver', '🏙️', '城市天際線', 'City skyline'), s('silver', '🥮', '月餅', 'Mooncake'),
  s('gold', '🐉', '龍舟', 'Dragon boat'), s('gold', '🐬', '中華白海豚', 'Pink dolphin'), s('gold', '🎆', '煙花匯演', 'Fireworks'), s('gold', '🦁', '醒獅', 'Lion dance'),
  s('rainbow', '🚀', '太空火箭', 'Rocket'), s('rainbow', '🛸', '太空飛碟', 'Flying saucer'), s('rainbow', '👑', '狀元皇冠', 'Scholar crown'), s('rainbow', '🌈', '彩虹', 'Rainbow'),
];
export const stickerFor = (emoji) => CATALOG.find((x) => x.emoji === emoji) || null;
export const tierOf = (id) => TIERS.find((t) => t.id === id);

// Supermarket vouchers, shown as a goal. They can't be claimed yet. Only coins earned by studying count
// towards them (never game prizes), so no prize of real value depends on luck.
export const VOUCHERS = [
  { hkd: 20, coins: 3000 },
  { hkd: 50, coins: 7000 },
  { hkd: 100, coins: 13000 },
];

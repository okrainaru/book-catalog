// [от, до, цвет текста]: яркие обложки в духе мудборда
const PALETTE = [
  ['#f28c1b', '#f5b041', '#111111'],
  ['#e8274b', '#ff5a73', '#ffffff'],
  ['#1a56c4', '#4d8dff', '#ffffff'],
  ['#f4efe1', '#e6dcc0', '#111111'],
  ['#111111', '#3a3a44', '#ffffff'],
  ['#2f9e6a', '#6fd0a0', '#06231a'],
  ['#6a4cff', '#9d8bff', '#ffffff'],
];

// Один и тот же заголовок всегда получает один и тот же цвет обложки.
export function pickPalette(text) {
  let hash = 0;
  for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

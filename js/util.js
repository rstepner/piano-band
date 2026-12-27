// Small helpers that every part of the game shares.

export const any = list => list[Math.floor(Math.random() * list.length)]; // one of them, by chance
export const many = (n, what) => `${n} ${what}${n === 1 ? '' : 's'}`;
export const lower = s => s[0].toLowerCase() + s.slice(1);
export const upper = s => s[0].toUpperCase() + s.slice(1);
export const each = (s, n) =>
  // every word of it, n times
  s
    .split(' ')
    .map(x => x.repeat(n))
    .join('');

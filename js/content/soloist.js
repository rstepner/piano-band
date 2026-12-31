// The soloist of your band plays four instruments, and takes the one that goes with the music.

// The tunes for each. A tune that is not here goes by its style (the bookings, and your own song), and the others get the flute.
const TUNES = {
  sax: 'saintsEven rag L22b L23b L23c L24b L25b sg3',
  violin:
    'surprise tell restYe lavender yankee minuet L1b L3b L7b L11b nowell L14b L15b L15c L16b L20b L30b L31b sg2 finale',
  cello: 'nunSich largo elise prelude king moonEasy L19b L21b L32b L33b bk1 own-hall',
};
const STYLES = {jazz: 'sax', classical: 'violin'};
const soloFor = p =>
  Object.keys(TUNES).find(k => TUNES[k].split(' ').includes(p.id)) ||
  STYLES[p.style || p.id?.match(/^own-(.*)/)?.[1]] ||
  'flute';

// The one in hand now. It stays until another tune needs another one.
export let solo = 'flute';
// for tune p. True if it is another one than before.
export function takeUp(p) {
  const was = solo;
  solo = soloFor(p);
  return solo !== was;
}

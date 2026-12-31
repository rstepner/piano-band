// How a part went, in two lines: one thing that went well, and one to work on. Picked by rule from what was measured, the first that fits.
// Nothing here is saved or drawn.

import {LET, barName, barNo, left, spell} from '../music.js';
import {plays} from '../content/fingers.js';
import {list} from '../util.js';

// g.rounds: one for each time through the part: at your own pace, then in time. bad: the events that went wrong. keys: the wrong key struck at an event, the last one.
// off: the events that came early or late. slow: it was a slow one.
export const newRound = (slow = false) => ({bad: new Set(), keys: new Map(), off: new Map(), slow});
export const strayKey = (g, k, x) => g.rounds?.at(-1).keys.set(k, x);
// Before the marks of a round in time are wiped, they are kept. At your own pace only a wrong key counts: there you may take as long as you like.
export function closeRound(g) {
  const r = g.rounds.at(-1);
  if (g.lead) {
    r.bad = new Set(g.bad);
    for (const [k, how] of g.timing) r.off.set(+k.split(':')[1], how);
  } else r.bad = new Set(r.keys.keys());
}

const WEAK = 0.75; // under three notes in four right

// mic: played by microphone, which can't hear a wrong key: then a note was only heard, not right.
// run: its numbers (score.js). again: it was played once more already, so now it is good enough.
export function tale(g, run, {again, comesBack, mic} = {}) {
  const {p, ev, rounds} = g,
    last = rounds.at(-1),
    ok = run.N - run.bad,
    right = mic ? 'heard' : 'right',
    none = mic ? 'Nothing was missed.' : 'Nothing to fix.',
    weak = !again && ok < WEAK * run.N,
    // in a song you added, a part says the bars of the song, as its name does
    bar = k => barName(barNo(p, ev[k].p)) + (p.added ? p.from : 0),
    bars = [...new Set(ev.map((_, k) => bar(k)))],
    inBar = (b, set) => [...set.keys()].filter(k => bar(k) === b).length;
  return {
    head: `${p.part}: ${ok} of ${run.N} notes ${right}`,
    good: good(),
    fix: fix(),
    clean: fix().startsWith(none),
    weak,
    slips: [...last.bad].map(k => ev[k].k), // on the page
  };

  function good() {
    const steady = run.steady >= 75 && g.lead,
      clean = bars.filter(b => !inBar(b, last.bad) && !inBar(b, last.off));
    if (!last.bad.size) return `Every note was ${right}${steady && !last.off.size ? ', and steady in time' : ''}.`;
    if (steady && clean.length)
      return clean.length > 2
        ? `${clean.length} of ${bars.length} bars were ${right}, and steady in time.`
        : `Bar${clean.length > 1 ? 's' : ''} ${list(clean)} ${clean.length > 1 ? 'were' : 'was'} ${right}, and steady in time.`;
    if (rounds[0].bad.size > last.bad.size)
      return `${rounds[0].bad.size} slips the first time, only ${last.bad.size} now.`;
    if (g.lead && g.rate >= 1 && rounds.at(-2)?.slow) return 'You got to full speed.';
    return 'You kept going to the end.';
  }

  function fix() {
    const most = [...last.bad]
        .map(k => ({k, n: rounds.filter(r => r.bad.has(k)).length}))
        .sort((a, b) => b.n - a.n || a.k - b.k)[0],
      worst = set => bars.map(b => ({b, n: inBar(b, set)})).sort((a, b) => b.n - a.n || a.b - b.b)[0];
    if (weak) return `Bar ${worst(last.bad).b} slipped the most. Once more, slowly, with the hand.`;
    const more = again && comesBack && ok < WEAK * run.N ? ' It comes back in the tune.' : '';
    if (most?.n > rounds.length / 2) return aNote(most.k) + more;
    const off = worst(last.off);
    if (off?.n > 1) {
      const late = [...last.off].filter(([k, how]) => bar(k) === off.b && how === 'late').length * 2 >= off.n;
      return late
        ? `Bar ${off.b} came a little late. Keep it going.`
        : `Bar ${off.b} came a little early. Wait for the beat.`;
    }
    const before = rounds.at(-2),
      faster = worst(last.bad);
    if (faster?.n > 1 && before?.slow && !last.slow && !inBar(faster.b, before.bad))
      return `Bar ${faster.b} was right slowly, and slipped when it got faster.`;
    if (most) return aNote(most.k) + more;
    if (last.slow) return `${none} Slow is right for today.`;
    return none;
  }

  // the note that went wrong, its finger, and the key that was struck
  function aNote(k) {
    const e = ev[k],
      x = rounds.findLast(r => r.keys.has(k))?.keys.get(k),
      n = x === undefined ? e.n.at(-1) : [...e.n].sort((a, b) => Math.abs(a.m - x) - Math.abs(b.m - x))[0],
      own = plays(p, left(p, n)).find(a => a.i === e.k),
      finger = own?.f?.[own.n.findIndex(a => a.m === n.m)],
      where = `Bar ${bar(k)}: `,
      what = finger ? `the ${n.s} is finger ${finger}.` : `the note is ${n.s}.`;
    if (x === undefined) return `${where}${what} ${mic ? 'It was not heard' : 'You missed it'}.`;
    const s = spell(x, p, p.k, e.k),
      name = LET[((s.step % 7) + 7) % 7] + s.acc;
    return `${where}${what} You played ${name === n.s ? 'it in another octave' : name}.`;
  }
}

// The same for the tune of a lesson, or a whole song you added, while it is not yours yet. It has two tries in a sitting.
// ok of n notes were right, and it takes need. was: how many in the try before, if there was one. from, to: the bars that are played slowly now, as far as they slipped. most: they are the worst.
// can: what you can do now that it is yours. added: it is a song you added. more: a lesson comes after it. how: the first line, read: the one under it.
export function verdict({name, ok, n, need, was, from, to, most, can, added, more, mic}) {
  const of = `${ok} of ${n}${mic ? ' heard' : ''}.`;
  if (ok >= need) return {how: `${of} ${name} is yours.`, read: can};
  if (was !== undefined)
    return {
      how: `${of} ${ok > was ? 'Closer. ' : ''}That is enough for today.`,
      read: added
        ? 'The whole song is here when you come back.'
        : `${name} comes first next time.${more ? ' The next lesson is open.' : ''}`,
    };
  const [bars, them] = from === to ? [`Bar ${from}`, 'it'] : [`Bars ${from} to ${to}`, 'them'];
  return {
    how: `${ok} of ${n} notes ${mic ? 'heard' : 'right'}. ${need} makes it yours.`,
    read: `${bars} slipped${most ? ' the most' : ''}. We play ${them} slowly, then the tune once more.`,
  };
}

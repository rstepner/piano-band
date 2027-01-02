// How a part went when something is to fix, in two lines: one thing that went well, and one to work on. Picked by rule from what was measured, the first that fits.
// Nothing here is saved or drawn.

import {LET, barName, barNo, duo, lasts, left, pedals, spell} from '../music.js';
import {plays} from '../content/fingers.js';
import {list, many} from '../util.js';
import {fixBars} from './modes.js';
import {STEADY, evenPairs} from './score.js';
import {namesFix, namesSaid} from './chart.js';
import {aboutGaps, aboutSolo} from './solo.js';
import {touched} from './touch.js';

// In seconds. How far apart two hands may usually land, how far your notes may usually lie from the beat, and how much you may slow down or speed up, before it is said.
export const APART = 0.07,
  WOBBLE = 0.06;
const SAG = 0.08;

// g.rounds: one for each time through the part: at your own pace, then in time. bad: the events that went wrong. keys: the wrong key struck at an event, the last one.
// gone: the notes that were not struck at an event that was given up. off: the events that came early or late. rush: the event where you got ahead of the band. drift, wobble: as in the run, see settle() in lead.js. even: the pairs of a swing tune were even. slow: it was a slow one.
export const newRound = (slow = false) => ({
  bad: new Set(),
  keys: new Map(),
  gone: new Map(),
  off: new Map(),
  rush: null,
  slow,
});
export const strayKey = (g, k, x) => {
  g.rounds?.at(-1).keys.set(k, x);
  if (!g.sec && !g.step) g.stray.set(k, x); // for the whole tune, see review()
  g.sec?.keys?.set(k, x); // for the stretch, see weakHand()
};
// Before the marks of a round in time are wiped, they are kept. At your own pace before it only a wrong key counts: there you may take as long as you like. Where you lead all the way, as by microphone, that round is the one that counts.
export function closeRound(g) {
  const r = g.rounds.at(-1);
  if (g.lead || !g.o.lead) {
    r.bad = new Set(g.bad);
    r.gone = new Map(g.gone);
    for (const [k, how] of g.timing) r.off.set(+k.split(':')[1], how);
    r.rush = g.rush;
    g.rush = null;
    r.drift = g.drift;
    r.wobble = g.wobble;
    r.even = pairsEven(g);
  } else r.bad = new Set(r.keys.keys());
}

const WEAK = 0.75; // under three notes in four right
const SHAKY = 0.5; // under half of the notes in time, with the right ones played. A number to tune
const UNEVEN = 'It was uneven. Count along, one beat like the other.';
// said without a bar, as it is so all through the tune
export const EVEN = 'Your pairs are even. Make the first one longer: loong-short.';
// said when there is nothing to work on
export const NOTHING = 'Nothing to fix.';
// said of the pedal when it stayed down at so many of its marks
const STUCK = 1 / 3; // a number to tune
const MUDDY = 'Your foot stayed down when the chord changed. Lift it with the new low note.';
// said when a sign beside the stars was not won, and nothing else is to fix
const UNTOUCHED = {
  over: 'The tune was under the left hand. Left hand softer.',
  shade: 'Loud and soft were alike. Make them further apart.',
  ped: 'Only some of the pedal marks were in time. Lift and press again at each one.',
};
const pairsEven = g => !!g.p.swing && (g.lead ? g.even : evenPairs(g.r));

// The count of what is short. lack: 'notes', 'time' or 'length', see lacks() in progress.js. Where you lead there is no beat to be in time with, so there it is how even you were.
export const tally = ({N, bad, onTime, steady, longs, cuts}, lack, mic) =>
  lack === 'length'
    ? `${Math.max(0, longs - cuts)} of ${many(longs, 'long note')} held`
    : lack !== 'time'
      ? `${N - bad} of ${N} notes ${mic ? 'heard' : 'right'}`
      : onTime === undefined
        ? `${steady}% steady`
        : `${onTime} of ${N} notes in time`;
// What to do about the long notes that were let go too soon (g.cut), in a lesson that is about them. The count is that of the shortest one.
function holdOn({ev, cut}, {longs, cuts, bad}) {
  const beats = Math.min(...[...cut].map(k => lasts(ev[+k.split(':')[1]]))),
    count = Array.from({length: beats}, (_, k) => k + 1).join(', '),
    [what, them] = longs > 1 ? [bad ? 'notes' : 'ones', 'them'] : [bad ? 'note' : 'one', 'it'];
  return cuts < longs
    ? `Count ${count} before you let go.`
    : `The long ${what} stopped early: hold ${them} while you count ${count}.`;
}

// mic: played by microphone, which can't hear a wrong key: then a note was only heard, not right.
// run: its numbers (score.js). lack: what it lacks to have gone well. Without that the page has a tick and its name, and nothing more is said. again: it was played once more already, so now it is good enough.
export function tale(g, run, {lack, again, comesBack, mic} = {}) {
  const names = mic ? '' : namesSaid(g); // of a tune with only the names of its chords
  if (!lack) return {head: g.p.part, well: true, slips: [], names};
  const {p, ev, rounds} = g,
    last = rounds.at(-1),
    ok = run.N - run.bad,
    right = mic ? 'heard' : 'right',
    weak = !again && ok < WEAK * run.N,
    shaky = !again && lack === 'time' && run.onTime < SHAKY * run.N, // never where you led: there onTime is not known
    // in a song with a road of its own, a part says the bars of the song, as its name does
    bar = k => barName(barNo(p, ev[k].p)) + (p.added || p.road ? p.from : 0),
    bars = [...new Set(ev.map((_, k) => bar(k)))],
    inBar = (b, set) => [...set.keys()].filter(k => bar(k) === b).length;
  return {
    head: `${p.part}: ${tally(run, lack, mic)}`,
    good: good(),
    fix: fix(),
    names,
    weak: weak || shaky, // it comes once more
    shaky, // and then with a louder click, see playAgain() in rehearsal.js
    none: !ok, // not one note
    slips: [...last.bad].map(k => ev[k].k), // on the page
    some: someGone(ev, last.bad, last.gone),
  };

  function good() {
    if (!ok) return ''; // nothing was right, so there is nothing to praise
    const steady = run.steady >= 100 * STEADY && g.lead && !last.wobble && lack !== 'length', // then more than the time is asked for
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

  // about the same thing as the count
  function fix() {
    if (lack === 'time') return late();
    if (lack === 'length') return holdOn(g, run);
    const most = [...last.bad]
        .map(k => ({k, n: rounds.filter(r => r.bad.has(k)).length}))
        .sort((a, b) => b.n - a.n || a.k - b.k)[0],
      more = again && comesBack && ok < WEAK * run.N ? ' It comes back in the tune.' : '';
    const hand = handGone(p, ev, last.gone, last.keys);
    if (hand) return `${missingHand(hand)}${weak ? ' Once more, slowly, with the hand.' : more}`;
    if (weak) return `Bar ${worst(last.bad).b} slipped the most. Once more, slowly, with the hand.`;
    if (most.n > rounds.length / 2) return note(most.k) + more;
    const before = rounds.at(-2),
      faster = worst(last.bad);
    if (faster.n > 1 && before?.slow && !last.slow && !inBar(faster.b, before.bad))
      return `Bar ${faster.b} was right slowly, and slipped when it got faster.`;
    return note(most.k) + more;
  }
  function late() {
    if (last.even && !mic) return EVEN;
    if (!last.off.size) return UNEVEN;
    if (last.rush !== null) return rushed(bar(last.rush));
    if (Math.abs(last.drift) >= SAG) return drifted(last.drift);
    if (shaky) return offBeat();
    const {b, n} = worst(last.off);
    return [...last.off].filter(([k, how]) => bar(k) === b && how === 'late').length * 2 >= n
      ? `Bar ${b} came a little late. Keep it going.`
      : `Bar ${b} came a little early. Wait for the beat.`;
  }
  // So much was out of time that it is about the beat, and not about a bar. One thing to do in the second go, which has a click on every beat.
  function offBeat() {
    const how = mostly(last.off);
    if (how === 'late') return 'Most notes came after the beat. Play with the click, not after it.';
    if (how === 'early') return 'Most notes came before the beat. Wait for the click.';
    const count = Array.from({length: p.bar}, (_, k) => k + 1).join(' ');
    return `Some notes came early and some late. Say ${count} out loud this time.`;
  }
  function worst(set) {
    return bars.map(b => ({b, n: inBar(b, set)})).sort((a, b) => b.n - a.n || a.b - b.b)[0];
  }

  function note(k) {
    const r = rounds.findLast(r => r.keys.has(k) || r.gone.has(k));
    return aNote(p, ev[k], r?.keys.get(k), `Bar ${bar(k)}`, mic, false, r?.gone.get(k));
  }
}

// Of the notes that were out of time, were most 'late' or 'early'? '' when it was some of both.
function mostly(off) {
  const late = [...off.values()].filter(x => x === 'late').length / off.size;
  return late > 0.7 ? 'late' : late < 0.3 ? 'early' : '';
}
// You got ahead of the band, and it cost more than a note or two.
export const gotAhead = g => g.rush !== null && g.bad.size + g.timing.size > 2;
const drifted = (by, where = '') =>
  by > 0 ? `You slowed down${where}. Keep with the band.` : `You sped up${where}. Wait for the band.`;
const rushed = b => `Bar ${b}: you got ahead of the band. Wait for the beat.`;

// A hand that did not play. gone: the notes that were missing, by event.
// Of the events that went wrong, those of which only some notes were missing: their place on the page, and the keys of these notes.
export const someGone = (ev, bad, gone) =>
  new Map(
    [...bad]
      .filter(k => gone.has(k) && gone.get(k).length < ev[k].n.length)
      .map(k => [ev[k].k, gone.get(k).map(n => n.m)]),
  );
const nearest = (e, x) => [...e.n].sort((a, b) => Math.abs(a.m - x) - Math.abs(b.m - x))[0]; // the note of e that key x was meant for
// The hand, 'l' or 'r', with more slips in the stretch that is practised (g.sec), and of two alike the left one. Nothing when the stretch has notes for one hand only.
// It goes by the wrong keys and by what was missing with the band. Where neither is known, every hand with a note there counts.
export function weakHand({p, ev, sec, gone, stray}) {
  const hand = n => (left(p, n) ? 'l' : 'r'),
    all = ev.slice(sec.a, sec.b + 1),
    slips = {l: 0, r: 0};
  if (!duo(p) || new Set(all.flatMap(e => e.n.map(hand))).size < 2) return '';
  all.forEach((e, i) => {
    const k = sec.a + i,
      key = sec.keys.get(k) ?? stray.get(k),
      notes = [...(gone.get(k) || []), ...(key === undefined ? [] : [nearest(e, key)])];
    if (!notes.length && sec.bad.has(k)) notes.push(...e.n);
    for (const h of new Set(notes.map(hand))) slips[h]++;
  });
  return slips.r > slips.l ? 'r' : 'l';
}
// The hand, 'l' or 'r', that left out all it had in half or more of the events with notes for both. Nothing when both did, or when they meet only once, as at the end of Your blues solo. keys: the wrong keys struck, as a hand that struck one did play.
function handGone(p, ev, gone, keys) {
  if (!duo(p)) return '';
  const of = (e, lh) => e.n.filter(n => left(p, n) === lh),
    both = ev.map((e, k) => ({e, k})).filter(({e}) => !e.jam && of(e, true).length && of(e, false).length),
    out = [true, false].filter(
      lh =>
        both.length > 1 &&
        2 *
          both.filter(
            ({e, k}) =>
              of(e, lh).every(n => gone.get(k)?.includes(n)) &&
              !(keys.has(k) && left(p, nearest(e, keys.get(k))) === lh),
          ).length >=
          both.length,
    );
  return out.length === 1 ? (out[0] ? 'l' : 'r') : '';
}
// The hand that slipped more in run g, 'l' or 'r', by what went wrong and what was out of time. Nothing when both are alike.
export function handOf(g) {
  const {p, ev, bad} = g,
    alone = handGone(p, ev, g.gone, g.stray); // the hand that did not play
  if (alone) return alone;
  const all = [...bad, ...untimely(g).keys()],
    lefts = all.filter(k => (g.gone.get(k) ?? ev[k].n).every(n => left(p, n))).length;
  return lefts * 2 === all.length ? '' : lefts * 2 > all.length ? 'l' : 'r';
}
// the events that were out of time with the band, early or late
const untimely = g => new Map([...(g.lead ? g.timing : [])].map(([k, how]) => [+k.split(':')[1], how]));
const missingHand = hand => `Your ${hand === 'l' ? 'left' : 'right'} hand was missing.`;

// The note of event e that went wrong, its finger, and x, the key that was struck, if one was. where: the bar. hand: say the hand too, when the tune has two. gone: its notes that were missing. When you played the others, it is about the lowest of these, and always with its hand
function aNote(p, e, x, where, mic, hand, gone = []) {
  const some = x === undefined && gone.length > 0 && gone.length < e.n.length,
    n = some ? [...gone].sort((a, b) => a.m - b.m)[0] : x === undefined ? e.n.at(-1) : nearest(e, x),
    own = plays(p, left(p, n)).find(a => a.i === e.k),
    finger = own?.f?.[own.n.findIndex(a => a.m === n.m)],
    from = `${where}${(hand || some) && duo(p) ? `, ${left(p, n) ? 'left' : 'right'} hand` : ''}: `,
    what = finger ? `the ${n.s} is finger ${finger}.` : `the note is ${n.s}.`;
  if (some) return `${from}the ${n.s} was missing.${finger ? ` It is finger ${finger}.` : ''}`;
  if (x === undefined) return `${from}${what} ${mic ? 'It was not heard' : 'You missed it'}.`;
  const s = spell(x, p, p.k, e.k),
    name = LET[((s.step % 7) + 7) % 7] + s.acc;
  return `${from}${what} You played ${name === n.s ? 'it in another octave' : name}.`;
}

// The band slowed down for you (slowDown() in lead.js). knows: the notes were right. whole: not with one hand, so that speed is kept for the next run.
export const slowsDown = (knows, whole) =>
  `${knows ? 'You know the notes. ' : ''}The band was too fast${whole ? ', so next time it starts slower' : ''}.`;

// A whole tune, alone or at a gig, by the same rules: good, what went well, and fix, what to work on, with its bar. The thing that keeps it from being yours comes first: the notes, then the time, then the long notes.
// run: its numbers. won: its stars. head: how it was in one number, when the time is what is missing. bars: the ones that cost the most, three at most. hand: the one that slipped more, 'l' or 'r'. cost: the share of it that went wrong.
// solo: the line about a solo of your own (solo.js). empty: nothing was played in it, and this is the line then. By microphone it cannot be told from the band, so there is neither.
// brief: the long notes are all it lacks, in a lesson that is about them.
export function review(g, run, won, mic, brief) {
  const {p, ev, bad} = g,
    off = untimely(g),
    barAt = k => barName(barNo(p, ev[k].p)),
    all = [...new Set(ev.map((_, k) => barAt(k)))],
    inBar = (b, set) => [...set.keys()].filter(k => barAt(k) === b).length,
    most = set => all.map(b => ({b, n: inBar(b, set)})).sort((a, b) => b.n - a.n || a.b - b.b),
    timing = won[0] && !won[1] && off.size,
    cuts = new Map(brief ? [...g.cut].map(k => [+k.split(':')[1]]) : []),
    alone = handGone(p, ev, g.gone, g.stray), // the hand that did not play
    slow = fixBars(p, g.o.hand).map(barName), // of all that went wrong, the bars that Fix this bit plays
    those = set => most(set).filter(x => x.n && (!slow.length || slow.includes(x.b))),
    worst = those(brief ? cuts : timing ? off : new Map([...bad].map(k => [k])))
      .slice(0, 3)
      .map(x => x.b),
    lines = p.jam && !mic ? [aboutSolo(p, g.made), p.jam.gaps && aboutGaps(p, g.made)] : [],
    solo = lines.filter(Boolean).join(' '),
    empty = !!solo && !g.made.length,
    every = p.jam ? 'Every printed note' : 'Every note',
    along = `Count along with the ${g.n && !p.strings ? 'drums' : 'click'}.`; // strings have no drummer
  return {
    head: brief ? tally(run, 'length') : timing && `${run.onTime} of ${run.N} notes in time`,
    good: good(),
    fix: fix(),
    bars: worst.sort((a, b) => a - b),
    hand: handOf(g) || 'r',
    cost: (bad.size + off.size) / run.N,
    solo: empty ? '' : solo,
    empty: empty && solo,
  };

  function good() {
    const right = `${mic ? 'heard' : 'right'}${g.lead && !g.wobble && !brief ? ', and in time' : ''}`;
    if (run.bad >= run.N) return '';
    if (!bad.size)
      return `${every} was ${off.size ? (mic ? 'heard' : 'right') : right}.${solo && !empty ? ` ${solo}` : ''}`;
    // the longest row of bars without a slip
    let best = [],
      row = [];
    for (const b of all) {
      row = inBar(b, bad) || inBar(b, off) || inBar(b, cuts) ? [] : [...row, b];
      if (row.length > best.length) best = row;
    }
    if (best.length > 1) return `Bars ${best[0]} to ${best.at(-1)} were ${right}.`;
    if (g.lead && won[1]) return 'You stayed with the band.';
    if (best.length) return `Bar ${best[0]} was ${right}.`;
    return run.bad * 2 < run.N ? 'You kept going to the end.' : '';
  }

  function fix() {
    const lost = new Map([...bad].map(k => [k]));
    if (g.fits) return slowsDown(won[0], g.o.hand === 'b' || !!p.duet);
    if (brief) return holdOn(g, run);
    if (gotAhead(g)) return rushed(barAt(g.rush));
    if (alone) return `${missingHand(alone)} Try it alone first.`;
    if (won[0] && hands()) return hands();
    if (won[0] && (!won[1] || off.size) && !mic && pairsEven(g)) return EVEN;
    if (p.kind === 'Drill' && won[0] && !won[1] && !mic) return UNEVEN; // its count is about that too
    if (g.lead && Math.abs(g.drift) >= SAG) return drifted(g.drift, ' through the tune');
    if (bad.size && !timing) {
      const [{b}] = [...those(lost), ...most(lost)],
        k = [...bad].filter(k => barAt(k) === b).sort((x, y) => x - y)[0];
      return aNote(p, ev[k], g.stray.get(k), `Bar ${b}`, mic, true, g.gone.get(k));
    }
    if (off.size) {
      const [{b}] = [...those(off), ...most(off)],
        how = mostly(off),
        then = {late: 'Keep going with the band.', early: 'Wait for the beat.'}[how] || along;
      return timing
        ? `The notes came ${how || 'early and late'}, most of all in bar ${b}. ${then}`
        : `Bar ${b} came a little ${how || 'uneven'}. ${then}`;
    }
    if (g.cut.size) return `Bar ${barAt(+[...g.cut][0].split(':')[1])}: hold the long note to its end.`;
    if (!g.lead && !mic && !won[1]) return UNEVEN;
    if (g.wobble) return `It wobbled around the beat. ${along}`;
    if (g.foot?.stuck.size && g.foot.stuck.size >= STUCK * pedals(p).length) return MUDDY;
    const [sign] = touched(g).find(([, , ok]) => !ok) || [];
    if (UNTOUCHED[sign]) return UNTOUCHED[sign];
    return (!mic && namesFix(g)) || (empty ? solo : NOTHING);
  }

  // Do the two hands land together? Over a whole tune you can hear 70 milliseconds. The bar is the one where they were furthest apart.
  function hands() {
    const gaps = [...g.apart].map(([k, x]) => [k, Math.abs(x)]).sort(([, a], [, b]) => a - b);
    if (gaps.length < 4 || gaps[gaps.length >> 1][1] < APART) return '';
    return `Bar ${barAt(gaps.at(-1)[0])}: the hands did not land together. Play it slowly and listen for one sound.`;
  }
}
// what the result says of the run that is just over: from review(), or a gig's own words. note: one more line. need: what a gig asks for. id: the tune to fix
export let said = null;
export const tellHow = x => {
  said = x;
};

// The same for the tune of a lesson, or a whole song you added, while it is not yours yet. It has two tries in a sitting.
// ok of n were right, and it takes need. what: 'right', or 'in time' or 'held' when that is what is missing, or 'heard' by microphone. Of 'held' n are the long notes. passed: it is yours now. was: how many in the try before, if that missed the same thing.
// second: it was the last try for today. With the notes right, and only the timing or the long notes short, it is played through. from, to: the bars that are played slowly now, or nothing.
// can: what you can do now that it is yours. added: it is a song you added. soon: it is the tune that tomorrow begins with. more: a lesson comes after it. good, fix, solo: from review(). how: the first line, read: the one under it, mend: that says what to work on, fix: only that, for where there is little room, then: the last.
export function verdict({
  name,
  ok,
  n,
  need,
  what,
  passed,
  second,
  was,
  from,
  to,
  can,
  added,
  soon,
  more,
  good,
  fix,
  solo,
}) {
  const none = fix.startsWith('Nothing');
  if (passed)
    return what === 'heard'
      ? {
          how: `${ok} of ${n} heard. Played through.`,
          read: 'The microphone cannot hear your timing, or a wrong key. On a keyboard it can become yours.',
        }
      : {
          how: `${ok} of ${n}. Now it is yours.`,
          read: [can, none ? solo : fix].filter(Boolean).join(' '),
          fix: none ? '' : fix,
          mend: !none,
        };
  const through = what === 'in time' || what === 'held',
    score = `${ok} of ${what === 'held' ? many(n, 'long note') : n} ${what}`;
  if (second)
    return {
      how: `${score}. ${through ? 'Played through.' : `${ok > was ? 'Closer. ' : ''}That is enough for today.`}`,
      read: fix,
      then: added
        ? 'The whole song is here when you come back.'
        : through
          ? `${name} comes back ${soon ? 'tomorrow' : 'another day'}, for the ${what === 'held' ? 'long notes' : 'timing'}.`
          : `${name} comes ${soon ? 'first next time' : 'back another day'}.${more ? ' The next lesson is open.' : ''}`,
    };
  const bars = from === undefined ? '' : from === to ? `bar ${from}` : `bars ${from} to ${to}`;
  return {
    how: `${what === 'held' ? score : `${ok} of ${n} notes ${what}`}. ${what === 'heard' ? `It takes ${need}` : `${need} makes it yours`}.`,
    read: [good, fix].filter(Boolean).join(' '),
    fix,
    then: `${bars ? `We play ${bars} slowly, then` : 'We play'} the tune once more.`,
  };
}

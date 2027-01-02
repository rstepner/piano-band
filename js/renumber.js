// Saved progress names a lesson by its number (L16), and a step by its place in it. When the list of lessons changes, this carries a save over to the new numbers.
// save.list says how many of the changes below a save has been through. One without it is older than all of them.
// To change the list: add a change at the end of CHANGES, and leave the ones before it as they are, as somebody may still have a save from then.
// Imports nothing, as js/state.js needs it first of all.

// steps: for each old lesson that was taken apart, where each of its steps is now, or null when that step is gone. Its number itself goes where its first step went.
// More than one place: the first is the step itself, and the others are new steps that whoever played it need not play any more. Steps that lead to a tune stand with that tune, so that they stay to do as long as it does. Its stars go only to the first.
// from, by: old lesson number `from` and all after it only moved, by so many places.
// start: where the lesson that the dream put you at (save.from) is now, if that is not where its first step went.
// stay: the lesson you are at (save.piece, save.from) when the one you were at went to another place on the road.
// passed: tunes that the road now has behind you, each with the old one that shows it, or any of a few. That is the last tune of an old lesson, as no other one was ever kept as yours. When it is yours, the road and its gig do not wait for the new one.
// You never played it, so it is not yours and its lesson is not done: save.passed keeps it, and the sitting of today brings it (behind() in js/play/progress.js).
// older: the same, for a tune the game had before, so you may have begun its lesson.
// easier: the same, for a tune that asks for less than the old one did, or that took its place in a lesson you had learned. The road shows it as behind you, and the sitting does not bring it.
// An old tune that was itself only passed hands that on to the new one.
// leads: the list it leads to, as tests/content.test.js writes it: that test fails when the lessons are no longer the ones of the last change.
const CHANGES = [
  // The studio: seven lessons and not five, and the Prelude is no step any more
  {
    steps: {
      L15: ['L16.0', 'L16.1', null],
      L16: ['L17.0', 'L20.1', 'L20.2', 'L20.3'],
      L17: ['L18.0', 'L18.1', 'L18.2'],
      L18: ['L19.0', 'L19.1', 'L19.2', 'L19.3'],
      L19: ['L21.0', 'L21.1', 'L21.2'],
    },
    from: 20,
    by: 2,
    start: {L15: 'L15'}, // the first lesson of the studio, then and now
    leads: '1131:502357872',
  },
  // Every skill before the tunes that need it: lessons 1 to 14 made anew, some old ones in two, and most of the others in another order
  {
    steps: {
      L1: ['L1.0', 'L2.2'],
      L2: ['L3.0', 'L3.1', 'L3.3'],
      L3: ['L2.0', 'L2.1', 'L3.2'],
      L4: ['L4.0', 'L4.1', 'L4.2'],
      L5: ['L7.0', 'L7.1', 'L7.2'],
      L6: ['L5.0', 'L5.1', 'L5.2'],
      L7: ['L6.0', 'L7.3'],
      L8: ['L10.0', 'L10.1'],
      L9: ['L11.0', 'L11.2 L11.1'],
      L10: ['L13.0', 'L13.1'],
      L11: ['L14.0', 'L14.1', 'L14.2'],
      L12: ['L16.0', 'L16.1', 'L17.3 L17.0 L17.1 L17.2'],
      L13: ['L18.0', 'L18.3', 'L18.4 L18.1 L18.2'],
      L14: ['L19.0', 'L19.1', 'L20.3 L20.0 L20.1 L20.2'],
      // the studio
      L15: ['L22.0', 'L22.1'],
      L16: ['L23.0', 'L23.1', 'L23.2', 'L23.3'],
      L17: ['L25.0', 'L25.1', 'L25.2', 'L25.3'],
      L18: ['L26.0', 'L26.1', 'L26.2', 'L26.3'],
      L19: ['L42.0', 'L42.1', 'L42.2', 'L42.3', 'L26.4'],
      L20: ['L27.0', 'L8.0', 'L27.1', 'L52.1 L52.0', 'L27.3', 'L27.4', 'L27.5', 'L27.6'],
      L21: ['L28.0', 'L28.1', 'L34.1 L34.0', 'L28.3', 'L28.4', 'L28.5'],
      // the send-off
      L22: ['L29.0', 'L29.2 L29.1'],
      L23: ['L30.0', 'L30.1', 'L30.2', 'L50.1 L50.0'],
      L24: ['L32.0', 'L32.1', 'L32.2', 'L32.3', 'L32.4'],
      L25: ['L51.0', 'L51.1', 'L51.2'],
      L26: ['L53.0', 'L54.0', 'L53.1'],
      L27: ['L54.1', 'L54.2'],
      // the cities
      L28: ['L37.0', 'L37.1', 'L37.2'],
      L29: ['L48.0', 'L48.1', 'L48.2', 'L48.3'],
      L30: ['L38.0', 'L38.1', 'L38.2', 'L38.3'],
      L31: ['L39.0', 'L39.1', 'L39.2'],
      L32: ['L40.0', 'L40.1', 'L40.2'],
      L33: ['L43.0', 'L43.1', 'L43.2', 'L43.3'],
      L34: ['L44.0', 'L44.1', 'L44.2'],
      L35: ['L41.0', 'L41.1', 'L41.2'],
      L36: ['L46.0', 'L46.1', 'L46.2', 'L46.3'],
      L37: ['L47.0', 'L47.1', 'L47.2'],
      L38: ['L35.0', 'L35.1', 'L35.2'],
      L39: ['L56.0', 'L56.1', 'L56.2'],
      L40: ['L36.0', 'L36.1', 'L36.2'],
      L41: ['L49.0', 'L49.1', 'L49.2'],
      L42: ['L58.0', 'L58.1'],
    },
    from: 43, // every lesson is above
    by: 0,
    start: {},
    // these went to another place: you stay where you were
    stay: {L19: 'L27', L25: 'L31', L26: 'L31', L27: 'L31', L29: 'L38', L38: 'L49', L40: 'L49'},
    // The tunes that are new, and those that stand earlier on the road now
    passed: {
      bunsRest: ['susannaChords', 'L14b'], // two old lessons came after its place, one with its drill
      saintsEven: 'L6b',
      lavender: 'L7b',
      yankee: 'susannaRight',
      tell: 'L14b',
      surprise: 'L19b',
      nunSich: 'elise',
      // these came after the old send-off, or not at all
      restYe: 'L15c',
      largo: 'L15c',
      auraPedal: 'L21b',
      moonEasy: 'L33b',
    },
    older: {L30b: 'L15c', L31b: 'L15c'},
    easier: {
      maryEven: 'mary',
      bellsBoth: 'L3b',
      lightlyRow: 'L3b',
      longAgo: 'L6b',
      maryChords: 'susannaChords',
      goodKing: 'L7b',
      joyD: 'nowell',
      starBroken: 'bellsRock',
      nunSharp: 'L33b',
    },
    leads: '1598:730784926',
  },
  // Lesson 3 teaches one of its two tunes, and you pick it. The step of Jingle Bells is gone, and that of Ode to Joy is the one with the choice
  {
    steps: {L3: ['L3.0', 'L3.1', null, 'L3.2']},
    from: 59, // no lesson moved
    by: 0,
    start: {},
    leads: '1586:1674813356',
  },
  // The C scale has a drill for finger 3 over the thumb before its tune. F major has its left-hand scale and that hand's reading line no more
  {
    steps: {
      L13: ['L13.0', 'L13.2 L13.1'],
      L18: ['L18.0', null, null, 'L18.1', 'L18.2'],
    },
    from: 59, // no lesson moved
    by: 0,
    start: {},
    leads: '1580:1689943919',
  },
  // The left hand and the dot each have a step where the band plays a bar and you play it back
  {
    steps: {
      L5: ['L5.0', 'L5.1', 'L5.3 L5.2'],
      L7: ['L7.0', 'L7.2 L7.1', 'L7.3', 'L7.4'],
    },
    from: 59, // no lesson moved
    by: 0,
    start: {},
    leads: '1601:141385123',
  },
  // Between the drill on three chords and its tune you find by ear which of them fits
  {
    steps: {L10: ['L10.0', 'L10.2 L10.1']},
    from: 59, // no lesson moved
    by: 0,
    start: {},
    leads: '1615:154959454',
  },
  // Three lessons on minor keys have less at once: no chords of A minor, no second scale and no chords in B minor, and the carol in E minor has its first half as a step before it
  {
    steps: {
      L30: ['L30.0', null, 'L30.1', 'L30.2'],
      L31: ['L31.0', 'L31.1', 'L31.2', 'L31.4 L31.3'],
      L32: ['L32.0', null, null, 'L32.1', 'L32.2'],
    },
    from: 59, // no lesson moved
    by: 0,
    start: {},
    leads: '1606:-1832676282',
  },
  // In the lesson on the four-chord loop you play a tune you know from the names of its chords, before the two jams
  {
    steps: {L43: ['L43.0', 'L43.1', 'L43.3 L43.2', 'L43.4']},
    from: 59, // no lesson moved
    by: 0,
    start: {},
    leads: '1621:-1060219327',
  },
  // Lesson 3 has a step where you make up bars of your own, before its tune
  {
    steps: {L3: ['L3.0', 'L3.1', 'L3.3 L3.2']},
    from: 59, // no lesson moved
    by: 0,
    start: {},
    leads: '1632:230707257',
  },
  // The lessons on rests and on the C scale each have such a step too, right before the tune
  {
    steps: {
      L8: ['L8.0', 'L8.2 L8.1'],
      L13: ['L13.0', 'L13.1', 'L13.3 L13.2'],
    },
    from: 59, // no lesson moved
    by: 0,
    start: {},
    leads: '1652:1221069659',
  },
  // The solo over twelve bars of blues has two steps before it: one note, and then three
  {
    steps: {L38: ['L38.0', 'L38.1', 'L38.2', 'L38.5 L38.3 L38.4']},
    from: 59, // no lesson moved
    by: 0,
    start: {},
    leads: '1676:-603858189',
  },
  // Joy to the World is the tune of one lesson and not of three. The left-hand scale and D major end with other tunes, in the same places
  {
    steps: {},
    from: 59, // no lesson moved
    by: 0,
    start: {},
    easier: {walkC: 'joyLeft', shenandoah: 'joyD'},
    leads: '1680:2004392679',
  },
];
export const LIST = CHANGES.length;
export const LEADS = CHANGES.at(-1).leads;

function change(save, {steps, from, by, start, stay = {}, passed = {}, easier = {}, older = {}}) {
  const moved = id => (/^L\d+$/.test(id) && +id.slice(1) >= from ? `L${+id.slice(1) + by}` : id),
    lesson = id => stay[id] || (steps[id] ? steps[id][0].split('.')[0] : moved(id)),
    places = (id, k) => (steps[id] ? steps[id][k]?.split(' ') || [] : [`${moved(id)}.${k}`]),
    out = {...save};
  delete out.day; // the sitting of today names lessons by their old numbers, so it begins again
  if (save.piece) out.piece = lesson(save.piece); // the id of a piece stays as it is
  if (save.from) out.from = start[save.from] || lesson(save.from);
  if (save.low) out.low = lesson(save.low);
  if (save.pd) {
    out.pd = {};
    for (const id in save.pd)
      for (const k in save.pd[id])
        for (const place of places(id, k)) {
          const [to, at] = place.split('.');
          (out.pd[to] ||= {})[at] ||= save.pd[id][k];
        }
  }
  if (save.star) {
    out.star = {};
    for (const key in save.star) {
      const [id, k] = key.split('.'),
        to = k ? places(id, k)[0] : key; // a gig has no step, and stays
      if (to) out.star[to] = save.star[key];
    }
  }
  const has = id => save.mine?.[id] || save.through?.[id];
  for (const [list, how] of [
    [passed, 1],
    [easier, 2],
    [older, 3],
  ])
    for (const id in list) {
      const old = [list[id]].flat(),
        mark = old.some(has) ? how : old.map(x => save.passed?.[x]).find(Boolean);
      if (mark && !has(id)) out.passed = {...out.passed, [id]: mark};
    }
  return out;
}
// The save by the list of today. One that is already comes back as it is.
export const renumber = save =>
  save.list >= LIST ? save : {...CHANGES.slice(save.list || 0).reduce((s, c) => change(s, c), save), list: LIST};

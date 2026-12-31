// Saved progress names a lesson by its number (L16), and a step by its place in it. When the list of lessons changes, this carries a save over to the new numbers.
// save.list says how many of the changes below a save has been through. One without it is older than all of them.
// To change the list: add a change at the end of CHANGES, and leave the ones before it as they are, as somebody may still have a save from then.
// Imports nothing, as js/state.js needs it first of all.

// steps: for each old lesson that was taken apart, where each of its steps is now, or null when that step is gone. Its number itself goes where its first step went.
// More than one place: the first is the step itself, and the others are new steps that whoever played it need not play any more. Its stars go only to the first.
// from, by: old lesson number `from` and all after it only moved, by so many places.
// start: where the lesson that the dream put you at (save.from) is now, if that is not where its first step went.
// stay: the lesson you are at (save.piece, save.from) when the one you were at went to another place on the road.
// tunes: new tunes of lessons, each with the old one that shows you can play it.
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
  // Every skill before the tunes that need it: lessons 1 to 14 made anew, and most of the others in another order
  {
    steps: {
      L1: ['L1.0', 'L2.2 L1.1'],
      L2: ['L3.0', 'L3.1', 'L3.3'],
      L3: ['L2.0', 'L2.1', 'L3.2'],
      L4: ['L4.0', 'L4.1', 'L4.2'],
      L5: ['L7.0', 'L7.1', 'L7.2'],
      L6: ['L5.0', 'L5.1', 'L5.2'],
      L7: ['L6.0', 'L7.3 L6.1'],
      L8: ['L9.0', 'L9.1'],
      L9: ['L10.0', 'L10.2 L10.1'],
      L10: ['L12.0', 'L12.1'],
      L11: ['L13.0', 'L13.1', 'L13.2'],
      L12: ['L15.0 L15.1', 'L15.4 L15.3', 'L15.5 L15.2 L14.0 L14.1'],
      L13: ['L16.0 L16.1', 'L16.3 L16.2', 'L16.4'],
      L14: ['L17.0 L17.1 L17.2', 'L17.4 L17.3', 'L17.5'],
      // the studio
      L15: ['L19.0', 'L19.1 L18.0 L18.1'],
      L16: ['L20.0', 'L20.1', 'L20.2', 'L20.3'],
      L17: ['L22.0 L21.0', 'L22.1 L21.1', 'L22.2', 'L22.3'],
      L18: ['L23.0', 'L23.1', 'L23.2', 'L23.3'],
      L19: ['L39.0', 'L39.1', 'L39.2', 'L39.3', 'L23.4'],
      L20: ['L24.0', 'L8.0', 'L24.1', 'L49.1 L49.0 L24.2', 'L24.3', 'L24.4', 'L24.5', 'L24.6'],
      L21: ['L25.0', 'L25.1', 'L31.1 L31.0 L25.2', 'L25.3', 'L25.4', 'L25.5'],
      // the send-off
      L22: ['L26.0', 'L26.1'],
      L23: ['L27.0', 'L27.1', 'L27.2', 'L47.1 L47.0 L27.3'],
      L24: ['L29.0', 'L29.1', 'L29.2', 'L29.3', 'L29.4'],
      L25: ['L48.0', 'L48.1', 'L48.2'],
      L26: ['L50.0', 'L50.1', 'L50.2'],
      L27: ['L50.3', 'L50.4'],
      // the cities
      L28: ['L34.0', 'L34.1', 'L34.2'],
      L29: ['L45.0', 'L45.1', 'L45.2', 'L45.3'],
      L30: ['L35.0', 'L35.1', 'L35.2', 'L35.3'],
      L31: ['L36.0', 'L36.1', 'L36.2'],
      L32: ['L37.0', 'L37.1', 'L37.2'],
      L33: ['L40.0', 'L40.1', 'L40.2', 'L40.3'],
      L34: ['L41.0', 'L41.1', 'L41.2'],
      L35: ['L38.0', 'L38.1', 'L38.2'],
      L36: ['L43.0', 'L43.1 L42.0', 'L43.2', 'L43.3 L42.1'],
      L37: ['L44.0', 'L44.1', 'L44.2'],
      L38: ['L32.0', 'L32.1', 'L32.2'],
      L39: ['L52.0', 'L52.1', 'L52.2'],
      L40: ['L33.0', 'L33.1', 'L33.2'],
      L41: ['L46.0', 'L46.1', 'L46.2'],
      L42: ['L53.1', 'L53.2 L53.0 L51.0 L51.1'],
    },
    from: 43, // every lesson is above
    by: 0,
    start: {},
    // these went to another place: you stay where you were
    stay: {L19: 'L24', L25: 'L28', L26: 'L28', L27: 'L28', L29: 'L35', L38: 'L46', L40: 'L46'},
    tunes: {
      maryEven: 'mary',
      bellsBoth: 'L3b',
      lavender: 'L7b',
      yankee: 'susannaRight',
      starBroken: 'odeRock',
      tell: 'L14b',
      surprise: 'L19b',
      nunSich: 'elise',
      auraPedal: 'L21b',
      moonEasy: 'L33b',
    },
    leads: '1485:1088220226',
  },
];
export const LIST = CHANGES.length;
export const LEADS = CHANGES.at(-1).leads;

function change(save, {steps, from, by, start, stay = {}, tunes = {}}) {
  const moved = id => (/^L\d+$/.test(id) && +id.slice(1) >= from ? `L${+id.slice(1) + by}` : id),
    lesson = id => stay[id] || (steps[id] ? steps[id][0].split('.')[0] : moved(id)),
    places = (id, k) => (steps[id] ? steps[id][k]?.split(' ') || [] : [`${moved(id)}.${k}`]),
    out = {...save};
  delete out.day; // the sitting of today names lessons by their old numbers, so it begins again
  if (save.piece) out.piece = lesson(save.piece); // the id of a piece stays as it is
  if (save.from) out.from = start[save.from] || lesson(save.from);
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
  for (const kept of ['mine', 'through'])
    for (const id in tunes) if (save[kept]?.[tunes[id]]) out[kept] = {...out[kept], [id]: save[kept][tunes[id]]};
  return out;
}
// The save by the list of today. One that is already comes back as it is.
export const renumber = save =>
  save.list >= LIST ? save : {...CHANGES.slice(save.list || 0).reduce((s, c) => change(s, c), save), list: LIST};

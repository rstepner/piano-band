// Saved progress names a lesson by its number (L16), and a step by its place in it. When the list of lessons changes, this carries a save over to the new numbers.
// save.list says how many of the changes below a save has been through. One without it is older than all of them.
// To change the list: add a change at the end of CHANGES, and leave the ones before it as they are, as somebody may still have a save from then.
// Imports nothing, as js/state.js needs it first of all.

// steps: for each old lesson that was taken apart, where each of its steps is now, or null when that step is gone. Its number itself goes where its first step went.
// from, by: old lesson number `from` and all after it only moved, by so many places.
// start: where the lesson that the dream put you at (save.from) is now, if that is not where its first step went.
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
];
export const LIST = CHANGES.length;
export const LEADS = CHANGES.at(-1).leads;

function change(save, {steps, from, by, start}) {
  const moved = id => (/^L\d+$/.test(id) && +id.slice(1) >= from ? `L${+id.slice(1) + by}` : id),
    lesson = id => (steps[id] ? steps[id][0].split('.')[0] : moved(id)),
    step = (id, k) => (steps[id] ? steps[id][k] : `${moved(id)}.${k}`),
    out = {...save};
  delete out.day; // the sitting of today names lessons by their old numbers, so it begins again
  if (save.piece) out.piece = lesson(save.piece); // the id of a piece stays as it is
  if (save.from) out.from = start[save.from] || lesson(save.from);
  if (save.pd) {
    out.pd = {};
    for (const id in save.pd)
      for (const k in save.pd[id]) {
        const [to, at] = step(id, k)?.split('.') || [];
        if (to) (out.pd[to] ||= {})[at] = save.pd[id][k];
      }
  }
  if (save.star) {
    out.star = {};
    for (const key in save.star) {
      const [id, k] = key.split('.'),
        to = k ? step(id, k) : key; // a gig has no step, and stays
      if (to) out.star[to] = save.star[key];
    }
  }
  return out;
}
// The save by the list of today. One that is already comes back as it is.
export const renumber = save =>
  save.list >= LIST ? save : {...CHANGES.slice(save.list || 0).reduce((s, c) => change(s, c), save), list: LIST};

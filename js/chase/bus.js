// What happens in a run is told here, and whoever wants to know listens. The rules of the run know none of the listeners.
// To listen, make a file with on('pass', ({run, it, clean, off}) => ...) and put its name in features.js. Each event brings one object, with the run in it:
// begin  {run}
// beat   {run, beat, t, per}: it is about to sound, up to a quarter of a second ahead. t: when, on the clock of the sound engine. per: seconds a beat
// sign   {run, it, list}: new signs are up. list: a sign for each lane, null where you are
// right  {run, it, note, sign, m, v, t, took}: note: the one that was asked, m: the key. took: seconds since the sign came up, or since the right key before
// wrong  {run, it, m, v, t}
// swerve {run, it, from, to, off}: off: seconds from the nearest beat, below 0 when early
// rush   {run, it, cut, secs}: it is solved, and the road shoots by until you are past it. cut: the beats that were cut out of the way, secs: until you are there
// pass   {run, it, clean, off}: clean: no wrong key since the obstacle before. off: as for swerve, of what got you through, or null
// boost  {run, it}: a swerve or a wall right on the beat, once for each obstacle (van.js)
// hit    {run, it, saved}: saved: the helmet took the worst of it. The run goes on
// caught {run}: the van has you. The run is over in a moment
// over   {run, facts}: what is put in facts here is on the page after the run too (end.js)

const heard = new Map();
export const on = (name, f) => heard.set(name, [...(heard.get(name) || []), f]);
export const fire = (name, what) => heard.get(name)?.forEach(f => f(what));

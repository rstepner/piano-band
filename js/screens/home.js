// The road, which is your career: its places, and in each one a small road with the lessons and the gig. Also your profile: your level, your account, your numbers and your keys, or your band before the first scale. The first screen is front.js.

import {$, calm, cur, flow, g, save, seq, setSeq, store, to} from '../state.js';
import {LESSONS, lesson, nick} from '../content/lessons.js';
import {MEMBERS} from '../content/members.js';
import {byId, hasRoad, piece, roadSong, short} from '../content/pieces.js';
import {stopsOf} from '../content/path.js';
import {takeUp} from '../content/soloist.js';
import {HALL, ROOM, VENUE, gigNameOf} from '../content/venues.js';
import {confetti, esc, ic, placePic, ringPic, roadPic, roadY, starPic, tableau} from '../draw/art.js';
import {frame} from '../draw/places.js';
import {wheel} from '../draw/wheel.js';
import {meet, nums} from '../play/finish.js';
import {play} from '../play/run.js';
import {learnStop, offRehearsal, putAway, refresh, rehearse, rehearseBig, rehearseSong} from '../play/rehearsal.js';
import {
  careerAt,
  ended,
  gigPassed,
  isOpen,
  isThrough,
  keySteps,
  keysBegun,
  kindOpen,
  lastOpen,
  layersAt,
  learned,
  levelNow,
  lockOf,
  locked,
  markOf,
  needs,
  needsTime,
  newBehind,
  nextUp,
  starsOf,
  stepsDone,
  tuneOf,
  tunesOf,
} from '../play/progress.js';
import {openWriting} from '../play/write.js';
import {finale, finaleLeft} from '../play/finale.js';
import {levelOf} from '../play/keys.js';
import {gigs, openBookings, shop} from './bookings.js';
import {bandName, nameBand} from './bandname.js';
import {edge, onTurn, win} from './edges.js';
import {ob} from './first-run.js';
import {drawFront, front} from './front.js';
import {lastPage} from './last.js';
import {fromProfile, list, openKey, openRehearsal, openSongbook, pickPage} from './rehearse.js';
import {menu} from './menu.js';
import {askGig} from './needs.js';
import {chooseSet} from './setlist.js';
import {standAt, travel} from '../scenes/scenes.js';
import {rouse, tuneUp} from '../sound.js';
import {band, member} from '../draw/people.js';
import {wayOut} from '../play/part.js';
import {pick, putUp} from '../play/sets.js';
import {DREAMING} from '../play/dream.js';
import {turnWhen, whenYouPlay} from '../play/day.js';
import {openPage, view} from './page.js';
import {say} from '../draw/stage.js';

// Before the first scale your profile has the band here, and the keys come with the lesson on the C scale. Only the next member says what brings them.
const crew = () => {
  const n = band(),
    who = ({name, icon, how}, i) =>
      i < n
        ? `<li class="in"><svg viewBox="-60 -166 120 170" role="img" aria-label="In your band:">${member(i)}</svg><b>${name}</b></li>`
        : `<li${i === n ? ' class="next"' : ''}><i>${ic(icon)}</i><b>${name}${i === n ? `<small>${how}</small>` : ''}</b></li>`;
  return `<ul class="crew">${MEMBERS.map(who).join('')}</ul>`;
};
// the name of your band, and a tap changes it. Nothing without one
const named = () => {
  const name = esc(bandName());
  return (
    name &&
    `<button data-band aria-label="Your band: ${name}. Change the name"><span>${name}</span>${ic('pen')}</button>`
  );
};
function profile() {
  menu(false);
  const from = $('card').dataset.home; // also when it is closed by now
  // back from the page of a key that was opened here: the way out of the profile stays as it was
  if (from && from !== 'keys' && !onKeyPage()) cameFrom = {shop: 'gigs', list: 'pick'}[from] || from;
  const text = `Each key fills in as you learn its scale, its three chords and its tune. Major keys are outside, their minor partners inside. A scale and its chords fill in ring by ring, one for each new day of steady rounds. ${keysBegun()} of 24 begun. Tap a key to work on it.`;
  const fields = k => keySteps(k).map((x, j) => (j > 1 ? !!x[0] : levelOf((j ? 'ch' : '') + k) || +!!x[0]));
  const label = k => {
    const steps = keySteps(k);
    return `${byId(k + '1').t.replace(' harmonic', '')}, ${steps.filter(x => x[0]).length} of ${steps.length} begun`;
  };
  const l = levelNow(),
    keys = kindOpen('scales');
  openPage(
    'keys',
    `<h2 class="level">Lesson ${LESSONS.indexOf(l) + 1} of ${LESSONS.length}<small>${nick(l)}</small></h2><div class="nums">${named()}${nums()}<button id="keepb" hidden></button>${whenYouPlay() && `<button data-when>${whenYouPlay()}</button>`}</div><div class="wheel">${keys ? `<h3>Your keys</h3>${wheel(fields, k => `data-k="${k}" aria-label="${label(k)}"`)}` : crew()}<button data-find>${ic('moon')}Find my level</button></div>`,
    keys ? text : 'Who is in your band, and what brings the next one.',
  );
  to.account?.();
}

// ---------- the road ----------
// The big road has only places. Each one opens a small road: a star for each of its lessons, the big piece where the place has one, from the send-off on your own song, and its gig last.
// One stop is big: on the big road the place you have come to, on a small one what comes next. Every other stop can be tapped too, and a tap always leads somewhere.
// A song you added has a small road too, and so has one of the songbook that no lesson teaches (content/path.js): it opens from the songbook, in the garage.
// Lessons are never locked, not even far ahead. Those the dream skipped are white, like all you have not played, and no gig waits for them.

let here = -1; // the place whose small road is up, or the id of a song, or -1 for the big road
const song = () => typeof here === 'string' && (hasRoad(here) ? roadSong(here) : byId(here));
export let at = ''; // the big stop, by its id: 'at0' the first place, 'gig0' its gig, 'big3' the big piece of the fourth, 'song4' your song at the fifth, 'L1' a lesson. '' when there is none
const placeOf = id => +id.replace(/^\D+/, ''); // the venue of a stop that is no lesson
const lessonOf = id => LESSONS.find(l => l.id === id);

// what comes next at venue v. A place you have not come to has nothing that is next.
function nextAt(v) {
  if (song()) return stopsOf(song()).find(s => !s.side && !s.done.every(Boolean))?.id || 'whole';
  if (!isOpen(v)) return '';
  const {id, l} = nextUp(v);
  return l ? l.id : (id === 'beyond' ? 'gig' : id) + v; // the big piece, your song or the gig. What comes after the finale has no stop, so there it is the gig of the hall
}

// a tap on a stop. A lesson or a gig starts at once: the browser lets sound and MIDI start only inside the tap.
export function tapStop(id) {
  if (g || flow.busy || !id) return;
  if (song()) return learnStop(song(), id);
  const l = lessonOf(id),
    v = placeOf(id);
  if (l) return rehearse(l);
  if (id.startsWith('at')) return openPlace(v);
  if (id.startsWith('big')) return rehearseBig(v);
  if (id.startsWith('song')) return save.song ? rehearseSong(v) : openWriting(() => openPlace(v));
  if (!isOpen(v)) return locked(lastOpen()) ? askGig(lastOpen()) : openPlace(lastOpen()); // it opens with this one
  if (locked(v)) return askGig(v);
  if (v !== HALL) return chooseSet(v);
  if (!finaleLeft()) return refresh(HALL);
  finale();
  play();
}

// from the sitting of today: the gig of venue v, on its road
to.toGig = v => {
  openPlace(v);
  tapStop('gig' + v);
};

const unit = () => win.u * (win.up ? 1.35 : 1); // held upright there is more room under the band, so the road is larger there
const LOCK = `<span class="lock">${ic('lock')}</span>`,
  DONE = `<span class="lock ok">${ic('ok')}</span>`,
  sign = v => `<svg viewBox="-46 -40 92 80" aria-hidden="true">${placePic(v)}</svg>`,
  won = n => (n ? `, ${n} of 3 stars` : '');

// the sign in the hollow star of a tune that is played through: it still needs the timing (or its long notes held), or the microphone could not hear that
const throughSign = p => (needsTime(p) ? 'bpm' : 'mic');

// The stops of a road: id, the name under it, label: more of it for a screen reader, pic: what stands there, ring and inside: the same when it is big, open: the road is coloured as far as here.
const places = () =>
  VENUE.map(({name}, v) => ({
    id: 'at' + v,
    name,
    label: isOpen(v) ? (gigPassed(v) ? ', done' : '') : ', closed',
    pic: sign(v) + (isOpen(v) ? (gigPassed(v) ? DONE : '') : LOCK),
    ring: () => [...lockOf(v), gigPassed(v)],
    inside: sign(v),
    open: isOpen(v),
  }));
const songStops = () =>
  stopsOf(song()).map(({id, name, icon, done, side}) => {
    const all = done.every(Boolean),
      hollow = id === 'whole' && done[0] && !all, // played, and not yours yet
      through = hollow && isThrough(song());
    return {
      id,
      name,
      side,
      hollow,
      label: all ? ', done' : through ? ', played through' : hollow ? ', played' : '',
      pic: starPic(all ? 'ok' : through ? throughSign(song()) : icon, '', all),
      ring: () => done,
      inside: ic(icon),
    };
  });
function stopsAt(v) {
  const {ids, own} = VENUE[v],
    [big, song] = ['big', 'song'].map(id => needs(v).find(n => n.id === id));
  return [
    ...ids.map(lessonOf).map(l => ({
      id: l.id,
      name: newBehind(l) ? `New: ${l.nick}` : l.nick, // it came into the list behind you
      label: markOf(l) && `, ${markOf(l)}`,
      pic: starPic(
        {learned: 'ok', 'played through': throughSign(tunesOf(l).find(isThrough) || tuneOf(l)), 'behind you': 'ok'}[
          markOf(l)
        ] || '',
        '',
        learned(l),
      ), // one that is only behind you has a tick: like one played through, a hollow star with its sign in it
      hollow: !!markOf(l) && !learned(l),
      ring: () => [...stepsDone(l), learned(l)],
      inside: ic('play'),
    })),
    ...(big
      ? [
          {
            id: 'big' + v,
            name: short(big.p),
            label: big.done ? ', done' : `, ${big.n} of ${big.of} steps done`,
            pic: starPic(big.done ? 'ok' : 'tune', '', big.done),
            ring: () => layersAt(v).map(x => x.done),
            inside: ic('play'),
          },
        ]
      : []),
    ...(own
      ? [
          {
            id: 'song' + v,
            name: 'Your song',
            label: song.done ? ', done' : '',
            pic: starPic(song.done ? 'ok' : song.written ? 'tune' : 'pen', '', song.done),
            ring: () => [song.written, song.done],
            inside: ic(song.written ? 'play' : 'pen'),
          },
        ]
      : []),
    {
      id: 'gig' + v,
      name: gigNameOf(v),
      label: isOpen(v) && !locked(v) ? (gigPassed(v) ? won(starsOf('gig' + v)) : '') : ', locked',
      pic: sign(v) + (isOpen(v) && !locked(v) ? '' : LOCK),
      ring: () => [gigPassed(v)],
      inside: `${sign(v)}<b>${ic('play')}</b>`,
      gig: true,
    },
  ];
}

const SLOT = 100, // the least room for a stop of a small road, and the most
  WIDE = 170,
  TIGHT = 130, // with less, the large name of a gig needs two lines
  APART = 150, // from place to place
  HALF = 50; // from the middle of a large sign to its edge
function road() {
  const u = unit(),
    small = here !== -1,
    stops = song() ? songStops() : small ? stopsAt(here) : places(),
    n = stops.length,
    room = win.w - edge.l - edge.r - 24 * u,
    slot = small ? Math.max(SLOT * u, Math.min(WIDE * u, room / n)) : APART * u;
  // a small road stands in the middle when all of it fits, a little to the left if the name of its gig would come too near the edge
  let start = (win.w - n * slot) / 2;
  if (small) start -= Math.max(0, start + (n - 0.5) * slot + 84 * u - (win.w - Math.max(16, edge.r)));
  // it scrolls when there are too many stops, or when the first one would be off the page
  const fits = n * slot <= win.w - edge.l - edge.r && start + slot / 2 >= edge.l + HALF * u;
  if (!fits) start = Math.max(16, edge.l) + 6 * u;
  const mid = i => start + (i + 0.5) * slot,
    big = stops.findIndex(s => s.id === at),
    come = small ? (song() || isOpen(here) ? mid(big) : 0) : mid(stops.findLastIndex(s => s.open)),
    end = fits ? win.w : mid(n - 1) + slot / 2 + Math.max(16, edge.r);
  const html = stops.map(({id, name, label, pic, ring, inside, gig, hollow}, i) => {
    const pos = `style="--x:${mid(i).toFixed(1)}px;--y:${roadY(mid(i), u).toFixed(1)}px"`,
      kind = id.startsWith('at') ? ' place' : gig ? ' gig' : hollow ? ' hollow' : '';
    return i === big
      ? `<button class="stop big${kind}" data-stop="${id}" aria-label="${name}${label}, next" aria-current="true" ${pos}>${ringPic(ring())}<i class="go">${inside}</i></button><div class="tag${gig && slot < TIGHT * u ? ' two' : ''}" ${pos}>${name}</div>`
      : `<button class="stop${kind}" data-stop="${id}" aria-label="${name}${label}" ${pos}>${pic}<span class="nick">${name}</span></button>`;
  });
  return `<div class="road" style="--u:${u.toFixed(3)}px;--slot:${slot.toFixed(1)}px;width:${end}px"><svg class="line" width="${end}" height="1" aria-hidden="true">${roadPic(mid(0), mid(stops.findLastIndex(s => !s.side)), come, u)}</svg>${html.join('')}</div>`;
}

// When you looked along the road and stopped, it goes back by itself, so that home always has its play sign.
let back = 0; // the timer of that
const LOOK = 5000; // ms
function watch(row, home) {
  row.onscroll = () => {
    clearTimeout(back);
    const mid = row.querySelector('.big').offsetLeft - row.scrollLeft;
    if (mid < 0 || mid > row.clientWidth) back = setTimeout(() => row.isConnected && view() && home(), LOOK);
  };
  row.onscroll();
}
// what the lessons of venue v are about. The hall has none
const topics = v => (VENUE[v].topics ? `<small>${VENUE[v].topics}</small>` : '');
// draw the road that is up as it stands
function show() {
  const small = here !== -1,
    v = song() ? ROOM : small ? here : placeOf(at);
  if (isOpen(v)) standAt(v);
  if (v === HALL && isOpen(v)) tuneUp(); // the orchestra is large: fetch it now
  // new: nothing done yet, the big sign beats
  openPage(
    small ? 'place' : 'path',
    `<div class="home${Object.keys(save.pd).length ? '' : ' new'}"><div class="hs"></div>${small ? `<h2>${song() ? esc(short(song())) : VENUE[v].name + topics(v)}</h2>` : ''}<div class="row">${road()}</div></div>`,
  );
  const box = $('ckeys'),
    row = box.querySelector('.row');
  // the band where it plays now. After the last concert there is still paper in the air.
  const hs = box.querySelector('.hs'),
    size = [hs.clientWidth, hs.clientHeight],
    gold = v === HALL && ended();
  takeUp();
  hs.innerHTML = tableau(v, size, band(), {extra: gold ? confetti(46, frame(v, size[0] / size[1], band())) : ''});
  const big = row.querySelector('.big');
  if (!big) return;
  const go = smooth =>
    row.scrollTo({left: big.offsetLeft - row.clientWidth / 2, behavior: smooth && !calm ? 'smooth' : 'auto'});
  go();
  watch(row, () => go(true));
}

// Top left: from a small road to the big one, and from there, the list of gigs and the rehearsal to the first screen. From the page of a key to the profile or the rehearsal, wherever it was opened, from the profile back to where that was opened, and from anything else to the road or the list.
let cameFrom = 'path';
const onKeyPage = () => fromProfile() && !!$('ckeys').querySelector('.keyring'); // is a key of the profile up, or was it the last page?
$('hm').onclick = () => {
  if (g || flow.busy) return;
  const page = view();
  if (page === 'place') song() ? openSongbook() : bigRoad();
  else if (['path', 'gigs', 'pick'].includes(page)) front();
  else if (page === 'did') openPlace(HALL);
  else if (page === 'list') onKeyPage() ? profile() : openRehearsal();
  else
    (page === 'keys'
      ? {front, path: bigRoad, place: () => openPlace(here), gigs: openBookings, pick: openRehearsal}[cameFrom]
      : wayOut())();
};
// Whatever was played is put away, and the band goes to venue v. played: the venue whose gig was played just now, or -1
function arrive(v, played = -1) {
  putAway();
  meet();
  if (isOpen(v)) travel(v, played);
}
// The big road, at the place you are at: the newest one, or the one you went back to after the test. Career opens here.
function bigRoad(played) {
  arrive(lastOpen(), played);
  here = -1;
  at = 'at' + careerAt();
  show();
}
// the small road of venue v, or of a song, by its id
function openPlace(v, played) {
  arrive(v, played);
  here = v;
  at = nextAt(v);
  show();
}
// Straight to the small road you are at, from a page that says what to do there. After a gig it is that of the gig, or, when a new place has just opened, the big road, to see it move on.
export function path() {
  const gig = flow.pending === 'gig',
    played = gig ? flow.lastGig : -1; // pick() forgets it
  if (gig && played === lastOpen() - 1) bigRoad(played);
  else openPlace(gig ? played : (seq?.v ?? careerAt()), played);
}

$('card').onclick = e => {
  e.stopPropagation();
  const on = q => e.target.closest(q);
  if (['gigs', 'shop', 'pick', 'list'].includes(view())) return;
  if (on('[data-k]')) return openKey(on('[data-k]').dataset.k);
  if (['path', 'place'].includes(view())) {
    if (on('[data-stop]')) tapStop(on('[data-stop]').dataset.stop);
    return;
  }
  if (on('[data-when]')) {
    turnWhen();
    on('[data-when]').textContent = whenYouPlay();
    return;
  }
  if (on('[data-band]')) return g || flow.busy ? undefined : nameBand(profile);
  if (on('[data-find]')) {
    if (g || flow.busy) return;
    rouse();
    return ob(DREAMING); // the dream again
  }
};

// the page is laid out for the screen's width, so lay it out again when that changes
onTurn(() => {
  ({front: drawFront, path: show, place: show, keys: profile, gigs, shop, pick: pickPage, list, did: lastPage})[
    view()
  ]?.();
});
export function choose(id) {
  if (id === 'own' && !save.song) return openWriting(front); // nothing to play yet
  if (id === 'riff' && !save.riff) return openWriting(front, {riff: true});
  offRehearsal();
  save.piece = id;
  store();
  flow.part = 0;
  pick();
  if (lesson()) return intro();
  const b = save.piece !== '?' && save.best[cur.id];
  say(save.piece === '?' ? 'A surprise scale' : short(cur), b ? `♩ ${b}` : '');
}
export const intro = () => {
  const l = lesson();
  say(l.t.replace(/^\d+\. /, ''));
};
$('profile').onclick = () => {
  if (g || flow.busy) return;
  if (view() === 'keys') return $('hm').click(); // a second tap closes it
  // out of a gig or the rehearsal: back to the piece that is picked
  offRehearsal();
  if (seq || flow.pending === 'gig') {
    setSeq(null);
    putUp(piece());
  }
  $('res').hidden = true;
  profile();
};
Object.assign(to, {path, bigRoad, openPlace});

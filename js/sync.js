// Progress is also kept in Supabase, for players who signed in with their email: Safari throws away what a page keeps after a week without a visit.
// The browser's own copy is still the one that is played from, so everything works without a network. Nothing is drawn here, that is screens/account.js.

import {SAVED, before, closeStore, to} from './state.js';
import {renumber} from './renumber.js';
import {SONGS} from './content/added.js';
import {KEY, PROJECT} from './supabase.js';

export const on = !!(PROJECT && KEY);

const read = (key, none) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? none;
  } catch (e) {
    return none;
  }
};
// Who is signed in, read anew each time, as another tab may have changed it. email, user: whose it is. token, refresh, until: the way in. refresh is '' when it was refused.
// rev, sum: the save this browser and the cloud last agreed on. sent: when a code was sent.
// pick: 'ask' when the email had a save already and the player has to say which one counts, 'new' when the one in the cloud has to go. Nothing is sent or taken in while it is 'ask'.
const ME = 'band-game-sync';
export const me = () => read(ME, {});
export const note = x => localStorage.setItem(ME, JSON.stringify({...me(), ...x}));

// A save may still go by an old list of lessons: the one in the cloud, or one that a tab left open stored here. Each is carried over where it is read,
// so merge(), carry(), put() and the sums only ever see the numbers of today.
const today = data => ({...data, save: renumber(data.save || {})});
const here = () => today({save: read(SAVED, {}), songs: read(SONGS, [])});
function put({save, songs}) {
  localStorage.setItem(SONGS, JSON.stringify(songs || []));
  localStorage.setItem(SAVED, JSON.stringify(save));
  closeStore(); // what this page still remembers is older
}

// Two saves are the same when their sums are. The database gives the names inside back in another order, so they are sorted first.
const sorted = x =>
  Array.isArray(x)
    ? x.map(sorted)
    : x && typeof x === 'object'
      ? Object.fromEntries(
          Object.keys(x)
            .sort()
            .map(k => [k, sorted(x[k])]),
        )
      : x;
export function sumOf(x) {
  const text = JSON.stringify(sorted(x));
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (Math.imul(h, 31) + text.charCodeAt(i)) | 0;
  return `${text.length}:${h}`;
}
// This page has just carried the save over. If it was the one agreed on, it still is: else what another device did since would be merged with it, and not simply taken in.
if (before && sumOf({...here(), save: JSON.parse(before)}) === me().sum) note({sum: sumOf(here())});

// Both were played on since they last agreed. Nothing that was earned may get lost: of two numbers or days the larger counts, and lists of things you have are put together.
// For the rest the cloud is right. So money spent on one device only can come back.
const isDay = x => /^\d{4}-\d\d-\d\d$/.test(x);
const plain = x => !!x && typeof x === 'object' && !Array.isArray(x);
const TOGETHER = ['.song', '.draft', '.riff'];
const isFirst = path => path.startsWith('.firsts.');
function join(a, b, path = '') {
  if (b === undefined || b === null) return a;
  if (a === undefined || a === null) return b;
  if (path === '.riff' && a.h.length > b.h.length) return a; // the one that has grown
  if (TOGETHER.includes(path)) return b; // its chords and its tune belong together
  if (path === '.bandName') return b || a; // one that was skipped is '', and never takes a name away
  if (isFirst(path)) return a.d < b.d ? a : b; // the first run of a tune is the earlier one, and its notes belong to it
  if (path === '.lag' || path === '.tapped') return a; // how late the piano of this device sounds
  if (plain(a) && plain(b))
    return Object.fromEntries(
      [...new Set([...Object.keys(b), ...Object.keys(a)])].map(k => [k, join(a[k], b[k], `${path}.${k}`)]),
    );
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (isDay(a) && isDay(b)) return a > b ? a : b;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (path === '.own' || path === '.unseen.ids' || path === '.lines.ids' || path.startsWith('.parts.'))
      return [...new Set([...b, ...a])];
    // [day, how much on it]
    if (path === '.chase.route' || path === '.chase.paid')
      return a[0] === b[0] ? [a[0], Math.max(a[1], b[1])] : a[0] > b[0] ? a : b;
    // the way up that waits for its way down: on the same day the one that is used up, so that it never counts twice
    if (path === '.chase.half') return a[0] === b[0] ? (a.length < b.length ? a : b) : a[0] > b[0] ? a : b;
    // the sitting of today: the later day, or the one that is further on
    if (path === '.day') return a[0] === b[0] ? (a[3] > b[3] ? a : b) : a[0] > b[0] ? a : b;
    if (path === '.rs' || path === '.ear') return a[0] > b[0] ? a : b; // the step and the run at it belong together
    if (path.startsWith('.chase.ghost.')) return a.at(-1) < b.at(-1) ? a : b; // the shorter time is the better one, and its notes belong to it
    if (path.startsWith('.hist.')) return [...new Map([...a, ...b])].sort(([x], [y]) => (x < y ? -1 : 1)).slice(-90);
  }
  return b;
}
export const merge = (mine, cloud) => ({
  save: join(mine.save, cloud.save),
  songs: [...(cloud.songs || []), ...mine.songs.filter(s => !(cloud.songs || []).some(c => c.id === s.id))],
});
// Two tabs of one browser. was: the save as this tab last knew it, mine: as it is in this tab, now: what another tab made of it. Here it is known who changed what,
// so what is gone stays gone, and money is counted right.
const same = (a, b) => JSON.stringify(sorted(a)) === JSON.stringify(sorted(b));
export function carry(was, mine, now, path = '') {
  if (same(mine, was)) return now;
  if (same(now, was)) return mine;
  if (path === '.coins') return Math.max(0, (now || 0) + (mine || 0) - (was || 0));
  if (!TOGETHER.includes(path) && !isFirst(path) && plain(mine) && plain(now))
    return Object.fromEntries(
      [...new Set([...Object.keys(now), ...Object.keys(mine)])].map(k => [
        k,
        carry(was?.[k], mine[k], now[k], `${path}.${k}`),
      ]),
    );
  return join(mine, now, path);
}
to.carry = carry;

// ---------- talking to Supabase ----------
// An error has the status of the answer, or none when there was no network.
async function ask(path, {method = 'POST', body, token, prefer} = {}) {
  const answer = await fetch(PROJECT + path, {
      method,
      cache: 'no-store',
      signal: AbortSignal.timeout?.(20000),
      headers: {
        apikey: KEY,
        'content-type': 'application/json',
        ...(token && {authorization: `Bearer ${token}`}),
        ...(prefer && {prefer}),
      },
      body: body && JSON.stringify(body),
    }),
    text = await answer.text();
  if (!answer.ok) throw Object.assign(new Error(text), {status: answer.status});
  return text ? JSON.parse(text) : null;
}

export async function sendCode(email) {
  await ask('/auth/v1/otp', {body: {email, create_user: true}});
  note({email, sent: Date.now()});
}
const wayIn = s => ({token: s.access_token, refresh: s.refresh_token, until: Date.now() + (s.expires_in - 60) * 1000});
export async function signIn(code) {
  const s = await ask('/auth/v1/verify', {body: {type: 'email', email: me().email, token: code}});
  // Nobody was signed in, so a rev here is left from a save whose answer came after the browser was wiped. With it, the empty save would go over the one in the cloud.
  const left = me().user ? {} : {rev: undefined, sum: undefined};
  note({...wayIn(s), user: s.user.id, sent: 0, ...left});
}
async function token() {
  const {token, until, refresh} = me();
  if (Date.now() < until) return token;
  try {
    const s = await ask('/auth/v1/token?grant_type=refresh_token', {body: {refresh_token: refresh}});
    note(wayIn(s));
    return s.access_token;
  } catch (e) {
    if ([400, 403].includes(e.status)) note({refresh: ''}); // the only way back is a new code
    throw e;
  }
}

// ---------- one save for all devices ----------
// The answer to 'ask'. rev 0 is none the cloud ever has, so the next sync puts the two together.
export const pick = fresh => note({pick: fresh ? 'new' : '', rev: 0});
export let waiting = false; // the cloud has something newer, and it could not be taken in yet

// may(): can the page be loaded anew now? Left out when signing out: then something newer is put together with what is here and sent, and nothing changes in the browser.
// True when the cloud has all there is.
async function once(may) {
  waiting = false;
  const t = await token(),
    mineOnly = `/rest/v1/progress?user_id=eq.${me().user}`,
    get = what => ask(`${mineOnly}&select=${what}`, {method: 'GET', token: t});
  for (let tries = 0; tries < 3; tries++) {
    const [seen] = await get('rev');
    if (!seen) {
      const data = here();
      try {
        await ask('/rest/v1/progress', {body: {user_id: me().user, data, rev: 1}, token: t, prefer: 'return=minimal'});
      } catch (e) {
        if (e.status === 409) continue; // another device was first
        throw e;
      }
      note({rev: 1, sum: sumOf(data), pick: ''});
      return true;
    }
    let {rev, sum, pick} = me(),
      data = here();
    if (pick === 'new') [rev, sum] = [seen.rev, ''];
    else if (seen.rev !== rev) {
      const [row] = await get('rev,data'),
        cloud = {rev: row.rev, data: today(row.data)},
        mine = here(),
        next = sumOf(mine) === me().sum ? cloud.data : merge(mine, cloud.data),
        agreed = {rev: cloud.rev, sum: sumOf(cloud.data)};
      if (rev === undefined && sumOf(mine) !== agreed.sum) {
        note({pick: 'ask'});
        return false;
      }
      if (may && sumOf(next) !== sumOf(mine)) {
        if (!may()) {
          waiting = true;
          return false;
        }
        put(next);
        note(agreed);
        location.reload();
        return new Promise(() => {}); // nothing more from this page
      }
      if (may) note(agreed);
      ({rev, sum} = agreed);
      data = next;
    }
    if (sumOf(data) === sum) return true;
    const saved = await ask(`${mineOnly}&rev=eq.${rev}&select=rev`, {
      method: 'PATCH',
      body: {data, rev: rev + 1},
      token: t,
      prefer: 'return=representation',
    });
    if (saved.length) {
      if (may) note({rev: rev + 1, sum: sumOf(data), pick: ''});
      return true;
    } // else another device saved in between: look again
  }
  return false;
}
// one at a time, over all tabs. Never throws: what could not be sent goes with the next one.
export async function sync(may) {
  const run = async () => {
    if (!on || !me().refresh || me().pick === 'ask') return false;
    try {
      return await once(may);
    } catch (e) {
      if (e.status !== 401) return false;
      note({until: 0}); // the clock of the device was wrong about it
      return once(may).catch(() => false);
    }
  };
  return navigator.locks ? navigator.locks.request(ME, run) : run();
}

// The next one at this browser begins anew. False when not everything is safe in the cloud yet.
export async function signOut() {
  if (!(await sync())) return false;
  await ask('/auth/v1/logout?scope=local', {token: me().token}).catch(() => {});
  closeStore();
  for (const key of [SAVED, SONGS, ME]) localStorage.removeItem(key);
  location.reload();
  return true;
}

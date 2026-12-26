// Runs in the page before the game. Replaces time, chance, sound and MIDI, and records what comes out. Knows nothing of the game's code.
function startRobot(cfg) {
  const N = {mc: MessageChannel, raf: requestAnimationFrame.bind(window), Date};
  const push = window.__checkpoint,
    FRAME = 20,
    r4 = x => (typeof x === 'number' ? +x.toFixed(4) : x);
  if (!sessionStorage.__robot) {
    sessionStorage.__robot = 1;
    if (cfg.store != null) localStorage.setItem(cfg.key, cfg.store);
  }

  // ---------- chance: a new sequence for every instant, so one extra call does not shift everything after it ----------
  let now = 0,
    rs = 1;
  const seed = () => {
    rs = (Math.round(now * 1000) * 2654435761 + cfg.seed) >>> 0;
  };
  seed();
  Math.random = () => {
    rs = (rs + 0x6d2b79f5) >>> 0;
    let t = Math.imul(rs ^ (rs >>> 15), 1 | rs);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  // ---------- time ----------
  const T0 = N.Date.UTC(2026, 0, 15, 12, 0, 0);
  let days = +(sessionStorage.__days || 0);
  const wall = () => T0 + days * 864e5 + now;
  window.Date = class extends N.Date {
    constructor(...a) {
      a.length ? super(...a) : super(wall());
    }
    static now() {
      return wall();
    }
  };
  performance.now = () => now;
  let seq = 0;
  const timers = new Map(),
    rafs = new Map();
  window.setTimeout = (f, ms = 0, ...a) => {
    timers.set(++seq, {t: now + Math.max(0, +ms || 0), f, a});
    return seq;
  };
  window.setInterval = (f, ms = 0, ...a) => {
    timers.set(++seq, {t: now + Math.max(1, +ms || 0), f, a, every: Math.max(1, +ms || 0)});
    return seq;
  };
  window.clearTimeout = window.clearInterval = i => {
    timers.delete(i);
  };
  window.requestAnimationFrame = f => {
    rafs.set(++seq, f);
    return seq;
  };
  window.cancelAnimationFrame = i => {
    rafs.delete(i);
  };
  const hop = () =>
    new Promise(z => {
      const c = new N.mc();
      c.port1.onmessage = () => {
        c.port1.close();
        z();
      };
      c.port2.postMessage(0);
    });
  const settle = async () => {
    await hop();
    await hop();
  };
  const safe = f => {
    try {
      f();
    } catch (e) {
      log('error ' + ((e && e.message) || e));
    }
  };
  async function advance(ms, each) {
    const end = now + ms;
    while (true) {
      const frame = (Math.floor(now / FRAME + 1e-9) + 1) * FRAME;
      let nt = null,
        id;
      for (const [k, x] of timers)
        if (!nt || x.t < nt.t) {
          nt = x;
          id = k;
        }
      const at = Math.min(end, frame, nt ? Math.max(now, nt.t) : Infinity);
      if (at !== now) {
        now = at;
        seed();
      }
      if (nt && nt.t <= now) {
        if (nt.every) nt.t += nt.every;
        else timers.delete(id);
        safe(() => nt.f(...nt.a));
        await hop();
        continue;
      }
      if (at === frame) {
        const fs = [...rafs.values()];
        rafs.clear();
        for (const f of fs) safe(() => f(now));
        if (fs.length) await hop();
        if (each && each()) return true;
      }
      if (at === end) break;
    }
    return false;
  }
  // ---------- the log of everything that is not DOM ----------
  let lines = [];
  const log = t => lines.push(`${r4(now)} ${t}`);
  addEventListener('error', e => {
    if (e.message) log('error ' + e.message);
  });
  addEventListener('unhandledrejection', e => log('rejection ' + ((e.reason && e.reason.message) || e.reason)));
  const cw = console.error;
  console.error = (...a) => {
    log('console ' + a.join(' '));
    cw(...a);
  };

  // ---------- sound: each started source is written down with its own chain of nodes, up to the shared bus ----------
  let started = [],
    buses = [],
    ctxs = [],
    denyResume = 0;
  class Param {
    constructor(v, node, name) {
      this.name = name;
      this.v = v;
      this.ev = [];
      this.node = node;
    }
    get value() {
      return this.v;
    }
    set value(v) {
      this.v = v;
      this.add('=', v);
    }
    add(...a) {
      this.ev.push(a);
      if (this.node.said) log(`late ${this.node.kind} ${this.name} ${a.map(r4).join(' ')}`);
      else if (buses.includes(this.node)) this.node.ctx._late(this, a);
      return this;
    }
    setValueAtTime(v, t) {
      return this.add('set', v, t);
    }
    linearRampToValueAtTime(v, t) {
      return this.add('lin', v, t);
    }
    exponentialRampToValueAtTime(v, t) {
      return this.add('exp', v, t);
    }
    setTargetAtTime(v, t, c) {
      return this.add('to', v, t, c);
    }
    cancelScheduledValues(t) {
      return this.add('cancel', t);
    }
    toString() {
      return this.ev.length ? this.ev.map(e => e.map(r4).join(' ')).join(', ') : String(r4(this.v));
    }
  }
  class Node_ {
    constructor(ctx, kind, ps = {}) {
      this.ctx = this.context = ctx;
      this.kind = kind;
      this.to = [];
      this.ps = Object.keys(ps);
      for (const k in ps) this[k] = new Param(ps[k], this, k);
    }
    connect(n) {
      this.to.push(n);
      return n;
    }
    disconnect() {
      this.to = [];
      if (this.said) log('disconnect ' + this.kind);
    }
    text() {
      return `${this.kind}${this.type ? ' ' + this.type : ''}{${this.ps.map(k => k + ' ' + this[k]).join('; ')}}`;
    }
  }
  class Source extends Node_ {
    start(t = 0) {
      this.at = now;
      this.t0 = t;
      started.push(this);
    }
    stop(t = 0) {
      this.t1 = t;
      if (this.said) log(`late stop ${r4(t)}`);
    }
  }
  class Dest extends Node_ {}
  class Buf {
    constructor(ch, n, sr) {
      Object.assign(this, {numberOfChannels: ch, length: n, sampleRate: sr, duration: n / sr});
      this.d = Array.from({length: ch}, () => new Float32Array(n));
    }
    getChannelData(i) {
      return this.d[i];
    }
    copyToChannel(a, i) {
      this.d[i].set(a);
    }
    // the pitch is measured from the samples: the lag at which the sound repeats itself
    text() {
      if (!this.tx) {
        const d = this.d[0],
          W = 600;
        let best = 0,
          lag = 0,
          e = 0;
        for (let i = 0; i < W; i++) e += d[i] ** 2;
        for (let L = 20; L < 900 && L + W < d.length; L++) {
          let c = 0,
            f = 0;
          for (let i = 0; i < W; i++) {
            c += d[i] * d[i + L];
            f += d[i + L] ** 2;
          }
          c /= Math.sqrt(e * f) || 1;
          if (c > best) {
            best = c;
            lag = L;
          }
        }
        this.period = best > 0.7 ? lag : 0;
        this.tx = `buffer ${this.length}@${this.sampleRate} ${best > 0.7 ? 'repeats every ' + lag : 'noise'}`;
      }
      return this.tx;
    }
  }
  class Ctx extends EventTarget {
    constructor(o) {
      super();
      this.sampleRate = 44100;
      this.state = 'suspended';
      this.base = 0;
      this.since = now;
      this.outputLatency = 0.03;
      this.baseLatency = 0.01;
      this.destination = new Dest(this, 'out');
      ctxs.push(this);
      log('sound engine made ' + JSON.stringify(o || {}));
    }
    get currentTime() {
      return this.base + (this.state === 'running' ? (now - this.since) / 1000 : 0);
    }
    _set(s) {
      if (this.state === s) return;
      this.base = this.currentTime;
      this.since = now;
      this.state = s;
      const e = new Event('statechange');
      this.onstatechange?.(e);
      this.dispatchEvent(e);
    }
    async resume() {
      log('sound resume');
      if (this.state === 'closed') throw new Error('closed');
      if (denyResume > 0) {
        denyResume--;
        return new Promise(() => {});
      }
      await 0;
      this._set('running');
    }
    async suspend() {
      log('sound suspend');
      await 0;
      this._set('suspended');
    }
    async close() {
      log('sound close');
      await 0;
      this._set('closed');
    }
    _late(p, a) {
      log(`bus ${p.node.kind} ${p.name} ${a.map(r4).join(' ')}`);
    }
    createOscillator() {
      const n = new Source(this, 'osc', {frequency: 440, detune: 0});
      n.type = 'sine';
      return n;
    }
    createBufferSource() {
      return new Source(this, 'buf', {playbackRate: 1, detune: 0});
    }
    createGain() {
      return new Node_(this, 'gain', {gain: 1});
    }
    createBiquadFilter() {
      const n = new Node_(this, 'filter', {frequency: 350, Q: 1, gain: 0, detune: 0});
      n.type = 'lowpass';
      return n;
    }
    createDynamicsCompressor() {
      const n = new Node_(this, 'compressor', {threshold: -24, knee: 30, ratio: 12, attack: 0.003, release: 0.25});
      buses.push(n);
      return n;
    }
    createMediaStreamSource() {
      return new Node_(this, 'mic');
    }
    createAnalyser() {
      const n = new Node_(this, 'analyser');
      n.fftSize = 2048;
      const c = this;
      n.getFloatTimeDomainData = a => micFill(a, c);
      return n;
    }
    createBuffer(c, n, sr) {
      return new Buf(c, Math.floor(n), sr);
    }
  }
  window.AudioContext = window.webkitAudioContext = Ctx;
  function sound() {
    const out = [];
    // everything behind a compressor is the shared bus: described when first used and when a value on it changes
    for (let i = 0; i < buses.length; i++) {
      const b = buses[i];
      for (const n of b.to) if (!(n instanceof Dest) && !buses.includes(n)) buses.push(n);
      if (!b.told) {
        b.told = true;
        out.push('0 bus ' + b.text() + ' > ' + b.to.map(n => n.kind).join(' + '));
      }
    }
    const chain = n =>
      buses.includes(n)
        ? 'bus'
        : n instanceof Dest
          ? 'out'
          : ((n.said = true), n.text() + ' > ' + (n.to.map(chain).join(' + ') || 'nothing'));
    const v = started
      .map(s => {
        const tx = `${s.kind === 'buf' && s.buffer ? s.buffer.text() + ' ' : ''}${chain(s)}`;
        return [s.t0, `play ${r4(s.t0)} to ${r4(s.t1)} asked at ${r4(s.at)}: ${tx}`];
      })
      .sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0))
      .map(x => x[1]);
    started = [];
    return [...out, ...v];
  }
  // The same sounds in short, for the snapshots: [start, instrument, loudness, note]. An instrument is known by its wave and its filter.
  const named = f => {
    const m = Math.round(69 + 12 * Math.log2(f / 440));
    return 'C C# D D# E F F# G G# A A# B'.split(' ')[m % 12] + (Math.floor(m / 12) - 1);
  };
  function heard() {
    const v = started
      .map(s => {
        const line = [];
        for (let n = s; n && !buses.includes(n); n = n.to[0]) line.push(n);
        const flt = line.find(n => n.kind === 'filter'),
          gn = line.find(n => n.kind === 'gain'),
          fq = s.frequency?.ev.map(e => e[1]) || [];
        if (s.buffer) s.buffer.text();
        const pitch = s.buffer?.period ? 44100 / s.buffer.period : fq[0] || 0;
        const key = [
            s.buffer ? (pitch ? 'string' : 'noise') : s.type,
            flt && flt.type !== 'lowpass' ? flt.type : '',
            flt ? flt.frequency.v : '',
            fq.length > 1 ? 'falling' : '',
          ]
            .filter(Boolean)
            .join(' '),
          name = cfg.instruments[key] || key;
        for (const n of line) n.said = true;
        return [
          +s.t0.toFixed(2),
          name,
          gn ? +Math.max(...gn.gain.ev.map(e => e[1])).toFixed(2) : 1,
          pitch && !cfg.unpitched.includes(name) ? named(pitch) : '',
        ];
      })
      .sort((a, b) => a[0] - b[0] || (a.join() < b.join() ? -1 : 1));
    started = [];
    return v;
  }
  // ---------- microphone: what the test "plays" is written into the analyser as plain tones ----------
  let voices = [];
  function micFill(a, ctx) {
    a.fill(0);
    const sr = ctx.sampleRate,
      n = a.length,
      t = now / 1000;
    for (const v of voices) {
      if (v.t + 3 < t) continue;
      // a tone that dies away: each sample is the one before it, turned a little further and a little softer (x, y), which is quicker than a sine each
      const w = (2 * Math.PI * v.f) / sr,
        first = Math.max(0, n - Math.round((t - v.t) * sr)),
        u = t - v.t - (n - 1 - first) / sr,
        fade = Math.exp(-2 / sr),
        c = Math.cos(w) * fade,
        s = Math.sin(w) * fade;
      let x = 0.2 * Math.exp(-u * 2) * Math.cos(w * u * sr),
        y = 0.2 * Math.exp(-u * 2) * Math.sin(w * u * sr);
      for (let i = first; i < n; i++) {
        a[i] += y;
        [x, y] = [x * c - y * s, x * s + y * c];
      }
    }
  }
  const track = {
      readyState: 'live',
      stop() {
        this.readyState = 'ended';
        log('mic closed');
      },
    },
    streamOf = () => ({getTracks: () => [track], getAudioTracks: () => [track]});
  const define = (o, k, v) => Object.defineProperty(o, k, {value: v, configurable: true, writable: true});
  define(navigator, 'mediaDevices', {
    getUserMedia: async () => {
      log('mic asked');
      if (!cfg.mic) throw new DOMException('no', 'NotAllowedError');
      await slowly();
      track.readyState = 'live';
      return streamOf();
    },
  });
  const slowly = () => cfg.slow && new Promise(z => setTimeout(z, cfg.slow));
  if (cfg.iphone)
    define(navigator, 'audioSession', {
      set type(x) {
        log('audio session ' + x);
      },
    });
  // ---------- MIDI and Bluetooth ----------
  const input = Object.assign(new EventTarget(), {
    id: '1',
    name: 'Test Piano',
    manufacturer: '',
    type: 'input',
    state: 'connected',
    onmidimessage: null,
  });
  const idle = Object.assign(new EventTarget(), {
    id: '0',
    name: 'Network Session 1',
    type: 'input',
    state: 'connected',
    onmidimessage: null,
  });
  const access = Object.assign(new EventTarget(), {
    inputs: new Map([
      ['0', idle],
      ['1', input],
    ]),
    outputs: new Map(),
    onstatechange: null,
  });
  if (!cfg.midi) access.inputs.delete('1');
  define(
    navigator,
    'requestMIDIAccess',
    cfg.noMidiApi
      ? undefined
      : async () => {
          log('midi asked');
          await slowly();
          return access;
        },
  );
  let bleSend = null,
    bleDrop = null;
  define(
    navigator,
    'bluetooth',
    !cfg.ble
      ? undefined
      : {
          requestDevice: async () => {
            log('bluetooth asked');
            const fails = (cfg.bleFails || []).shift();
            if (fails === 'NotFoundError') throw new DOMException('no', fails);
            const dev = Object.assign(new EventTarget(), {name: 'Test BLE'}),
              io = new EventTarget();
            io.startNotifications = async () => io;
            const srv = {getCharacteristic: async () => io},
              gatt = {
                connected: true,
                connect: async () => {
                  if (fails) throw new DOMException('no', fails);
                  return gatt;
                },
                getPrimaryService: async () => srv,
              };
            dev.gatt = gatt;
            bleSend = b => {
              io.value = new DataView(new Uint8Array(b).buffer);
              io.dispatchEvent(new Event('characteristicvaluechanged'));
            };
            bleDrop = () => {
              gatt.connected = false;
              dev.dispatchEvent(new Event('gattserverdisconnected'));
            };
            return dev;
          },
        },
  );
  function send(bytes) {
    if (cfg.ble) return bleSend && bleSend([0x80, 0x80, ...bytes]);
    if (cfg.mic) {
      if (bytes[0] === 0x90)
        voices.push({t: now / 1000, f: 440 * 2 ** ((bytes[1] - 69) / 12) * (bytes[1] < 55 ? 2 : 1)});
      return;
    }
    const e = new Event('midimessage');
    define(e, 'data', new Uint8Array(bytes));
    define(e, 'timeStamp', now - 6); // 6 ms on the way
    safe(() => input.onmidimessage?.(e));
    safe(() => input.dispatchEvent(e));
  }
  const down = (m, v = 80) => send([0x90, m, v]),
    lift = m => send([0x80, m, 0]);
  async function plug(on) {
    input.state = on ? 'connected' : 'disconnected';
    if (on) access.inputs.set('1', input);
    else access.inputs.delete('1');
    const e = new Event('statechange');
    define(e, 'port', input);
    access.onstatechange?.(e);
    access.dispatchEvent(e);
    await settle();
  }
  // ---------- the phone ----------
  define(
    navigator,
    'wakeLock',
    cfg.noWake
      ? undefined
      : {
          request: async () => {
            log('screen kept awake');
            return {release: async () => log('screen may sleep')};
          },
        },
  );
  let hidden = false;
  Object.defineProperty(document, 'hidden', {get: () => hidden});
  Object.defineProperty(document, 'visibilityState', {get: () => (hidden ? 'hidden' : 'visible')});
  // CSS motion runs on real time, so it is off here; the rules themselves are recorded by css()
  const still = new CSSStyleSheet();
  still.replaceSync(
    '*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}',
  );
  const calmDown = () => {
    document.adoptedStyleSheets = [still];
  };
  calmDown();
  document.addEventListener('DOMContentLoaded', calmDown);

  const anim = Element.prototype.animate;
  Element.prototype.animate = function (k, o) {
    // a scene is many small moves: the snapshots have its sounds and where it leads, npm run compare has the moves too
    if (cfg.full || !this.closest('#scene'))
      log('animate ' + (this.id || this.getAttribute('class')) + ' ' + num(JSON.stringify([k, o])));
    return anim.call(this, k, o);
  };

  // ---------- what can be seen ----------
  const SKIP = new Set(['SCRIPT', 'STYLE', 'LINK', 'TEMPLATE', 'NOSCRIPT']),
    num = s =>
      s
        .replace(/-?\d*\.\d+(e-?\d+)?/g, x => {
          const v = +(+x).toFixed(2);
          return String(v === 0 ? 0 : v);
        })
        .replace(/\s+/g, ' ')
        .trim();
  function dom() {
    const out = [];
    const walk = (n, d) => {
      if (n.nodeType === 3) {
        const t = n.data.replace(/\s+/g, ' ').trim(); // words are kept as they are, only drawing numbers are rounded
        if (t) out.push(' '.repeat(d) + JSON.stringify(t));
        return;
      }
      if (n.nodeType !== 1 || SKIP.has(n.tagName)) return;
      const at = [...n.attributes]
        .map(a => {
          let v = num(a.value);
          if (a.name === 'class') v = v.split(' ').sort().join(' ');
          if (a.name === 'style')
            v = v
              .split(';')
              .map(x => x.trim())
              .filter(Boolean)
              .sort()
              .join('; ');
          return [a.name, v];
        })
        .filter(([k, v]) => !((k === 'class' || k === 'style') && !v))
        .sort((a, b) => (a[0] < b[0] ? -1 : 1))
        .map(([k, v]) => `${k}="${v}"`);
      if ('value' in n && n.tagName !== 'BUTTON' && n.tagName !== 'LI' && n.type !== 'file')
        at.push(`(value ${JSON.stringify(n.value)})`);
      if (n === document.activeElement && n !== document.body && /INPUT|TEXTAREA/.test(n.tagName)) at.push('(focus)');
      if (n.scrollLeft || n.scrollTop) at.push(`(scrolled ${Math.round(n.scrollLeft)} ${Math.round(n.scrollTop)})`);
      out.push(' '.repeat(d) + `<${n.tagName.toLowerCase()}${at.length ? ' ' + at.join(' ') : ''}>`);
      for (const c of n.childNodes) walk(c, d + 1);
    };
    walk(document.body, 0);
    return out;
  }
  const shown = () =>
    [...document.body.querySelectorAll('[id]')].map(e => {
      const s = getComputedStyle(e),
        b = e.getBoundingClientRect();
      return `#${e.id} ${s.display} ${s.visibility} at ${Math.round(b.x)} ${Math.round(b.y)} size ${Math.round(b.width)} ${Math.round(b.height)}`;
    });
  const sorted = x =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(
          Object.keys(x)
            .sort()
            .map(k => [k, sorted(x[k])]),
        )
      : Array.isArray(x)
        ? x.map(sorted)
        : x;
  const short = x => JSON.stringify(x, (k, v) => (typeof v === 'number' ? +v.toFixed(3) : v));
  const stored = () =>
    Object.keys(localStorage)
      .sort()
      .flatMap(k => {
        const v = localStorage[k];
        try {
          const o = JSON.parse(v);
          if (o && typeof o === 'object')
            return Object.entries(sorted(o)).flatMap(([a, b]) =>
              b && typeof b === 'object' && !Array.isArray(b) && Object.keys(b).length
                ? Object.entries(b).map(([c, d]) => `${a}.${c} = ${short(d)}`)
                : [`${a} = ${short(b)}`],
            );
        } catch (e) {}
        return [`${k === cfg.key ? '' : k + ' '}(unreadable) ${v}`];
      });
  // The same page in short, for the snapshots: which screen is up, how the run stands, the words in each part of the page, the notes on the music.
  // Nothing here is measured, so fonts and the browser's version do not matter.
  const up = e => e && e.checkVisibility({visibilityProperty: true}),
    tidy = t => t.replace(/\s+/g, ' ').trim();
  function words(el) {
    const out = [],
      walk = n => {
        if (n.nodeType === 3) {
          const t = tidy(n.data);
          if (t) out.push(t);
          return;
        }
        if (n.nodeType !== 1 || SKIP.has(n.tagName) || !up(n)) return;
        const label = n.getAttribute('aria-label'),
          role = n.getAttribute('role'),
          state = (n.disabled ? ' off' : '') + (n.getAttribute('aria-pressed') === 'true' ? ' chosen' : '');
        if (n.tagName === 'SELECT') return out.push(`<${tidy(n.selectedOptions[0]?.text || '')}>`);
        if (n.tagName === 'INPUT') return out.push(`<${n.value}>`);
        if (label && (n.tagName === 'BUTTON' || role === 'img')) return out.push(`[${label}${state}]`);
        if (n.tagName === 'BUTTON') return out.push(`[${tidy(n.textContent)}${state}]`);
        for (const c of n.childNodes) walk(c);
      };
    walk(el);
    return out.join(' · ');
  }
  const before = stored();
  let sheetKey = '',
    sheet = '';
  function music() {
    const key = [...document.querySelectorAll(P.head)]
      .map(e => e.getAttribute('cx') + ' ' + e.getAttribute('cy'))
      .join();
    if (key === sheetKey) return sheet;
    sheetKey = key;
    const is = [...new Set([...document.querySelectorAll(P.event)].map(e => +e.dataset[P.index]))].sort(
      (a, b) => a - b,
    );
    return (sheet = is
      .map(
        i =>
          read(i)
            .map(m => named(440 * 2 ** ((m - 69) / 12)))
            .join('+') || '-',
      )
      .join(' '));
  }
  function look() {
    const S = cfg.see,
      q = s => document.querySelector(s),
      r = {},
      over = S.over.find(k => up(q(S.parts[k]))),
      count = c => new Set([...document.querySelectorAll(`${P.event}.${c}`)].map(e => e.dataset[P.index])).size;
    const flags = Object.entries(S.flags)
        .filter(([, s]) => up(q(s)))
        .map(x => x[0]),
      run = has(P.running);
    r.screen = [over || S.at[document.body.dataset.at] || 'music', ...flags, `band ${q(S.stage).dataset.n}`].join(', ');
    if (run) {
      const kinds = S.notes
        .map(c => [count(c), c])
        .filter(x => x[0])
        .map(x => x.join(' '));
      r.run = [`note ${is() + 1 || '-'}`, ...kinds].join(', ');
      const laps = q(S.laps);
      if (up(laps)) r.run += ', laps ' + [...laps.children].map(i => i.className || 'missed').join(' ');
      const crowd = q(S.crowd);
      if (up(crowd)) r.run += `, crowd ${crowd.querySelectorAll(S.there).length}/${crowd.children.length}`;
    }
    r.music = music();
    r.said = tidy([...q(S.said).children].map(e => e.textContent).join(' / ')).replace(/^\/ ?| ?\/$/g, '');
    for (const [k, s] of Object.entries(S.parts))
      if (up(q(s)) && (!over || over === k || k === 'note')) r[k] = words(q(s));
    return r;
  }
  async function cp(name, only) {
    const c = {name, time: r4(now)};
    if (cfg.full)
      Object.assign(c, {
        store: stored(),
        dom: only
          ? only.flatMap(s => [...document.querySelectorAll(s)].map(e => e.outerHTML.replace(/<[^>]*>/g, num)))
          : dom(),
        shown: only ? [] : shown(),
        audio: sound(),
      });
    else Object.assign(c, {before, store: stored(), look: look(), audio: heard()});
    c.log = lines;
    lines = [];
    await push(c);
  }
  function css() {
    const out = [];
    for (const s of document.styleSheets) {
      let r;
      try {
        r = s.cssRules;
      } catch (e) {
        continue;
      }
      for (const x of r)
        out.push(
          num(x.cssText)
            .replace(/,\s+/g, ',')
            .replace(/ ?\* ?/g, '*'),
        );
    }
    return out;
  }

  // ---------- hands ----------
  const $1 = s => document.querySelector(s);
  async function tap(sel, {n = 0, force, hold} = {}) {
    const el = document.querySelectorAll(sel)[n];
    if (!el) throw new Error('no such thing on the page: ' + sel);
    const pt = (el.tagName === 'g' && el.querySelector('text')) || el;
    let b = pt.getBoundingClientRect(),
      x = b.x + b.width / 2,
      y = b.y + b.height / 2;
    if (!b.width || getComputedStyle(el).visibility === 'hidden') throw new Error('not visible: ' + sel);
    if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) {
      pt.scrollIntoView({block: 'nearest', inline: 'nearest'});
      b = pt.getBoundingClientRect();
      x = b.x + b.width / 2;
      y = b.y + b.height / 2;
    }
    let at = document.elementFromPoint(x, y);
    if (!force && !(at && el.contains(at)) && pt.closest('.row')) {
      // behind the hall sign: a player moves the road
      pt.scrollIntoView({block: 'nearest', inline: 'center'});
      b = pt.getBoundingClientRect();
      x = b.x + b.width / 2;
      y = b.y + b.height / 2;
      at = document.elementFromPoint(x, y);
    }
    if (!force && !(at && el.contains(at)))
      throw new Error(
        `covered: ${sel} by ${at ? at.tagName + '#' + at.id + '.' + (at.className.baseVal ?? at.className) : 'nothing'}`,
      );
    if (el.disabled) throw new Error('disabled: ' + sel);
    const o = {bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, button: 0};
    const to = force ? el : at;
    to.dispatchEvent(new PointerEvent('pointerdown', o));
    if (hold) await advance(hold);
    to.dispatchEvent(new PointerEvent('pointerup', o));
    to.dispatchEvent(new MouseEvent('click', o));
    await settle();
  }
  async function set(sel, v, ev = 'change') {
    const e = $1(sel);
    if (!e) throw new Error('no such field: ' + sel);
    e.value = v;
    if (e.value !== v && e.tagName === 'SELECT') throw new Error('no such choice: ' + v);
    e.dispatchEvent(new Event('input', {bubbles: true}));
    e.dispatchEvent(new Event(ev, {bubbles: true}));
    await settle();
  }

  // ---------- reading the notes from the page, as a player does: height on the staff, clef, key signature, sharps and flats, name ----------
  const P = cfg.page,
    LET = 'CDEFGAB',
    SEMI = [0, 2, 4, 5, 7, 9, 11],
    ALTER = {s: 1, b: -1, n: 0, x: 2};
  const nameSign = t => (t.match(/♯/g) || []).length + (t.match(/x/g) || []).length * 2 - (t.match(/♭/g) || []).length;
  // the signs of one line of music: what they are, where they stand, and on which staff
  const signsOf = root =>
    [...root.querySelectorAll(P.sign)].map(e => {
      const [x, y, h] = e
        .getAttribute('transform')
        .match(/-?[\d.]+/g)
        .map(Number);
      return {g: e.dataset.g, x, y, h, low: e.matches(P.low), own: e.parentNode === root};
    });
  function read(i) {
    const parts = [...document.querySelectorAll(`${P.event}[data-${P.index}="${i}"]`)],
      ev = parts.find(e => e.querySelector(P.head));
    if (!ev) throw new Error('no note heads for event ' + i);
    const sys = ev.closest(P.line),
      signs = signsOf(sys),
      clefs = signs.filter(s => s.g === 'treble' || s.g === 'bass'),
      {h, x: left, y: top} = clefs[0], // the upper staff begins with a treble clef
      lower = clefs.filter(c => c.y > top + 6 * h).sort((a, b) => a.x - b.x),
      key = signs.filter(s => s.own && 'snb'.includes(s.g)).sort((a, b) => a.x - b.x);
    // the key signature before x: the last row of signs that stand close together. Naturals only take the old one away.
    const keyed = (l, x) => {
      const row = key
          .filter(s => s.x < x)
          .reduce((r, s) => (r.length && s.x - r.at(-1).x < 4 * h ? [...r, s] : [s]), []),
        n = row.filter(s => s.g !== 'n').length / (lower.length ? 2 : 1),
        j = 'FCGDAEB'.indexOf(l);
      return row.at(-1)?.g === 's' && j < n ? 1 : row.at(-1)?.g === 'b' && 6 - j < n ? -1 : 0;
    };
    const barAt = [...sys.querySelectorAll(P.bar)].map(b => +b.getAttribute('x')); // where each bar begins
    const heads = [...ev.querySelectorAll(P.head)]
      .filter(e => !e.closest(P.faint))
      .map(e => {
        const x = +e.getAttribute('cx'),
          y = +e.getAttribute('cy'),
          low = e.matches(P.low),
          clef = low ? lower.filter(c => c.x < x || c.x === left).at(-1) : clefs[0],
          st = Math.round((clef.g === 'treble' ? 32 : 24) + (clef.y - y) / h), // the treble clef sits on G4, the bass clef on F3
          bar = Math.max(...barAt.filter(b => b < x)),
          said = signs
            .filter(s => s.g in ALTER && !s.own && s.low === low && s.x > bar && s.x < x && Math.abs(s.y - y) < h / 2)
            .sort((a, b) => a.x - b.x)
            .at(-1);
        return {st, y, a: said ? ALTER[said.g] : keyed(LET[st % 7], x)};
      })
      .sort((a, b) => a.st - b.st);
    if (!heads.length) return [];
    const name = ev.querySelector(P.name)?.textContent;
    if (name && !heads.some(x => name[0] === LET[x.st % 7] && nameSign(name.slice(1)) === x.a))
      throw new Error(`event ${i}: named ${name} but drawn as ${heads.map(x => LET[x.st % 7] + x.a).join(' ')}`);
    return heads.map(x => SEMI[x.st % 7] + 12 * (Math.floor(x.st / 7) + 1) + x.a);
  }
  const has = s => !!$1(s),
    is = () => {
      const e = $1(P.now);
      return e ? +e.dataset[P.index] : -1;
    },
    isDone = () => {
      const e = $1(P.now);
      return e && P.done.some(c => e.classList.contains(c));
    };
  /* Play what the page shows until the run ends, or max notes.
   beat: ms a beat when you lead. ledBeat: ms a beat for holding notes when the band leads. dur: beats per printed event.
   slips: {n: kind} for the nth note of this call: wrong, wrong3, octave, octave3, stall, skip, miss, jump (play the note after it instead), short, or late:ms, early:ms, hold:ms.
   every: a checkpoint each so many notes. */
  async function play({
    tag,
    beat = 600,
    ledBeat = beat,
    dur = [1],
    slips = {},
    max = 1e9,
    every = 8,
    shift = 0,
    vel = 80,
    until,
  }) {
    let n = 0,
      last = -1,
      at = 0,
      dueAt = now + 700,
      guard = 0,
      gone = 0;
    const lenOf = i => dur[i % dur.length],
      names = [];
    if (!has(P.running)) throw new Error('the run did not start');
    await advance(FRAME); // the page shows a count-in from its first frame on
    while (has(P.running) && n < max) {
      if (until && has(until)) break;
      if (has(P.listening)) {
        await advance(FRAME);
        continue;
      }
      if (has(P.solo)) {
        let q = 0;
        await cp(tag + ' solo');
        while (has(P.solo) && q < 60) {
          const m = [62, 64, 67, 61, 69][q++ % 5];
          down(m, vel);
          await advance(beat * 0.5, () => !has(P.solo));
          lift(m);
        }
        await cp(tag + ' after solo');
        dueAt = now + beat * 0.5;
        last = -1;
        continue;
      }
      const led = has(P.led),
        [kind, ms] = (slips[n] || '').split(':');
      let i = is();
      if (led && kind === 'early' && last >= 0 && !has(P.counting)) {
        await advance(Math.max(0, at + lenOf(last) * ledBeat - ms - now));
        i = last + 1;
      } else if (led) {
        if (i < 0 || isDone() || has(P.counting) || i === last) {
          if (has(P.counting)) last = -1;
          await advance(FRAME);
          if (++guard > 3000) throw new Error('nothing to play for a minute');
          continue;
        }
      } else {
        if (i < 0) {
          if (gone++) {
            if (n) break;
            throw new Error('no note to play');
          }
          await advance(FRAME);
          continue;
        }
        gone = 0;
        if (now < dueAt) await advance(dueAt - now);
        if (!has(P.running)) break;
        i = is();
        if (i < 0) continue;
      }
      if (kind === 'jump') i++;
      guard = 0;
      const want = read(i).map(m => m + shift),
        top = want[want.length - 1],
        b = led ? ledBeat : beat;
      last = i;
      at = kind === 'early' ? now + +ms : now;
      names.push(want.map(m => named(440 * 2 ** ((m - 69) / 12))).join('+'));
      const bad = async m => {
        down(m, vel);
        await advance(60);
        lift(m);
        await cp(`${tag} ${n} ${kind}`);
        await advance(led ? 0 : 240);
      };
      if (kind === 'wrong') await bad(top + 1);
      if (kind === 'wrong3') for (let q = 0; q < 3; q++) await bad(top + 1);
      if (kind === 'octave') await bad(top + 12);
      if (kind === 'octave3') for (let q = 0; q < 3; q++) await bad(top - 12);
      if (kind === 'late') await advance(+ms || b * 0.3);
      if (kind === 'stall') {
        await advance(14000);
        await cp(`${tag} ${n} stall`);
      }
      if (kind === 'skip') {
        await tap(cfg.sel.music, {force: true});
        await cp(`${tag} ${n} paused`);
        await tap(cfg.sel.skip);
        await cp(`${tag} ${n} skipped`);
        dueAt = now + b * lenOf(i);
        n++;
        continue;
      }
      if (kind === 'miss') {
        n++;
        await advance(FRAME);
        continue;
      }
      for (const m of want) {
        down(m, vel);
        if (want.length > 1) await advance(10);
      }
      const hold = kind === 'short' ? 80 : kind === 'hold' ? +ms : lenOf(i) * b * 0.9;
      for (const m of want) window.setTimeout(() => lift(m), hold);
      dueAt = now + lenOf(i) * b;
      n++;
      await settle();
      if (kind === 'short') await advance(200);
      if (n % every === 0 || kind) await cp(`${tag} ${n}`);
    }
    log(`played ${names.join(' ')}`);
    return {n, running: has(P.running)};
  }
  window.robot = {
    cfg,
    settle,
    advance,
    cp,
    css,
    tap,
    set,
    play,
    read,
    at: is,
    plug,
    has,
    log,
    press: async (m, v = 80, ms = 100) => {
      down(m, v);
      await advance(ms);
      lift(m);
      await settle();
    },
    raw: async b => {
      send(b);
      await settle();
    },
    bleDrop: async () => {
      bleDrop();
      await settle();
    },
    micDrop: async () => {
      track.readyState = 'ended';
      track.onended?.();
      await settle();
    },
    sleepSound: async deny => {
      denyResume = deny || 0;
      ctxs[ctxs.length - 1]._set('suspended');
      await settle();
    },
    deny: k => {
      denyResume = k;
    },
    hide: async h => {
      hidden = h;
      document.dispatchEvent(new Event('visibilitychange'));
      await settle();
    },
    enter: async s => {
      $1(s).dispatchEvent(new KeyboardEvent('keydown', {key: 'Enter', bubbles: true}));
      await settle();
    },
    rightClick: async s => {
      $1(s).dispatchEvent(new MouseEvent('contextmenu', {bubbles: true, cancelable: true, button: 2}));
      await settle();
    },
    tomorrow: () => {
      days++;
      sessionStorage.__days = days;
    },
    repaint: async () => {
      const b = document.body;
      b.style.visibility = 'hidden';
      await robot.frames();
      b.style.visibility = '';
      if (!b.getAttribute('style')) b.removeAttribute('style');
      await robot.frames();
    },
    frames: () => new Promise(z => N.raf(() => N.raf(z))),
  };
}

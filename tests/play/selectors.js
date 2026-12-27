// Everything the test knows about the page. When the game's markup changes on purpose, change it here.
export const KEY = 'band-game-3';
export const SEL = {
  play: '#play',
  again: '#again',
  homeBtn: '#hm',
  gear: '#gear',
  menuPiano: '#pia',
  byKeys: '#bykeys',
  byMic: '#bymic',
  menuStats: '#stats',
  menuNames: '#hint',
  menuOwn: '#own',
  findLevel: '#card [data-find]',
  obPiano: '#ob [data-ob=piano]',
  obSkip: '#ob [data-ob=skip]',
  obDream: '#ob [data-ob=aud]',
  orchestra: '#ob [data-ob=on]', // it plays, and a tap goes on
  scene: '#scene',
  sceneNext: '#scene .next',
  career: '#card [data-door=career]', // the three signs of the first screen
  way: '#way', // what plays between it and the page behind it
  daily: '#card [data-door=rehearsal]',
  bookings: '#card [data-door=bookings]',
  warm: '#warm .tell',
  warmGo: '#warm .tell .go',
  warmSkip: '#warm .skip',
  warmBack: '#warm [data-w=back]',
  warmup: '#card [data-warmup]',
  told: '#teach[data-step=told]:not([hidden])', // how a part went
  taught: '#teach .words',
  taughtMore: '#teach [data-t=more]',
  note: '#note',
  noteGo: '#note .main',
  music: '#lane',
  pauseBtn: '#pz',
  resume: '#pgo',
  restart: '#pre',
  settings: '#pse', // of the pause: what stands from here to slips and hear is behind it
  skip: '#psk',
  hear: '#phe',
  leave: '#pst',
  bandLeads: '#pl1',
  youLead: '#pl0',
  slower: '#pb0',
  faster: '#pb1',
  left: '#phl',
  both: '#phb',
  right: '#phr',
  everyNumber: '#pf1',
  whole: '#pw',
  slips: '#psl',
  hand: '#pfi',
  handShown: '#fingers',
  copyEar: '#copy [data-c=ear]',
  copyNext: '#copy [data-c=next]',
  copyHome: '#copy [data-c=home]',
  card: '#card',
  stop: id => `#card [data-stop="${id}"]`, // at0 for the first place, gig0 for its gig, song4 for your song at the fifth, L1 for a lesson
  big: '#card .big',
  needed: '#needs .first', // the list of what a locked gig waits for
  key: k => `#card [data-k="${k}"]`,
  result: '#res',
  tune: id => `#set [data-set="${id}"]`, // the three tunes of a gig
  playSet: '#set .main',
  gig: k => `#card [data-gig="${k}"]`, // of the bookings
  shop: '#card [data-shop]',
  shelf: k => `#card [data-shelf="${k}"]`,
  thing: id => `#card [data-thing="${id}"]`,
  buy: '#card [data-buy]',
};
// What the player inside the page reads while a tune runs.
export const PAGE = {
  running: 'body.run',
  led: 'body.led',
  counting: '#stage.count',
  solo: '#lane.solo',
  listening: '#stage.call, body.hush, #teach[data-step=watch]:not([hidden]), #teach[data-step=turn]:not([hidden])', // the band's own bars, and while the game says what comes now
  line: '.sys',
  event: '#score .ev',
  now: '#score .ev.now',
  done: ['hit', 'skip'],
  index: 'i', // index: data-i
  name: 'text.name:not(.chord)',
  head: '#score ellipse:not(.tied)', // a tied head is not struck again
  low: '.low', // on the lower staff
  bar: '.bar',
  sign: '[data-g]', // clefs, sharps, flats and all other signs. data-g: which one, as in js/draw/glyphs.js
  faint: '[opacity]',
};
// Beats of each printed event, for the tunes the test plays. Written "beats*count". One number means they are all alike.
export const BEATS = {
  L1a: '1*14 2',
  L1b: '1*12 1.5 .5 2 1*12 1.5 .5 2',
  L2b: '1 1 2 1 1 2 1 1 1.5 .5 4 1 1 1.5 .5 1 1 1 .5 .5 1 1 1 1 2 2',
  L3b: '1*12 1.5 .5 2 1*12 1.5 .5 2',
  scale1: '.5*14 1',
  chords: '4',
  line: '1*14 2',
  drill: '1',
  booking: '1', // the test gives its own
};

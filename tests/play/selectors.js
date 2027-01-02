// Everything the test knows about the page. When the game's markup changes on purpose, change it here.
export const KEY = 'band-game-3';
export const SEL = {
  play: '#play',
  again: '#again',
  homeBtn: '#hm',
  profile: '#profile',
  bell: '#bell',
  byKeys: '#bykeys',
  byMic: '#bymic',
  menuMusic: '#lull',
  menuFx: '#fx',
  menuOwn: '#own',
  delay: '#delay', // the check of how late the piano sounds
  delayAgain: '#lateagain',
  delayClose: '#lateoff',
  warmDelay: '#warm [data-w=delay]:not([hidden])', // the same check, from the page after a late run
  resDelay: '#res [data-delay]', // the same on the result
  findLevel: '#card [data-find]',
  wheel: '#card .circle', // the keys on the profile
  crew: '#card .crew', // the band there, before the first scale
  obPiano: '#ob [data-ob=piano]',
  obScreen: '#ob [data-ob=screen]', // No piano here
  obSkip: '#ob [data-ob=skip]', // I'm new to piano, or Back
  obDream: '#ob [data-ob=aud]',
  orchestra: '#ob [data-ob=on]', // it plays, and a tap goes on
  obLow: '#ob [data-ob=low]', // after a lower result: go on from there
  obStay: '#ob [data-ob=stay]',
  scene: '#scene',
  sceneNext: '#scene .next',
  bandField: '#bandname input', // what your band is called
  bandTake: '#bandname .main',
  bandLater: '#bandname .later',
  bandOwn: '#card [data-band]', // the name on the profile
  startEarlier: '#scene .also', // on the card of the road, after the first dream
  career: '#card [data-door=career]', // the three signs of the first screen. This one has the day in it, and begins it
  roadDoor: '#card [data-door=road]', // at its end: the road
  did: '#card .did span', // after the finale: what you can play
  didGo: '#card [data-did]',
  way: '#way', // what plays between it and the page behind it
  daily: '#card [data-door=rehearsal]',
  bookings: '#card [data-door=bookings]',
  warm: '#warm .tell',
  warmGo: '#warm .tell .go',
  warmSkip: '#warm .skip',
  warmAgain: '#warm [data-w=again]:not([hidden])',
  warmBack: '#warm [data-w=back]',
  firstTime: '#warm [data-w=first]:not([hidden])', // after a tune that came back: how it went the first time
  recap: '#warm [data-w=recap]:not([hidden])',
  otherTune: '#warm [data-w=or]:not([hidden])',
  face: id => `#warm [data-face="${id}"]`, // one of the left hands for the same tune
  when: id => `#warm [data-when="${id}"]`, // the end of a day: when you will play next
  youPlay: '#card [data-when]', // that on the profile
  pass: '#warm .pass:not([hidden])', // past the encore, where it has two tunes, and past your own music
  warmup: '#card [data-warmup]',
  told: '#warm:not([hidden]) .tell', // the page after a part: how it went, and what comes next
  taught: '#teach .words',
  taughtMore: '#teach [data-t=more]',
  taughtHand: '#teach [data-t=hand]', // where the hand is away
  note: '#note',
  noteGo: '#note .main',
  music: '#lane',
  pauseBtn: '#pz',
  resume: '#pgo',
  slow: '#pslow', // on the first page of the pause, for this run only
  oneHand: '#pone',
  hear: '#phe',
  settings: '#pse', // of the pause: skip, slower, left, everyNumber and slips are behind it
  skip: '#psk',
  leave: '#pst',
  slower: '#pb0',
  left: '#phl',
  everyNumber: '#pf1',
  slips: '#psl',
  copyNext: '#copy [data-c=next]', // in an intro it says Skip intro
  copyWatch: '#copy [data-c=watch]', // the animation once more
  copyEar: '#copy [data-c=ear]',
  copyHome: '#copy [data-c=home]',
  noPedal: '#copy [data-c=footless]:not([hidden])',
  firstLine: '#copy .which:not([hidden]) [data-c=first]:enabled', // which of two lines had the clean pedal
  secondLine: '#copy .which:not([hidden]) [data-c=second]:enabled',
  chaseGo: '#chase [data-h=go]',
  chaseChoose: '#chase [data-h=choose]',
  chaseBack: '#chase [data-h=back]',
  sprint: '#chase [data-h=sprint]', // on the page before a run
  sprintGo: '#sprint [data-h=go]',
  sprintBack: '#sprint [data-h=back]',
  stop: id => `#card [data-stop="${id}"]`, // at0 for the first place, gig0 for its gig, song4 for your song at the fifth, L1 for a lesson
  big: '#card .big',
  needed: '#needs .first', // the list of what a locked gig waits for
  tune: id => `#set [data-set="${id}"]`, // the three tunes of a gig
  playSet: '#set .main',
  gig: k => `#card [data-gig="${k}"]`, // of the bookings
  shelf: k => `#card [data-shelf="${k}"]`,
  thing: id => `#card [data-thing="${id}"]`,
  buy: '#card [data-buy]',
};
// What the player inside the page reads while a tune runs.
export const PAGE = {
  running: 'body.run',
  led: 'body.led',
  counting: '#stage.count',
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
// Beats of each printed event, for what the test plays without a tune of its own. Not here and no tune: one beat each.
export const BEATS = {
  scale1: [...Array(14).fill(0.5), 1],
  chords: [4],
  line: [...Array(14).fill(1), 2],
};

# piano-band

Pull in the band: a piano practice game played on your own keyboard, by USB cable, Bluetooth MIDI or microphone. You start alone in a garage and pull a band together by getting better.

Play it at https://rstepner.github.io/piano-band/

## The goal

To get better at the piano and to read real sheet music, in a way that is fun. The game rewards the dull things, such as scales, and getting through its levels is not the point.

## How it plays

The first screen has three signs (ADR 0013):

- **Career** is the large one, and holds the only plan for the day. A tap begins the sitting of today: the tune that comes back, one round of the keys you know, a line to read or a tune to find by ear, and what is next on the road. After a long break it starts with a tune you know. Once the day is done, the sign opens the road. The road has nine places, and each place has a small road with its lessons and its gig. Right notes in its lessons open the gig, and timing fills their stars.
- **Rehearsal** is for the basics: a warm-up that the game picks, the songbook, the chase and the wheel of keys.
- **Bookings** are paid jobs, open from the first gig on. Their coins buy clothes, pianos, lights and sounds for the band.

## Where things are written down

Each fact has one home. Write it there, and link to it from elsewhere.

| What                          | Where                                |
| ----------------------------- | ------------------------------------ |
| The words of the game         | [`GLOSSARY.md`](GLOSSARY.md)         |
| Decisions, and why            | [`docs/adr/`](docs/adr/)             |
| Which file to change for what | [`docs/changes.md`](docs/changes.md) |
| Ideas that are open           | GitHub issues                        |
| Ideas that were turned down   | ADR 0012                             |

A change that goes against an ADR is flagged first, and the ADR is edited in the same pull request ([`docs/agents/domain.md`](docs/agents/domain.md)).

## How it is built

Plain JavaScript modules, one stylesheet and one page. There is no build step: GitHub Pages serves the `main` branch as it is, so a merge to `main` is live a minute or two later.

| Where                          | What                                                                                          |
| ------------------------------ | --------------------------------------------------------------------------------------------- |
| `index.html`, `style.css`      | the page and all styles                                                                       |
| `js/main.js`                   | the start of the game                                                                         |
| `js/state.js`                  | saved progress, and what is going on now. `g` is the run being played, or `null` between runs |
| `js/renumber.js`               | carries saved progress over when the numbers of the lessons change                            |
| `js/sync.js`, `js/supabase.js` | progress kept in Supabase for players who signed in                                           |
| `js/music.js`                  | notes as numbers                                                                              |
| `js/sound.js`, `js/samples.js` | the sound engine, and the recordings it plays from `sounds/`                                  |
| `js/content/`                  | lessons, songs, scales, reading lines, places, the band, and the code that makes pieces       |
| `js/piano/`                    | hearing the piano: MIDI, Bluetooth, microphone, and a keyboard on the screen                  |
| `js/play/`                     | one run of a piece and how it is judged, the sitting, the rehearsal, gigs, bookings, the shop |
| `js/chase/`                    | the chase and the sprint, with a page, a clock and rules of their own                         |
| `js/draw/`                     | sheet music, stage, hands, icons and pictures                                                 |
| `js/screens/`                  | the first screen, the roads, the rehearsal, bookings and shop, results, menu, pause           |
| `js/scenes/`                   | the short animated scenes. `scenes.js` tells when each one plays                              |
| `art/`                         | the places and the band, as pictures. Made by `drawing/`, never by hand                       |
| `drawing/`                     | the drawings those pictures are made from                                                     |

- `content`, `music` and `state` know nothing about the screen or the piano. From `js/play/`, `content` takes only `keys.js`.
- The files in `piano`, `play`, `draw`, `chase`, `screens` and `scenes` call each other, so their top level may only define things and attach handlers.

## Keeping progress

Everything is played from the save in the browser, under `band-game-3`. Songs you added are under `band-game-songs`.

- **Lists are saved by place.** Add at the end of a list, never in between, or players' progress moves to the wrong place.
- **Lessons are the exception.** They go where they belong, and get one more entry in `CHANGES` in `js/renumber.js`. Every save is carried over as soon as it is read, in `js/state.js` and `js/sync.js`, so nothing else ever sees an old number. `save.list` says by which list a save goes.
- **A tune that is new behind a player** is not theirs: `save.passed` keeps it, so that the road and the gig do not wait for it. Its star has "New" before its name, and the sitting brings it (`behind()` in `js/play/progress.js`).
- **The cloud.** A player who signed in with a code sent by email also has the save in Supabase. It is sent a few seconds after something was stored, and taken in on the first screen or the road, never while you play. `merge()` in `js/sync.js` puts two devices together.
- **The game never asks to sign in.** The button on the profile does it (`js/screens/account.js`).
- While `KEY` in `js/supabase.js` is empty, the cloud is off. The tests have it off, except `tests/sync.test.js`.

A new Supabase project needs four things:

1. `supabase/setup.sql`, run once in its SQL editor.
2. `{{ .Token }}` in both email templates ("Magic link or OTP" and "Confirm sign up"), with the words "verification code" next to it, so that a phone sees it is one.
3. An email sender of your own (SMTP), as the built-in one only writes to your own team.
4. Its URL and publishable key in `js/supabase.js`.

## Work on it

```
npm ci                          once
npm start                       play it on this computer
npm test                        check the lessons, then play the game through (about a minute)
npm test -- gig 'copy*'         play only these scenarios
npm run test:sync               check the save and the account; GitHub does this only on main
npm run compare -- origin/main  for a change that should change nothing: compares every screen and sound
npm run look -- gig 'copy*'     see these scenarios: a picture after every tap, in the folder `look`
npm run format                  tidy the code
```

The page must be served, so opening `index.html` as a file does not work. The tests run on every pull request.

One whole feature or fix goes in each pull request, and the owner merges. The game is mostly played on an iPhone held on its side, in the MIDIWeb Browser app, with a Bluetooth MIDI keyboard, as Safari there has no Web MIDI. ADR 0015 has the sizes to check a page at.

Keep the tests few:

- `tests/content.test.js` checks every lesson, tune and place by itself, so a new one needs no test.
- `tests/play/scenarios.js` plays the game through, one scenario for each thing a player would miss at once. A new feature gets one at most, and only when no other passes through it.
- Nothing is recorded in files. To see that a change changes nothing, use `npm run compare`. To see a screen, use `npm run look`: its pictures are not checked in.

## The recordings

`sounds/` holds real drums, a double bass and a strumstick (a small three-string guitar), about 0.2 MB, an orchestra with a hall that claps, about 0.6 MB, a flute, about 0.2 MB, a violin and a sax, about 0.1 MB each, a group of cellos, about 0.2 MB, and a grand piano, about 1.1 MB, for your own keys and the notes the game plays. The band, the piano and the flute load on the first screen, with the sax for its music, the other instruments of the soloist, once they are won, with the first tune that needs them (`js/content/soloist.js` says which tune has which), the orchestra when the opening of the dream is on the screen or you reach the concert hall. Until then, if they fail to load, and always in microphone mode, `js/sound.js` makes the sounds itself.

All were trimmed and levelled. The band is free of copyright claims (CC0):

- drums: [Sonic Pi samples](https://github.com/sonic-pi-net/sonic-pi/blob/dev/etc/samples/README.md), recorded by menegass
- strumstick: [Versilian Community Sample Library](https://github.com/sgossner/VCSL)
- double bass: [Otto Rubner double bass](https://github.com/sfzinstruments/dsmolken.double-bass), played by D. Smolken
- cellos: [VS Chamber Orchestra: Community Edition](https://github.com/sgossner/VSCO-2-CE), recorded by Sam Gossner and Simon Dalzell
- applause: [Concert audience applause 4](https://freesound.org/people/thaighaudio/sounds/478411), recorded by thaighaudio

The orchestra needs this credit to stay here: strings, flute, violin, sax, brass and timpani are from the FluidR3 soundfont by Frank Wen, as rendered in [MIDI.js Soundfonts](https://github.com/gleitz/midi-js-soundfonts), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

The piano needs its credit too: [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), one of its 16 loudness layers, made mono, shorter and level.

## Credits

- The tunes are old enough to be free for all. Many were checked against, or taken from, the [Mutopia Project](https://github.com/MutopiaProject/MutopiaProject). Each tune names its file or book in `src`. The Moonlight Sonata is from the 1915 Durand print, When the Saints from songbooks of 1927 and 1929, and Amazing Grace and Happy Birthday from typed copies of books of 1915 and 1927. Pachelbel's Canon in D is from a file under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), here shortened and with a new left hand.
- The Blue Danube (`js/content/classical.js`) was typeset by Nikos Kouremenos for the [Mutopia Project](https://www.mutopiaproject.org/) and is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Two notes of the left hand are left out here, and it stays under that licence.
- In `js/content/bookings.js`, the Largo is from a file by Keith OHara and the Wedding March from a file by Alexander Brock, both for the Mutopia Project under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Both are made shorter and easier here, and stay under that licence.
- Daisy Bell is from the Nottingham Music Database, in its [cleaned copy](https://github.com/jukedeck/nottingham-dataset).
- Clefs, rests and other music signs are outlines from the Bravura font, SIL Open Font License 1.1.
- The hand that shows the fingers (`js/draw/fingering.js`) takes its joints, finger positions and thumb crossing from [pygame-piano-animator](https://github.com/V9011N/pygame-piano-animator), MIT License, Copyright (c) 2026 V9011N.

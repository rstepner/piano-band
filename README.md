# piano-band

Pull in the band: a piano practice game played on your own keyboard, by Bluetooth MIDI or microphone.

Play it at https://rstepner.github.io/piano-band/

## The three parts

- **Rehearsal** is where you learn and practise. The next lesson is one tap away, with a scale you know before it and an older tune after it, or you choose what to practise: scales, chords, reading, playing by ear, a piece out of the songbook or a lesson again. Before each part a page says what it is and why you play it, and waits for you. The lessons for a gig are its set.
- **Bookings** are paid jobs: a new tune, a short lesson on it (each part at your own pace, then slowly in time with the band, then at the real speed), and one take of the whole song. You can skip the lesson. The money buys clothes, pianos and lights. They open better bookings, and every booking pays more while they are in use. The band has them at its own gigs too, but none of those ever asks for one. A booking also waits until your career is far enough.
- **Career** is the road: your own gigs, one venue after another. The newest one is locked until its set is learnt, and from the send-off on until your own song is rehearsed, and a tap on the lock lists what is missing, with a way to each (`js/screens/needs.js`). A lesson counts once it is played to its end, however it went. Two stars at the gig open the next venue. The gigs follow the life of a pianist: friends in the garage, a night with a singer, an audition, a recording in three takes, then a tour with your own song in the style of each city, and half of it by heart in the hall.

## How it is built

Plain JavaScript modules, one stylesheet and one page. There is no build step: GitHub Pages serves the `main` branch as it is, so a merge to `main` is live a minute or two later.

| Where                          | What                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.html`                   | the page: header, stage, music, panels                                                                                                                                                                                                                                                                                                                                                                    |
| `style.css`                    | all styles                                                                                                                                                                                                                                                                                                                                                                                                |
| `js/main.js`                   | the start of the game                                                                                                                                                                                                                                                                                                                                                                                     |
| `js/state.js`                  | saved progress, and what is going on now                                                                                                                                                                                                                                                                                                                                                                  |
| `js/music.js`                  | notes as numbers                                                                                                                                                                                                                                                                                                                                                                                          |
| `js/sound.js`, `js/samples.js` | the sound engine, and the recordings it plays from `sounds/`                                                                                                                                                                                                                                                                                                                                              |
| `js/content/`                  | lessons, songs, scales, reading lines, venues: data, no game code                                                                                                                                                                                                                                                                                                                                         |
| `js/piano/`                    | hearing the piano: MIDI, Bluetooth, microphone                                                                                                                                                                                                                                                                                                                                                            |
| `js/play/`                     | one run of a piece: judging, the band leading, laps, gigs, dream, finale, the rehearsal with its lessons (`rehearsal.js`), the ladder of a scale (`ladder.js`), keys that grow over days (`keys.js`), the changes in its laps (`change.js`), trading bars with the guitarist (`solo.js`), stars (`score.js`) what opens each gig (`progress.js`), the bookings and their pay (`bookings.js`), the shop (`shop.js`) |
| `js/play/copy.js`              | how a new lesson starts: hear a bit, copy it by ear, then read it                                                                                                                                                                                                                                                                                                                                         |
| `js/draw/`                     | sheet music, stage, hands, icons and pictures                                                                                                                                                                                                                                                                                                                                                             |
| `js/screens/`                  | the first screen with its three signs (`front.js`) and the ways from there (`ways.js`), the road with your gigs (`home.js`), the list of bookings and the shop (`bookings.js`), the page where you choose what to practise (`rehearse.js`), results, first run, menu, pause, and the size of the screen (`edges.js`)                                                                                                                                                    |
| `js/scenes/`                   | the short animated scenes: waking up, a new member, a new venue, the record deal, the end. `scenes.js` tells when each one plays                                                                                                                                                                                                                                                                          |
| `art/`                         | the places and the band, as pictures. Made by `drawing/`, never by hand                                                                                                                                                                                                                                                                                                                                   |
| `drawing/`                     | the drawings those pictures are made from                                                                                                                                                                                                                                                                                                                                                                 |

`content`, `music` and `state` know nothing about the screen or the piano. The files in `piano`, `play`, `draw`, `screens` and `scenes` call each other, so their top level may only define things and attach handlers.

`g` in `js/state.js` is the run being played, or `null` between runs.

## Common changes

- **A lesson:** each stretch has its own file, like `js/content/studio.js`. Add the lesson at the end of the last one, with its short name for the road (`nick`), and put its id in a venue in `js/content/venues.js`: it is then rehearsed for the gig of that venue. `js/content/tune.js` tells how to write a tune.
- **The parts before the tune of a lesson:** `parts` of the tune (`js/content/sections.js`), two to four of them, each cut out of the tune with one line that says what it takes from the steps before. `buildUp()` in `js/play/rehearsal.js` puts them in front of the tune. A test tells when a tune has none. Until the tune was played to its end once, it and its parts go at `FIRST` of the printed speed (`js/play/modes.js`).
- **Finger numbers:** a tune names its own (`f`, `rf` or `pos`, see `js/content/tune.js`), from a printed source. For the tunes without one they are worked out in `js/content/fingers.js`, for each hand. The parts of a tune print them all, the whole tune only where the hand moves. `places()` there says where the hands start, for the picture on the page before a part.
- **How a part went:** `went()` in `js/play/rehearsal.js` makes the line on the next page. A part always counts once it is played to its end; Again plays it once more.
- **How a new lesson starts:** the game plays a short bit, you find it by ear, then you read the same notes (`js/play/copy.js`). `js/content/hear.js` picks the bit from the lesson's first piece. `hear: {part, from, n}` in the lesson picks another: which step, its first event, how many events. The hand is shown when the bit has a fingering no lesson before began with.
- **A stretch:** a new file in `js/content/`, added at the end of `LESSONS`.
- **The kind of a gig:** `kind` of a venue, one of `EVENT` in `js/content/venues.js`, with the line that says what happens. `gig` of a venue is always three tunes to choose from (`js/screens/setlist.js`); `set` of the kind says how many you play. `ITEMS` in `js/play/sets.js` puts the evening together. A new tune that no lesson teaches goes in `js/content/songs.js`.
- **A tune with the singer:** in `js/content/sung.js`. A voice sings the right hand and you play the left. `holds` are the beats where the singer waits: they get a pause sign, and the band waits too (`js/play/feel.js`).
- **Your own song:** `js/play/write.js` is where you write it, four chords and then a tune you play. It is kept in `save.song`. `STYLE` in `js/content/own.js` turns it into a piece for each city. `heart` lists the bars that are covered until you played them.
- **The recording:** `js/play/tape.js` keeps the last take while the game is open, and plays it back.
- **A song:** add it to `js/content/songs.js`.
- **A song of the bookings:** add it at the end of `js/content/bookings.js`, with its style, its level and the places it suits. `parts` cuts it into verse, chorus and so on for the lesson before it (`js/content/sections.js`).
- **How hard the reading lines get:** `STEPS` in `js/content/reading.js`, one entry for each step. Add at the end: the step a player is on is saved by its place.
- **The tunes to play back by ear:** `EARS` in `js/content/ear.js`, one entry for each step, also saved by place. `er(i)` in a lesson's steps is a round of four in hand position `i`. The round is in `js/play/ear.js`, on the screen of `js/play/copy.js`.
- **Swing, bars where the band plays and you answer, solos:** `swing`, `calls` and `jam` of a tune (`js/content/tune.js`). Their rules in the game are in `js/play/feel.js`.
- **What changes in the laps of a scale:** `CHANGES` in `js/play/change.js`: how it is printed, with what the band plays in `feel()`. Whether you played it is told by `played` in `js/play/score.js`. Add at the end.
- **What the chords of a key ask for:** `STEPS` in `js/content/scales.js`, one entry for each level a key can have (`js/play/keys.js`), with its notes in `chords()`. The level is saved by its place.
- **A venue:** add it at the end of `VENUE`. Draw it in `drawing/places.mjs`, and add its picture, its colours and where everybody stands in `js/draw/places.js`. The scene of arriving there needs nothing more. The concert hall (`HALL`) is the one venue without lessons: the last concert, then the finale (`js/play/finale.js`).
- **A booking:** a tune in `js/content/bookings.js`, with its level and the places it suits. `js/play/bookings.js` deals them, with no tune twice until all were played, and says what each level pays. The list and the shop are in `js/screens/bookings.js`.
- **A place for bookings:** its name in `BOOKED` in `js/content/venues.js`, its drawing in `drawing/bookings.mjs`, its colours in `DAY` in `js/draw/places.js`.
- **What the rehearsal says before a piece:** `js/content/why.js`, in two short lines: what you do (for a tune its `hand.text`) and why. `KINDS` there are the kinds of practice on the page where you choose, and `LISTS` in `js/screens/rehearse.js` says which pieces each one holds. A piece you chose shows its own result, and Next leads back to the list.
- **What opens a booking:** `opens` of a tune in `js/content/bookings.js` is the venue your career must have reached, `gear` a thing from the shop. The last card of the list shows the next one that is closed, and what it needs. `pays` of a thing in `js/content/shop.js` is what it adds to every booking while it is in use.
- **Something for the shop:** `js/content/shop.js`. Clothes and pianos are other drawings of the same parts (`drawing/clothes.mjs`, `drawing/uprights.mjs`), saved with the id of the look at the end of their name, and every picture of the band shows them by itself. `node drawing/make.mjs looks` makes only those, `bookings` only the places and the stage.
- **Who is in the band:** `MEMBERS` in `js/draw/people.js`, one entry each: name, saved flag, sign, dots, drawing, place. What brings them is in `js/play/progress.js` (`dotsOf`) and `proved()` in `js/play/finish.js`; the dots on the result count the same thing. Add at the end.
- **The dream:** its parts, which one comes next, and where each result puts you are in `js/play/placing.js`, with the first tune of each place. `js/play/theme.js` plays the orchestra's theme.
- **How a tune is touched:** `js/play/touch.js` tells whether the tune was louder than the left hand, and loud and soft where `dyn` of the tune says so. The result has a sign for each, and while the left hand covers the tune the last member who joined stops playing.
- **The pedal:** `pedal` of a tune prints its marks: `true` for every bar, or a list of beats. `js/play/pedal.js` hears the right pedal, lets a note it holds count as held, and lights a mark where the foot was in time. A piano without a pedal is never marked down.
- **Something new near an edge of the screen:** in full screen a phone's camera and round corners cover the edges. Add `--e-l`, `--e-r`, `--e-t` or `--e-b` to its place in `style.css` (`js/screens/edges.js` sets them).
- **The first screen:** the stage you have come to, with your band moving gently (CSS, at the end of `style.css`), and three signs in front, in `js/screens/front.js`: the rehearsal, career (the road) and the bookings. `js/screens/ways.js` moves from there into each: the stage moves up over the road, the lights go out but for one lamp, or the van (`art/bus.webp`) drives by. A tap ends it. A sign is only a name, and Career is always the yellow one. The bookings open with the first gig, and until then a tap on them says so (`needs.js`). The house at the top left leads there, the arrow one step back: `wayOut()` says where to from a run.
- **A new version on a phone that has the game open:** `js/screens/fresh.js` sees it and loads it on the first screen or on the road. Progress is saved before that, as always.
- **The pictures:** change a drawing in `drawing/`, then `node drawing/make.mjs` makes all of `art/` and `js/draw/parts.js` again. `rooms` or `people` after it makes only those. The band is in parts, so that it can move.
- **The songbook:** `js/content/songbook.js` puts every piece in one of its groups. The lists of the rehearsal show them. A test tells when one is missing.
- **The wrong key you struck:** `js/draw/ghost.js` puts it beside the note that was due, light grey, for a second and a half. `strayed()` in `js/draw/sheet.js` says when: not in a gig, the dream or the finale. `spell()` in `js/music.js` picks between a sharp and a flat.
- **Sizes:** everything is laid out for a phone on its side, 932 by 430, in units of `--u`, and grows with the screen. Held upright, the page has the class `upright`, and the music gets three or four lines.
- **Practice in the middle of a tune:** a few slips close together, and _Fix this bit_ on the result, both play one unbroken stretch, slowly, twice at most, and then the tune goes on by itself. `turn()` in `js/play/lead.js` says in a few words what comes now, while no key counts. `fixBars()` in `js/play/modes.js` picks the stretch.
- **Colours:** yellow is only for the one main button, coral is what you have earned, teal is where you are now, pink is a note to fix. The names are at the top of `style.css`.
- **Too early, too late:** `js/draw/timing.js` draws the bar that fills up to the next note while the band leads, and turns it red. `js/play/lead.js` decides: `outOfTime()` and `early()`. `tellApart()` in `js/play/score.js` counts notes and timing for the result.
- **How the music is printed:** `js/draw/engrave.js` turns a tune into a page and knows nothing about the game. `js/draw/sheet.js` puts that page on the screen and marks it while you play. Reading lines and drills have no band, so there the music has the whole screen (`bare`).

Progress is saved in the browser under `band-game-3`, by place in these lists. Add at the end, never in between, or players' progress moves to the wrong lesson.

## The recordings

`sounds/` holds real drums, a double bass and a strumstick (a small three-string guitar), about 0.2 MB, an orchestra, about 0.7 MB, and a grand piano, about 1.1 MB, for your own keys and the notes the game plays. The band and the piano load at the first tap, the orchestra when the opening of the dream is on the screen or you reach the concert hall. Until then, if they fail to load, and always in microphone mode, `js/sound.js` makes the sounds itself.

All were trimmed and levelled. The band is free of copyright claims (CC0):

- drums: [Sonic Pi samples](https://github.com/sonic-pi-net/sonic-pi/blob/dev/etc/samples/README.md), recorded by menegass
- strumstick: [Versilian Community Sample Library](https://github.com/sgossner/VCSL)
- double bass: [Otto Rubner double bass](https://github.com/sfzinstruments/dsmolken.double-bass), played by D. Smolken

The orchestra needs this credit to stay here: strings, flute, brass and timpani are from the FluidR3 soundfont by Frank Wen, as rendered in [MIDI.js Soundfonts](https://github.com/gleitz/midi-js-soundfonts), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).

The piano needs its credit too: [Salamander Grand Piano V3](https://archive.org/details/SalamanderGrandPianoV3) by Alexander Holm, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), one of its 16 loudness layers, made mono, shorter and level.

## Work on it

```
npm ci                          once
npm start                       play it on this computer
npm test                        check the lessons, then play the game through (under 15 seconds)
npm test -- gig 'copy*'         play only these scenarios
npm run compare -- origin/main  for a change that should change nothing: compares every screen and sound
npm run format                  tidy the code
```

The page must be served, so opening `index.html` as a file does not work. The tests run on every pull request.

Keep the tests few. `tests/content.test.js` checks every lesson, tune and venue by itself, so a new one needs no test. `tests/play/scenarios.js` plays the game through, one scenario for each thing a player would miss at once, and each says itself what must be so. A new feature gets one at most, and only when no other passes through it. Nothing is recorded in files: to see that a change changes nothing, use `npm run compare`.

## Credits

- The tunes are old enough to be free for all. Many were checked against, or taken from, the [Mutopia Project](https://github.com/MutopiaProject/MutopiaProject). Each tune names its file or book in `src`. The Moonlight Sonata is from the 1915 Durand print, When the Saints from songbooks of 1927 and 1929, and Amazing Grace and Happy Birthday from typed copies of books of 1915 and 1927. Pachelbel's Canon in D is from a file under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), here shortened and with a new left hand.
- The Blue Danube (`js/content/classical.js`) was typeset by Nikos Kouremenos for the [Mutopia Project](https://www.mutopiaproject.org/) and is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Two notes of the left hand are left out here, and it stays under that licence.
- In `js/content/bookings.js`, the Largo is from a file by Keith OHara and the Wedding March from a file by Alexander Brock, both for the Mutopia Project under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Both are made shorter and easier here, and stay under that licence.
- Daisy Bell is from the Nottingham Music Database, in its [cleaned copy](https://github.com/jukedeck/nottingham-dataset).
- Clefs, rests and other music signs are outlines from the Bravura font, SIL Open Font License 1.1.
- The hand that shows the fingers (`js/draw/fingering.js`) takes its joints, finger positions and thumb crossing from [pygame-piano-animator](https://github.com/V9011N/pygame-piano-animator), MIT License, Copyright (c) 2026 V9011N.

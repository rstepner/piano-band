# piano-band

Pull in the band: a piano practice game played on your own keyboard, by Bluetooth MIDI or microphone.

Play it at https://rstepner.github.io/piano-band/

## How it is built

Plain JavaScript modules, one stylesheet and one page. There is no build step: GitHub Pages serves the `main` branch as it is, so a merge to `main` is live a minute or two later.

| Where | What |
|---|---|
| `index.html` | the page: header, stage, music, panels |
| `style.css` | all styles |
| `js/main.js` | the start of the game |
| `js/state.js` | saved progress, and what is going on now |
| `js/music.js` | notes as numbers |
| `js/sound.js`, `js/samples.js` | the sound engine, and the recorded band it plays from `sounds/` |
| `js/content/` | lessons, songs, scales, reading lines, venues: data, no game code |
| `js/piano/` | hearing the piano: MIDI, Bluetooth, microphone |
| `js/play/` | one run of a piece: judging, the band leading, laps, gigs, the dream |
| `js/draw/` | sheet music, stage, hands, icons and pictures |
| `js/screens/` | home, lesson card, results, first run, menu, pause |

`content`, `music` and `state` know nothing about the screen or the piano. The files in `piano`, `play`, `draw` and `screens` call each other, so their top level may only define things and attach handlers.

`g` in `js/state.js` is the run being played, or `null` between runs.

## Common changes

- **A lesson:** add it at the end of `LESSONS` in `js/content/lessons.js`, with a short name in `NICK`, and put its id in a venue in `js/content/venues.js`.
- **A song:** add it to `js/content/songs.js`.
- **A venue:** add it at the end of `VENUE`, with its colour in `HUE`.

Progress is saved in the browser under `band-game-2`, by place in these lists. Add at the end, never in between, or players' progress moves to the wrong lesson.

## The band's recordings

`sounds/` holds real drums, a double bass and a strumstick (a small three-string guitar), about 0.2 MB. They load at the first tap. Until then, if they fail to load, and always in microphone mode, `js/sound.js` makes the sounds itself.

All are free of copyright claims (CC0), taken from [smpldsnds](https://github.com/smpldsnds), then trimmed and levelled:

- drums and strumstick: [Versilian Community Sample Library](https://github.com/sgossner/VCSL)
- double bass: [Otto Rubner double bass](https://github.com/sfzinstruments/dsmolken.double-bass), played by D. Smolken

## Work on it

```
npm ci                          once
npm start                       play it on this computer
npm test                        check the lessons, then play the game through (about 15 seconds)
npm test -- --update            accept the changes, then read them in git diff
npm run compare -- origin/main  for a change that should change nothing: compares every screen and sound
npm run format                  tidy the code
```

The page must be served, so opening `index.html` as a file does not work. The tests run on every pull request.

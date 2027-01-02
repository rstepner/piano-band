# Which file to change for what

One entry for each thing you may want to change: where it is, and the rules that the code does not show. For why a rule is there, see the ADR it names. For a word, see `GLOSSARY.md`.

- [Rules that hold everywhere](#rules-that-hold-everywhere)
- [Lessons](#lessons)
- [Tunes](#tunes)
- [The sitting and the pages between parts](#the-sitting-and-the-pages-between-parts)
- [How a run is judged](#how-a-run-is-judged)
- [The rehearsal](#the-rehearsal)
- [Places, gigs and the band](#places-gigs-and-the-band)
- [The story](#the-story)
- [Bookings and the shop](#bookings-and-the-shop)
- [The chase](#the-chase)
- [Songs from your own files](#songs-from-your-own-files)
- [The music on the page](#the-music-on-the-page)
- [Screens, piano and sound](#screens-piano-and-sound)
- [Pictures](#pictures)

## Rules that hold everywhere

- **Colours:** yellow is only for the one main button, coral is what you have earned, green is what you played right, teal is where you are now, pink is a note to fix. The names are at the top of `style.css`.
- **Buttons in a row:** the yellow one first, then start over, then skip or next, then other tools, settings, and the way out last. The yellow button stands in the same place on every page (`.acts` in `style.css`).
- **The way back:** the arrow at the top left, always, and it leads one step back. `wayOut()` and `wayBack()` in `js/play/part.js` say where to.
- **Screens** (ADR 0015): one clear thing on each, and icons before text.
- **Sizes:** everything is laid out for a phone on its side, 932 by 430, in units of `--u`, and grows with the screen. Held upright, the page has the class `upright`, and the music gets three or four lines.
- **Near an edge of the screen:** in full screen a phone's camera and round corners cover the edges. Add `--e-l`, `--e-r`, `--e-t` or `--e-b` to the place of a new thing in `style.css` (`js/screens/edges.js` sets them).
- **Saved lists:** add at the end, never in between. Lessons are the exception. See _Keeping progress_ in the README.
- **Copyright:** never put a song under copyright in this repository, not even as a test. `tests/song.js` is a made-up one. Every tune is free for all or under a free licence, and names its source in `src`.

## Lessons

- **A lesson:** the first three places are in `js/content/lessons.js`, and each one after them has its own file, like `js/content/studio.js`. Then:
  - Give it a short name for the road (`nick`), which says the same as its title.
  - Raise `lessons` of its place in `js/content/venues.js`. It is then a star on that road, and the gig there waits for it.
  - Add a change at the end of `CHANGES` in `js/renumber.js` that says where the old steps are now. Its number and id come from where it stands, so the ones after it move. A test fails until you do.
  - Find a lesson by one of its pieces, never by its number.
- **The order of lessons** goes by skill (ADR 0008):
  - Each lesson adds one new thing, and keeps to the `topics` of its place.
  - No tune of a lesson, gig or big piece has a sign, a rhythm or a move of the hand that no earlier lesson explained. A sign is explained in the lesson where it first shows up.
  - A lesson ends with its tune, the one that shows it is learned. Only layers of the big piece may follow it.
  - A lesson whose new thing is hard for both hands has a second tune, right after the first (ADR 0008).
    - It is one more `tune()` at the end of `parts`, with parts of its own, none of them for one hand. The lesson then goes by this one (`tuneOf()` in `js/play/progress.js`), and the first only has to be played to its end.
    - No lesson is added, so `CHANGES` in `js/renumber.js` needs only the new sum in its last entry, and the tune that shows that an old save is past it.
  - The step before the tune practises the hardest thing in it.
  - After hands together, no more than two lessons in a row are for one hand.
- **The show at the start of a lesson:** `SHOWS` in `js/content/shows.js`, one entry for a lesson, by the id of its first step. The top of the file says how to write one. `js/draw/show.js` draws it and `js/play/copy.js` plays it. The lamp shows it again. A lesson without an entry starts with its intro or its bit.
- **What a lesson says before its first notes:** `intro` of the lesson, a few short steps, each with a line (`say`) and the key that ends it (`press`). The picture is the hand (`keys`, with `left`), music over the keyboard (`page`), the keyboard alone (`look`), or how to sit (`sit`, only in lesson 1). With `page` and `keys` both are there, as in the show. `tell()` in `js/play/copy.js` shows them. `steps` are the keys on the way to the last one: the hand plays them, and they are no wrong keys. A wrong key counts for nothing: the hint has the words of the drills, from `js/play/hint.js`.
  - `foot: true` in place of `press`: the step waits for the right pedal, and has a button for a piano without one (`footless` in the save). By microphone and on the keyboard on the screen it is left out. `without` is what a step says there in place of `say`, and to who has no pedal.
  - What is new is explained here, with its picture and its key.
  - `after: true` on a step: it waits until the first part of the tune was played. At most three steps of a lesson in the garage come before that part. What its notes need is explained in them or in the show, and the rest waits.
- **The first part of the tune before the drill** (ADR 0014): a lesson with `after` in its intro has it, and so far only the garage does. `leadOf()` in `js/play/rehearsal.js` finds that part, `stepsLeft()` puts it first, and `copy()` in `js/play/copy.js` leads into it without a page between.
  - Once the drill was played, all parts stand together before their tune.
  - A lesson without `after` has its whole intro, the bit and the drill first.
- **The bit to hear, copy and read:** after the intro the game plays a short bit, you find it by ear, then you read the same notes (`js/play/copy.js`). `js/content/hear.js` picks the bit from the first piece. `hear: {part, from, n}` in the lesson picks another. The bit has the dots and arcs of its notes (`cut()`), and a note with a dot sounds half as long. An arc over only one note of the bit is left out.
- **The parts before the tune:** `parts` of the tune (`js/content/sections.js`), as long as ADR 0014 says, each with one line over it. A test tells when a tune has none.
  - The line is one cue for the hand (ADR 0014), in under 110 letters. It is true for the notes and fingers of its part, and never lists the notes. It can name one note or finger.
  - Two parts in a row never have the same cue, and a cue does not repeat what the intro of its lesson said. For how you sit it has the words of `posture()` in `js/draw/hands.js`.
  - So far only the garage has cues. From the open mic on the lines are still the old ones, which say what a part takes from the steps before. Some of them are the only place that explains a sign or a word: such a line stays until a step of the intro explains it.
  - A part ends where the notes that lead into the next part begin. A note that is held longer sounds on to the bar line, and is printed as long as in the whole tune (`ring` in `sections()`).
  - `buildUp()` in `js/play/rehearsal.js` makes them, and they stand in front of the tune. After a part, `growing()` puts in the piece so far, and `joint` of it is the beat where its newest part begins.
  - The last two entries of a part say which hand plays all of it, and for how many bars the other hand joins. `sections()` makes `joins` of it, the beat until which both hands are yours, and `mine()` in `js/music.js` goes by it. Right after such a part comes one over the same bars for both hands. In the open mic every tune for both hands has the two.
  - `together()` in `js/play/lead.js` starts the piece so far with a rest at that beat (`takeRest()`), and `speedUp()` in `js/play/finish.js` starts the round without it. By microphone, when you lead, and when it comes once more with the hand, there is no rest.
  - When only the tune is left, they are behind the button "Its parts first".
  - Until the tune was played to its end once, it and its parts go at the first share of `PACE`.
- **A choice of tune** (ADR 0008): `or` on the last tune of a lesson is the other tune, written out there with its own `parts`. The page shows the first one first. Lessons 15 and 16 have a choice.
  - A lesson can have one only when no later lesson, no gig and no part of the dream uses its tune, and not when it has two tunes to play.
  - Both tunes use the new thing, and ask for nothing that no lesson up to this one taught. What the lesson says before the pick (`intro`, `why` of the drill) names both or none, and holds for both.
  - The player picks on the page before the first part (`choosing()` in `js/play/rehearsal.js`). That page waits, and _Another tune_ changes the parts that follow (`putIn()`). With the first part the pick stands.
  - `save.picked` keeps it by the ids of the tunes. `stepsOf()` in `js/content/lessons.js` has the steps with the picked tune, and `allOf()` every piece of the lesson. In `js/play/progress.js` `tuneOf()` is the picked tune, and `tunesOf()` both.
  - The other tune is in the songbook once the lesson is behind the player, and is never asked for.
- **How a part is taught:** `js/play/teach.js`, on a strip over the music and without a tap. The hand plays the part (`follow()` in `js/draw/fingering.js`), your first note or five seconds (`WAIT`) begin it, then it goes at your own pace, then in time with the band. The two lines after one that did not go well, and how weak a part must be to come once more (`WEAK`), are in `js/play/tale.js`.
- **Finger numbers:** a tune names its own (`f`, `rf` or `pos`, see `js/content/tune.js`), from a printed source. For the others `js/content/fingers.js` works them out. The parts of a tune print them all, the whole tune only where the hand moves or skips a key.
- **Letters under the notes:** `lettersFor()` in `js/play/progress.js`. Your level sets them, and there is no setting: beside the finger numbers in the garage, after the note is played in the open mic, none after that. Reading lines and the dream never show one before you play.
- **How fast a new tune goes:** `PACE` in `js/play/modes.js`, shares of the printed speed. It goes up when no more than one note in ten went wrong (ADR 0007). The parts of a song have a slow round first (`speedUp()` in `js/play/finish.js`). `save.pace` keeps both.
  - At a gig a tune goes at the same share (`gigPace()` there). A gig makes no tune faster. A tune of the open mic has the speed of the lesson tune it is made from (`like` in `js/content/duets.js`). Your own song, the scale of the audition, a booking, the dream and the finale go at the printed speed.
- **The button for a faster speed** ("138 to 150"): `more` in `put()` in `js/screens/cards.js`. It shows after a tune with the band that went well with at most one slip in ten notes (`well()` in `js/play/modes.js`, ADR 0007), when the level of its key allows more than the speed you play at (`lifted()` in `js/play/keys.js`). It is never the yellow button: that stays Next, or Again when nothing comes next.
- **When a lesson is learned** (ADR 0006): `learned()` in `js/play/progress.js`.
  - `RIGHT` and `STEADY` in `js/play/score.js` are the one place for the 85 and the 80 percent. The run must be with the band, and no slower than the first share of `PACE`.
  - `save.mine` keeps the ids of the tunes that are yours, and nothing takes one away.
  - The notes star alone makes a tune played through: `save.through` keeps that, as 1 by microphone and 2 on a keyboard, and `ready()` lets the road go on. `needsTime()` is true for the second, which still comes back for the timing.
  - The two tries in a sitting: `tried()` in `js/play/part.js` counts them, and `verdict()` in `js/play/tale.js` has the words. After the first, the worst bars go slowly and then all of it.
- **When a new tune comes back** (ADR 0007): `WAITS` in `js/play/progress.js`: the day after, a week after that, and a month after that. The sitting and the warm-up open with it (`comeBack()` in `js/play/rehearsal.js`).
  - When it does not go well, it comes once more the day after, and stays learned (`keepComing()`). The page says what fell short, the notes or the time, and how many are enough (`cameBack()` in `js/play/part.js`).
  - A tune that is not yours yet comes back every day, one each day: first those whose notes were not right, then those played through on a keyboard (`comesDaily()`). One with a stretch that would not go starts with that stretch, slowly.
  - On such a day the lesson of each missed tune is passed over (`lessonNow()` in `js/play/progress.js`), so the day also has something new. With only such lessons left, another of their tunes comes after the first. The career sign names both, in the order they come (`daySays()` in `js/play/day.js`).
  - A song you added never comes back by itself.
  - Nor does a scale, the chords of a key or a drill that goes round (`mayComeBack()`), also when a stretch of it would not go (`leaveIt()` in `js/play/finish.js`). Keys take turns by `dues()` in `js/play/keys.js`.
- **A reunion after a long break** (ADR 0013): `LONG_BREAK` in `js/play/progress.js` is how many days without the piano make one, and `longBreak()` there looks for the last day you played.
  - `knownFirst()` in `js/play/rehearsal.js` picks the tune that the sitting starts with: the one of yours that you played last.
  - `daySays()` in `js/play/day.js` has the words on the career sign.
- **The big piece of a place:** `big` in `js/content/venues.js`. The studio has the first part of Bach's Prelude in C.
  - `js/content/layers.js` makes the layers from the notes of the piece, and `layerOf(id)` puts one in a lesson. In `LAYERS`, `taught` are steps of lessons and `last` come after the lessons, with the piece itself at the end.
  - Its stop is between the lessons and the gig. A tap leads to the first layer you have not played (`rehearseBig()` in `js/play/rehearsal.js`).
  - `save.layers` keeps what is done (`layersAt()` in `js/play/progress.js`). The piece itself must be in time with the band, and need not be 85 percent right.
  - A second big piece needs its own entry in `LAYERS`, `big` in its place, and its layers in the lessons there.

## Tunes

- **How to write a tune:** the top of `js/content/tune.js`. A new tune that no lesson teaches goes in `js/content/songs.js`.
- **A tune with the soloist:** `solo` of the piece is the soloist's tune: you hear it, and it is not on the page. In the two lessons with the first chords the soloist plays the right hand and you the left (`duet`). The tunes of the open mic are in `js/content/duets.js`. `holds` are the beats where the soloist and the band wait (`js/play/feel.js`).
- **Swing, bars where the band plays and you answer, solos:** `swing`, `calls` and `jam` of a tune. Their rules are in `js/play/feel.js`.
  - Who plays the pairs of a swing tune even is told so (`EVEN` in `js/play/tale.js`), when it cost time. With the band, `settle()` in `js/play/lead.js` finds it: the notes between the beats came too soon next to those on the beats (`EARLIER`). When you lead, `evenPairs()` in `js/play/score.js` does.
- **The three stars:** `stars()` in `js/play/score.js`. Loud and soft and the pedal are shown beside them, and never cost one.
- **Loud and soft:** `js/play/touch.js` tells whether the tune was louder than the left hand, and loud and soft where `dyn` says so. While the left hand covers the tune, the last member who joined stops playing.
- **The pedal:** `pedal` of a tune prints its marks: `true` for every bar, or a list of beats. `js/play/pedal.js` hears the right pedal. A piano without a pedal is never marked down.
  - Who keeps the foot down through a third of the marks is told so, when nothing else is to fix (`MUDDY` in `js/play/tale.js`).
  - `needs: 'pedal'` on the lesson: the page after its tune says when it was played without the pedal (`unheard()` in `js/play/part.js`). The tune is yours all the same.
- **Clefs:** `lclef` and `rclef` of a tune, also with a small 8 under them (`treble8`, `bass8`).

## The sitting and the pages between parts

- **The sitting of today** (ADR 0013): `sitting()` in `js/play/rehearsal.js` makes it, out of the same parts as the warm-up and the lessons. `js/play/day.js` keeps it and says it in words.
  - What is next on the road is decided in one place: `nextUp()` in `js/play/progress.js`.
  - Before it comes at most one lesson from behind you, new there or left half done (`behind()`, with the line from `whyNow()`). After the first three, it comes only every other day.
  - `FULL` is how many parts a day has at most, and `LONG` how many seconds (`secondsOf()`). A lesson that is too long is cut after one of its steps, but never so that only one or two parts are left (`fitting()`).
  - `save.day` has the day, what each part is made of, which are done and where it goes on. `MAKE` makes a part again from that. A new kind of part needs an entry there, at the end, and in `DONE` in `day.js`.
  - `inDay()` says if a stop of the road is what the day is about. `countsToday()` takes a lesson that was learned outside the sitting into the day.
  - A sitting never brings more than one new player.
- **The page between two parts:** there is one, `signs()` in `js/play/rehearsal.js`: how the last part went (`told()`, `wentBy()` and `went()` in `js/play/part.js`), and what comes next.
  - A part of a tune, a drill or a reading line that went well has a tick and its name (ADR 0014). `lacks()` in `js/play/progress.js` says if it did, by `enough()`. If not, `tally()` in `js/play/tale.js` has the count of what is short, the notes before the time. Whole tunes and the rounds of a key always have their count.
  - It starts the next part by itself after `READ` seconds, or `GLANCE` when it has only the tick and the names. The ring on the button shows it.
  - It waits for you when there is something to fix (`toFix()`), on the first page, at the end, and before the whole song of a booking or a gig. It also waits where you pick the tune of a lesson (`choice` of the part).
  - A key at the top of the piano is the yellow button, and one at the bottom plays the last part again (`keyBetween()`).
  - Its words never run into the buttons: `fit()` makes them smaller, then fewer.
- **What is said of a whole tune or a gig:** `review()` in `js/play/tale.js`: what went well and what to work on, with the bar and the hand.
  - A chord that was given up keeps the notes that were missing (`g.gone`, set by `leftOut()` in `js/play/lead.js`). `aNote()` names the lowest of them with its hand. When half the chords for both hands or more miss all of one hand, `handGone()` says so first, and _One hand_ gives that hand. By microphone nothing of this is known.
  - Only the heads of the missing notes are pink then (`redden()` in `js/draw/sheet.js`), here and on the page between two parts.
  - A gig that was not enough also says how many notes it takes and which tune cost the most (`howItWas()` in `js/play/sets.js`). `save.lacks` keeps what it still needs, for the first screen.
  - _Fix this bit_ plays the bars that were named (`fixGig()` and `fixSong()` in `js/play/rehearsal.js`).
  - _Slower_ and _One hand_ change the next run only (`easier()` in `js/play/modes.js`). Such a run is practice, and no try.
- **What is said of a reading line, a note drill or a round by ear:** `heardSaid` in `js/play/finish.js`, `{head, lines}`, set with `tellHeard()` by `finishLine()`, `finishDrill()` and `finish()` in `js/play/ear.js`. The result has it over the stars (`put()` in `js/screens/cards.js`). On the page between two parts the count comes from `wentBy()` or `heardBy()`, and a new step or the slowest notes from `alsoThen()`. The microphone hears no wrong key, so by microphone the words say "heard" and never "right".
- **What is said of the rounds of a key:** `keyWords()` in `js/screens/cards.js`, from `grown` in `finish.js`. When the key did not grow and a round was not steady, the count comes first, with one thing to do.
- **Practice in the middle of a tune** (ADR 0005): `slip()` in `js/play/lead.js` stops the band, `STOPS` times in a run at most. The first times at a spot (`BACK`) the tune goes back a bar (`goBack()`), and the next time comes the stretch. `barsAround()` picks its bars, and `spotOf()` tells if the spot is an old one. A scale and the chords of a key have the practice at once, `LOOPS` times at most. `CLEAN` and `MOST` in `js/play/finish.js` say how often it goes round, and `stepUp()` in `lead.js` plays it at 80 percent of the speed. After a second round that went wrong there may be a word about how you sit, once in a run (`posture()` in `js/draw/hands.js`).
- **Nothing played:** whatever the band leads stops when a bar of your notes went by and you struck no key (`untouched()` in `js/play/lead.js`). A gig, a booking and the dream go on without you. A part with not one note right gets no praise (`js/play/tale.js`, and `overWords()` in `js/play/rehearsal.js`).
- **Who plays while you do** (ADR 0002): `js/play/react.js`. While the band leads, a member rests after two weak bars in a row (`WEAK`), in which at least half of your notes were slips, and is back after one clean bar. The last who joined rests first, and the drummer always keeps the beat. `barOver()` judges each bar one bar later, as its last notes may still come in late.
  - After four clean bars in a row (`MORE`) the bass walks, and the snare has a fill in every fourth bar (`more()` in `js/play/ladder.js`).
  - After the band stopped and the tune goes back, one of them still rests (`thinner()`).
  - Where you lead a tune, three notes in a row with a wrong key (`LOST`) send one to rest, and four notes in time (`BACK`) bring them back.
  - `reacts()` says where none of this is so: a stretch, a reading line, the rounds of a scale, the dream and the finale, among others. At a gig and a booking it is so. The tape of the studio keeps the whole band, and the stars do not change.
- **The words while you play** (ADR 0002): `say()` in `js/draw/stage.js` is always read out by a screen reader, and written on the screen only while the music waits for you. When you lead and stop to think, it says where the note sits, then its name, then it lights the key (`waitForYou()` in `js/play/run.js`). When both hands miss a key, it names the keys of each hand, and every lit key you still need has its finger (`fingersOf()` there). `scene()` there has the rule for when nothing is written.

## How a run is judged

- **Stars:** `tellApart()` in `js/play/score.js` counts notes and timing for the result. When the band leads, the timing star is the share of the notes in time. When you lead, it is how even your steps are, and a pause to think costs nothing.
- **In time:** `js/play/lead.js` decides (`offBeat()`, `outOfTime()`, `early()`). In time is a fifth of a beat to each side of your usual place (`TIGHT`), never less than 90 milliseconds (`FLOOR`). The most it can be goes by the newest open place (`CEIL`): 150 milliseconds in the garage, 135 at the open mic, 120 on the local bar tour, and 105 from the studio on. A right note further off is still right, but out of time.
- **A piano that is late:** your usual place is the middle of how late your notes came, up to 250 milliseconds (`WAY`), as a piano without wires is always late by the same bit. `save.lag` keeps it for each device, and `settle()` looks at every note once more with it at the end of a run. `tellLag()` says it once, from 80 milliseconds on.
- **Slowing down or speeding up:** a run says something about the piano only when it is as late at its end as at its start (`DRIFT`). Otherwise the player is told (`drifted()` in `js/play/tale.js`). Three notes in a row, each well before its time, is getting ahead of the band (`follow()`), and the result names the bar.
- **An octave that a small hand can't reach:** `wide: true` on a tune, so far the two of the Moonlight lesson. The low note of a left-hand octave is then enough, and the upper one may still come, or not. `lacking()` in `js/music.js` says which notes of a chord are still to play, for every place that judges one. All other chords need all their notes.
- **Two hands:** the middle of the two counts. From 150 milliseconds apart (`TORN`) the note is out of time. Hands that are usually 70 or more apart, or notes usually 60 or more off (`WOBBLE`), are said on the result and cost no star.

## The rehearsal

- **The warm-up:** `plan()` in `js/play/rehearsal.js`. It ends with a choice of two tunes you know.
- **What it may ask for** (ADR 0008): the list under that name in `js/play/progress.js`, each with the piece of the lesson that teaches it. How far a scale or the chords of a key go is in `js/play/known.js`, and `turn()` in `js/play/keys.js` asks it for the rehearsal, the chase and the sprint.
- **What the rehearsal shows:** `kindOpen()`, `lineOpen()`, `earOpen()` and `keyOpen()` in `js/play/progress.js`.
- **What it says before a piece:** `js/play/why.js`, in two short lines: what you do and why.
- **The songbook:** `songs()` in `js/screens/rehearse.js` puts every piece in a group. A piece is there once the lesson that teaches it is behind you (`taughtAt()` in `js/content/asks.js`), and once its key, its time, its note lengths, both hands and the pedal were in a lesson (`asks()`). One that no lesson has needs an entry in `AFTER` there. Tests tell when an entry is missing.
- **The wheel of keys:** `keyPage()` in `js/screens/rehearse.js`, opened from the profile (`openKey()`).
- **How hard the reading lines get:** `STEPS` in `js/content/reading.js`. The `name` of a step is what the result calls it when it is new. The hand position goes up on its own, and waits for the lesson with the scale of the next one (`readOn()` in `js/play/progress.js`).
- **Real tunes to read unseen:** `js/content/unseen.js`, each with its printed source and an `id` that stays with it.
- **Tunes to play back by ear:** `EARS` in `js/content/ear.js`. `er(i)` in a lesson is a round of four in hand position `i`. The round is in `js/play/ear.js`.
- **The rounds of a scale:** the ladder is `js/play/ladder.js`, and keys that grow over days are `js/play/keys.js`. A key has five levels (`LEVELS`): one steady round brings a new key to its first, and three on a new day (`NEED`) bring it one further. The hand changes with the level: right, left, right, left, then both. `FADE` there is the key level from which finger numbers stand only at the first note and where the thumb crosses.
- **What changes from round to round:** `CHANGES` in `js/play/change.js`, with `fits` for when one is left out. What it asks in words (`ASKS`) and its weather over the stage are in `js/draw/stage.js`.
- **What the chords of a key ask for:** `STEPS` in `js/content/scales.js`, one entry for each key level.
- **A tune after a scale** (ADR 0012): `js/content/aftertune.js`, at the end of `MAJOR` or `MINOR`, with its source. `inKey()` moves it to the key and hand of the scale. It is played once, and nothing in it is held against the scale (`js/play/after.js`). None follows a scale in a lesson.

## Places, gigs and the band

- **A place:** add it at the end of `VENUE` in `js/content/venues.js`. Draw it in `drawing/places.mjs`, put its name in the list of rooms in `drawing/make.mjs`, and in the list of guests if a crowd comes, and add its picture, its colours and where everybody stands in `js/draw/places.js`.
- **What a place is about:** `topics` of the place, one or two things in a few words.
- **The kind of a gig:** `kind` of the place, one of `EVENT`. `gig` is always three tunes to choose from (`js/screens/setlist.js`), and `set` of the kind says how many you play. From the open mic on, each of the three is for both hands and asks for what the place teaches, so that no choice goes round it. `ITEMS` in `js/play/sets.js` puts the evening together.
- **What a gig waits for** (ADR 0004): `js/play/progress.js`. A tap on a gig that waits lists what is missing, with a way to each (`js/screens/needs.js`).
- **The refresher before a gig:** `REFRESH` in `js/content/refresh.js`, one entry for each place. `refresh()` in `js/play/rehearsal.js` puts it before the gig. From the open mic on, a lesson that was never opened is taught first. You can skip it all. Before the send-off, `hardest()` there picks the part of your tune with the most slips.
- **The opening of a gig:** `js/scenes/openings.js`, one small function for each place, in the order of `VENUE`. For a new place add one at the end of `OPENINGS`. It plays in full the first time, and after that only its last beat.
- **The recording:** `js/play/tape.js` keeps the last take while the game is open, and plays it back.
- **Who is in the band:** `MEMBERS` in `js/content/members.js`. What brings each one is in `js/play/progress.js` (`dotsOf`) and `proved()` in `js/play/finish.js`. Their drawings are put together in `ART` in `js/draw/people.js`.
- **The instruments of the soloist:** `WON` in `js/content/soloist.js`. The gigs from the send-off on bring the violin, the sax and the cello, and Vienna brings none. They are instruments and not more players, as the stage has four places. Nothing more is saved: it goes by the places that are open.
- **Your own song:** `js/play/write.js` is where you write it, two bars at a time: four picks, each from three cards (`choices()` in `js/content/own.js`). `GOES` says which chords may follow which, and `STYLE` turns the song into a piece for each city. A tap on two bars that are written changes only those: `choices()` with `change` keeps their chords and fits the tune to the notes on both sides. What you write is in `save.draft` at every step, and only "Keep it" puts it in `save.song`, which is the one the gigs ask for.

## The story

- **New, or the dream** (ADR 0011): the first page is `js/screens/first-run.js`. Who gets lost in the dream is offered lesson 1 (`js/play/offer.js`).
- **The dream:** its parts, which one comes next, and where each result puts you are in `js/play/placing.js`. `js/play/theme.js` plays the orchestra's theme. `changed()` in `js/play/dream.js` has the card after waking up.
- **The road after the dream:** `js/scenes/placed.js`. The van drives from the place you were at to the last open one (`woke()` in `js/play/dream.js`). The map is in `js/scenes/map.js`.
- **The hall and the finale:** `HALL` in `js/content/venues.js` is the one place without lessons: the last concert, then `js/play/finale.js`.

## Bookings and the shop

- **A song of the bookings:** at the end of `js/content/bookings.js`, with its style, its level and the places it suits. `parts` cuts it into verse, chorus and so on for the lesson before it. `fingered()` in `js/content/findfingers.js` gives that lesson a finger for every note.
- **How they are dealt:** `js/play/bookings.js`, with no tune twice until all were played. `FEE` says what each level pays.
- **What opens one** (ADR 0004): `opens` of a tune is the place your career must have reached, and `gear` a thing from the shop. A better thing from the same shelf does too: `enough()` in `js/play/shop.js` goes by `pays`. The last card of the list shows the next one that is closed.
- **What playing pays:** `payFor()` in `js/play/shop.js`, for bookings and for the gigs of your career.
  - The share of notes right first time says how much of the fee you get, in four steps (`STEPS`). Each star is a tip of a quarter of the fee. Under a quarter of the notes right pays nothing.
  - A gig pays when it is passed: `FEE` in `js/play/sets.js`. Played again, a gig or a booking pays only what it is better than before (`save.paid`).
- **A place for bookings:** its name in `BOOKED` in `js/content/venues.js`, its drawing in `drawing/bookings.mjs`, its name in the list of bookings rooms in `drawing/make.mjs`, its colours in `DAY` in `js/draw/places.js`.
- **Something for the shop:** `js/content/shop.js`. `pays` of a thing is how much more every booking pays while it is in use. It is a share and no sum, so that an easy tune with everything from the shop still pays far less than a hard one. A `prize` is not for sale: it is won with the gig of the concert hall.
- **The list and the shop:** `js/screens/bookings.js`.

## The chase

ADR 0009 says why it is there. It is a game beside the others, with a page, a clock and rules of its own.

- **A run:** opened by `openChase()` in `js/chase/chase.js`, with the options of `begin()` in `js/chase/run.js`. All chance of the route is `run.rnd()`. Times are kept in beats. The arrow out of a free run ends it (`endRun()`), so its metres, rounds and coins count, and a second tap leaves the chase.
- **What a run practises:** `run.focus` is scales, chords, reading, or a mix of all three. `route.js` says what comes when, and `key.js` picks the one key of a run. The notes are made in `inkey.js` from `js/content/scales.js`.
- **A new obstacle:** a file in `js/chase/kinds/` and a line in `list.js` there. It calls `rush(run, it)` in `moves.js` when there is nothing more to do for it.
  - The ramp is `kinds/leap.js`: the scale of the key, which a run for scales plays up to the whole octave. The third ramp for the scale and every second one after it are without the band (`ramp()` in `inkey.js` says which, and `away()` of the ramp when it is silent). Your place then goes by your own first note.
  - A wall takes chord 1, 4 or 5 the way the player has already done it steadily (`WAYS` in `inkey.js`). After the changes, eight walls carry the chords of a real tune (`walltune.js`).
  - The tunnel is `kinds/tunnel.js`, with its rules in `ear.js`. It comes once your warm-up has a tune by ear.
- **What the signs say:** `deck.js` says what the lanes ask for, and `reads.js` takes the notes from what you read. `signs.js` draws a sign. `reading.js` keeps how you read each note, and `save.chase.slow` has up to three that stand out. `tunes.js` spells a tune you know.
- **Being right:** a sign that takes you into a free lane solves that obstacle, and `rush()` takes you past it. So `run.p` is the beat, for all that goes with the music, and `run.d` is the road under you, for the scenery and the metres.
- **From reading to knowing:** what you played clean on a ramp or a wall is known for the rest of the run (`known.js`). Its next sign has an empty place for each note, and a wrong key brings the notes back.
- **The van, the boost and the band:** `van.js` has the numbers for how the van gains and drops back (`run.gap`), and the run is over when it has you. A swerve or a wall right on the beat is a boost. The band comes in with clean passes in a row (`band.js`), and `beat.js` says what it plays.
- **What it counts for:** `practice.js` counts the clean rounds, and `ride()` in `js/play/keys.js` writes them down by the rule of the rehearsal. The walls of a tune are no round. The walls ask for the chords as you know them, so the last round of a new key level has to come from the rehearsal.
- **The route of the day:** `daily.js`. It is the first run of a day, in the warm-up (`ride()` in `js/play/rehearsal.js`) or from the sign, and is tried once.
- **Its pay:** `coins.js`, a coin for every 250 metres, up to 15 a day (ADR 0003). It pays nothing before the first gig.
- **Its picture:** a list of layers (`picture/layers.js`), drawn with the helpers of `picture/view.js`. The things are pictures from `drawing/chase.mjs`, stood on the road by `put()` in `picture/sprites.js`.
- **The rest:** whatever only wants to know what happens in a run listens with `on()` (`bus.js` lists the events) and has its line in `features.js`. The small signs at the lower edge are in `hud.js`, the page after a run in `end.js`, the story in `story.js`.
- **The sprint:** _Race your ghost_ on the page before a run. The rules are in `js/chase/sprint-rules.js`, the page in `sprint.js`, the ghost in `picture/ghost.js`. `save.chase.ghost` has your best for each key and hand. A new best counts for its key as a run of the chase does, and pays nothing.

## Songs from your own files

- **Reading the file:** `js/content/musicxml.js` turns a MusicXML file (`.mxl`, `.musicxml`) into a tune. Repeats are written out. Grace notes, words, loudness and pedal are left out.
- **Keeping it:** `js/content/added.js`, in the browser under `band-game-songs`. Nothing is sent anywhere.
- **Its road:** `js/content/path.js` finds the stops in the notes, `js/screens/home.js` draws the road, and `learnStop()` in `js/play/rehearsal.js` plays a stop. `save.parts` keeps the rounds by the names from `rounds()`. No other tune is played there.
- **Its fingers:** `js/content/findfingers.js` works out a finger for every note, unless the file has them.
- **Its band:** strings and nobody else, as the file names no chords and no style. `js/content/strings.js` reads them from the notes, and `bow()` in `js/sound.js` plays them.

## The music on the page

ADR 0001 says why it stands still.

- **How it is printed:** `js/draw/engrave.js` turns a tune into a page and knows nothing about the game. `js/draw/sheet.js` puts that page on the screen and marks it while you play. Reading lines and drills have no band, so there the music has the whole screen (`bare`).
- **The count-in:** `countIn()` in `js/play/lead.js`. It starts on a bar line (`countFrom()`), and `countAloud()` shows the beat of the bar, so a pickup comes in where its beat would be counted. When the soloist starts before you, the count goes on up to your first note, and no note is marked until then (`clockMark()`).
- **Where you are:** `here()` in `js/draw/sheet.js`, told once a frame by `inBar()` in `js/play/lead.js`.
- **Half a chord:** while the music waits for the rest of it, the notes that are down already have the colour of a played note (`downs()` in `js/draw/sheet.js`).
- **The next line:** `lineAt()` in `js/draw/sheet.js`. At least two lines show wherever they can be read. `twins()` are the copies for the next round of a scale.
- **The keyboard with the keys to press:** `beside()` in `js/draw/stage.js`. It never lies on the next line, as you read ahead there. In a solo it lies over the empty upper staff.
- **Too early, too late:** `offTime()` in `js/draw/sheet.js` draws the red mark, on the left of a note that came too early and on the right of one that came too late.
- **The wrong key you struck:** `js/draw/ghost.js` puts it beside the note that was due, for a second and a half. `strayed()` in `js/draw/sheet.js` says when: not in a gig, the dream or the finale.

## Screens, piano and sound

- **The first screen** (ADR 0013): `js/screens/front.js`. `enter()` says where a tap leads, and `daySays()` in `js/play/day.js` has the line of the career sign.
- **The ways from the first screen:** `js/screens/ways.js`, one short animation into each of the three. A tap ends it, and after the first time each is quicker.
- **The roads and the profile:** `js/screens/home.js`.
- **The music of the first screen:** `js/screens/lounge.js`. `BARS` has the notes and `SOFT` says how loud it is.
- **The switches of all sounds:** the music (`save.still`), the sounds of the scenes (`save.quiet`), and your piano in the app (`save.mute`).
- **Connecting a piano:** `js/screens/first-run.js` says the three ways to play: a keyboard by cable or Bluetooth, the microphone, or the screen. When a try fails there, the page itself says what to check (`head()`), and `trouble` in `js/piano/input.js` says what went wrong. Everywhere else `tell()` in `js/draw/stage.js` says it over the game.
- **A keyboard that drops out:** the run waits in the pause, and after a key it counts in from the same bar. `to.pianoLost`, `to.pianoBack` and `findKeys()` in `js/screens/pause.js`, called from `js/piano/input.js`. A gig, a booking, the dream and a part that is being shown stop as before, and so does a run by microphone.
- **The keyboard on the screen:** `js/piano/screen.js`, only to try the game. Its keys go the same way as MIDI (`pressed()` in `js/piano/input.js`). The chase and the sprint want a real one.
- **A new version on a phone that has the game open:** `js/screens/fresh.js` loads it on the first screen or on the road.

## Pictures

ADR 0010 says why they are drawn by code.

- **All pictures:** change a drawing in `drawing/`, then `node drawing/make.mjs` makes all of `art/` and `js/draw/parts.js` again. `rooms`, `people`, `looks`, `bookings` or `chase` after it makes only those.
- **Clothes and pianos:** other drawings of the same parts (`drawing/clothes.mjs`, `drawing/uprights.mjs`). A piano is drawn twice: upright, and as a grand for the concert hall.
- **The scenes:** `js/scenes/`. `pen.js` draws the props in the line of the pictures.

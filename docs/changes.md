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
  - A tune that is long for one day can come in two halves: its first half is a step of its own before the whole tune, so that a day can end between them. So far only the carol in E minor does.
    - The first half has `half: true` and its own `parts`. The whole tune then has only the parts that are new, and the first half stands in `KNOWN` in `tests/content.test.js`.
    - The first half is not in the songbook and never comes back (`mayComeBack()` in `js/play/progress.js`), as the whole tune does both.
  - The step before the tune practises the hardest thing in it.
  - After hands together, no more than two lessons in a row are for one hand.
- **The show at the start of a lesson:** `SHOWS` in `js/content/shows.js`, one entry for a lesson, by the id of its first step. The top of the file says how to write one. `js/draw/show.js` draws it and `js/play/copy.js` plays it. The lamp shows it again. A lesson without an entry starts with its tune, its intro or its bit.
- **The whole tune at the start of a new lesson:** right after the show, `whole()` in `js/play/copy.js` plays the tune of the lesson with your band, at its printed speed, while its page is up. Any key or tap ends it.
  - It stops at the last bar line before 30 seconds (`LONG`, to tune by playing). `whole: 4` of a lesson asks for fewer bars, as in lesson 1.
  - It is left out once the first part was played, where the tune is still to pick, and for a tune with bars that the band plays alone or that you make up.
- **What a lesson says before its first notes:** `intro` of the lesson, a few short steps, each with a line (`say`) and the key that ends it (`press`). The picture is the hand (`keys`, with `left`), music over the keyboard (`page`), the keyboard alone (`look`), or how to sit (`sit`, only in lesson 1). With `page` and `keys` both are there, as in the show. `tell()` in `js/play/copy.js` shows them. `steps` are the keys on the way to the last one: the hand plays them, and they are no wrong keys. A wrong key counts for nothing: the hint has the words of the drills, from `js/play/hint.js`.
  - The right key counts in any octave. `spot: true` is for the step of lesson 1 that shows where middle C is, and for no other: another C goes on too, but first a line says where middle C is on a full piano (`elsewhere()` in `js/play/copy.js`). It stays for 2.5 seconds (`READ`, to tune by playing). The key is not called wrong, as a small keyboard may be set to another octave. By microphone there is no such line, as it does not know the octave for sure.
  - `foot: true` in place of `press`: the step waits for the right pedal, and has a button for a piano without one (`footless` in the save). By microphone and on the keyboard on the screen it is left out. `without` is what a step says there in place of `say`, and to who has no pedal.
  - `foot: 'hear'` plays two chords twice, once with the pedal held too long and once with a clean change, and asks which was clean. After a wrong pick both come once more with their names and the foot. Nothing is counted. It needs no pedal, so it is there by microphone too.
  - `foot: 'beat'` is the foot alone with the drummer: up on beat 1, down just after. Four bars in time lead on, and so do eight bars of any kind. It is left out where no pedal can be heard, and for who has none. The numbers are in `js/play/copy.js` (`LIFTS`, `BARS`, `NEAR`), to tune by playing. `footSvg()` in `js/draw/art.js` draws the foot.
  - What is new is explained here, with its picture and its key.
  - Three fields let you feel a thing before its sign is shown, at 70 beats a minute. `pulse: 4` ends after so many presses in time with the drummer. `hold: 2` wants the key down for so many beats, and goes on after three short tries. `echo: ['1 1 2', '1 .5 .5 2']` has one bar of four beats for each turn: the drummer plays it, you play it back, and a wrong one comes once more.
    - How near to the beat a press has to be is in `js/play/copy.js` (`ON` and `ECHO`), to tune by playing.
    - `bpm` beside them is the speed of the step. `swing: true` beside `echo` plays the pairs long and short. In each pair you play, the first note has to last 1.3 times as long as the second (`LONGER` in `js/play/score.js`). Even pairs bring the words of `EVEN` in `js/play/tale.js`, and the bar comes once more.
    - By microphone such a step ends at the first right note, and says `without` if it has that. Before an `echo` the drums alone play one bar of it there (`given()`).
    - So far lessons 2 and 4 have them, and the two that start off-beat rhythm and swing. Other lessons about rhythm can get them later, one place at a time.
  - `after: true` on a step: it waits until the first part of the tune was played. At most three steps of a lesson in the garage come before that part. What its notes need is explained in them or in the show, and the rest waits.
- **The first part of the tune before the drill** (ADR 0014): a lesson with `after` in its intro has it, and so far only the garage does. `leadOf()` in `js/play/rehearsal.js` finds that part, `stepsLeft()` puts it first, and `copy()` in `js/play/copy.js` leads into it without a page between.
  - Once the drill was played, all parts stand together before their tune.
  - A lesson without `after` has its whole intro, the bit and the drill first.
  - `soon: false` on a lesson: that part does not have the new thing yet, and the page before it says so (`ofNew()` in `js/play/why.js`).
- **The bit to hear, copy and read:** after the intro the game plays a short bit, you find it by ear, then you read the same notes (`js/play/copy.js`). `js/content/hear.js` picks the bit from the first piece. `hear: {part, from, n}` in the lesson picks another. The bit has the dots and arcs of its notes (`cut()`), and a note with a dot sounds half as long. An arc over only one note of the bit is left out.
  - In the first lessons (`SHOWN` in `js/play/copy.js`) a hand shows the keys and fingers while you listen and find the bit. After those you see only the key it starts on, and the hand comes under the staff when you read (`read()`), or after a second miss by ear (`stuck()`).
- **The parts before the tune:** `parts` of the tune (`js/content/sections.js`), as long as ADR 0014 says, each with one line over it. A test tells when a tune has none.
  - The line is one cue for the hand (ADR 0014), in under 110 letters. It is true for the notes and fingers of its part, and never lists the notes. It can name one note or finger.
  - Two parts in a row never have the same cue, and a cue does not repeat what the intro of its lesson said. For how you sit it has the words of `posture()` in `js/draw/hands.js`.
  - So far only the garage, the chords of Oh! Susanna and the Blue Danube have cues on every part. In the other tunes from the open mic on most lines are still the old ones, which say what a part takes from the steps before. Some of them are the only place that explains a sign or a word: such a line stays until a step of the intro explains it.
  - No bar is new in the whole tune: each is in a part, or sounds the same as one that is (`sounds()` in `js/content/sections.js`). A bar that an earlier tune taught in its parts needs none here, as the first line of Ode to Joy in lesson 7 (`KNOWN` in `tests/content.test.js`). The tunes where that is not so yet are in the list `UNCUT` in `tests/content.test.js`, which only gets shorter.
  - A part ends where the notes that lead into the next part begin. A note that is held longer sounds on to the bar line, and is printed as long as in the whole tune (`ring` in `sections()`).
  - `buildUp()` in `js/play/rehearsal.js` makes them, and they stand in front of the tune. After a part, `growing()` puts in the piece so far, and `joint` of it is the beat where its newest part begins.
  - The last two entries of a part say which hand plays all of it, and for how many bars the other hand joins. `sections()` makes `joins` of it, the beat until which both hands are yours, and `mine()` in `js/music.js` goes by it. Right after such a part comes one over the same bars for both hands. In the open mic every tune for both hands has the two.
  - A part for the left hand alone has only the bars where its note or chord changes. So far that is so in Jingle Bells, Ode to Joy, the first version of When the Saints and Frère Jacques.
  - The hand of a part can also be `'1'`: both hands, but only what begins on beat 1 of a bar. `mine()` gives those notes to you and the rest to the band, and `sheet()` in `js/draw/engrave.js` prints the rest faint. It stands right after the left hand alone, over the same bars. Frère Jacques has none, as both hands move on each beat of those bars.
  - In a part for one hand or for beat 1 the band plays your other notes louder than in a whole tune (`DUET` in `js/play/band.js`).
  - `together()` in `js/play/lead.js` starts the piece so far with a rest at that beat (`takeRest()`), and `speedUp()` in `js/play/finish.js` starts the round without it. By microphone, when you lead, and when it comes once more with the hand, there is no rest.
  - When only the tune is left, they are behind the button "Its parts first".
  - Until the tune was played to its end once, it and its parts go at the first share of `PACE`.
- **A choice of tune** (ADR 0008): `or` on the last tune of a lesson is the other tune, written out there with its own `parts`. The page shows the first one first. Lessons 3, 15 and 16 have a choice.
  - A lesson can have one only when no later lesson and no part of the dream uses its tune, and not when it has two tunes to play.
  - A gig may use a tune of a choice when its rehearsal teaches the one the player did not pick. The gig of the garage has both tunes of lesson 3. `refresh()` in `js/play/rehearsal.js` teaches such a tune in all its parts, in any place, until it was played to its end once.
  - Both tunes use the new thing, and ask for nothing that no lesson up to this one taught. What the lesson says before the pick (`intro`, `why` of the drill) names both or none, and holds for both.
  - The player picks on the page before the first part (`choosing()` in `js/play/rehearsal.js`). That page waits, and _Another tune_ changes the parts that follow (`putIn()`). In lesson 3 that part comes before the drill, so the page is the start of the lesson too, and says what is new in it. With the first part the pick stands.
  - `save.picked` keeps it by the ids of the tunes. `stepsOf()` in `js/content/lessons.js` has the steps with the picked tune, and `allOf()` every piece of the lesson. In `js/play/progress.js` `tuneOf()` is the picked tune, and `tunesOf()` both.
  - The other tune is in the songbook once the lesson is behind the player, and is never asked for.
- **One tune with three left hands:** `FACES` in `js/content/studio.js`, so far only Ode to Joy, with whole, broken and rocking chords. Right after `odeRock` the player hears them on three cards and plays one with the band. No pick is wrong, and the words before it name all three or none.
  - `facesPart()` in `js/play/rehearsal.js` makes the page, and `stepsLeft()` puts it after the tune that has `face`. It is a part and no step, so the list of lessons does not change.
  - The page stays after a run, with the other two still there, and _Skip_ goes on.
  - It is not judged (ADR 0003): `finishFace()` in `js/play/finish.js` says only which one it was. `save.face` keeps the last pick, and nothing else is saved.
  - The two other versions are in `ALL`, and not in the songbook.
- **How a part is taught:** `js/play/teach.js`, on a strip over the music and without a tap. The hand plays the part (`follow()` in `js/draw/fingering.js`), your first note or five seconds (`WAIT`) begin it, then it goes at your own pace, then in time with the band. The two lines after one that did not go well, and how weak a part must be to come once more (`WEAK`), are in `js/play/tale.js`.
  - A part with the right notes and less than half of them in time comes once more too (`SHAKY` there). Its line is about the beat: play with the click, wait for it, or count out loud. Who got ahead of the band, slowed down or played the pairs of a swing tune even is told that instead.
  - That second go has a click on every beat (`CLEAR` in `js/play/lead.js`), also with a drummer, and larger dots over the bar. `playAgain()` in `js/play/rehearsal.js` asks for it with `flow.beat`, and the run keeps it as `g.beat`.
  - It is once only: after the second go the next part follows, however it went. By microphone, and where you lead, no time is measured, so there it never happens.
- **Finger numbers:** a tune names its own (`f`, `rf` or `pos`, see `js/content/tune.js`), from a printed source. For the others `js/content/fingers.js` works them out: a text for the single notes, and `chord()` for notes struck together. Where that text has the top note of a two-note chord in the right hand, it is the finger that `chord()` gives. The parts of a tune print them all, the whole tune only where the hand moves or skips a key.
- **Letters under the notes:** `lettersFor()` in `js/play/progress.js`. Your level sets them, and there is no setting: beside the finger numbers in the garage, after the note is played in the open mic, none after that. Reading lines and the dream never show one before you play.
- **How fast a new tune goes:** `PACE` in `js/play/modes.js`, shares of the printed speed. It goes up when no more than one note in ten went wrong (ADR 0007). The parts of a song have a slow round first (`speedUp()` in `js/play/finish.js`). `save.pace` keeps both.
  - At a gig a tune goes at the same share (`gigPace()` there). A gig makes no tune faster. A tune of the open mic has the speed of the lesson tune it is made from (`like` in `js/content/duets.js`). Your own song, the scale of the audition, a booking, the dream and the finale go at the printed speed.
- **The button for a faster speed** ("138 to 150"): `more` in `put()` in `js/screens/cards.js`. It shows after a tune with the band that went well with at most one slip in ten notes (`well()` in `js/play/modes.js`, ADR 0007), when the level of its key allows more than the speed you play at (`lifted()` in `js/play/keys.js`). It is never the yellow button: that stays Next, or Again when nothing comes next.
- **When a lesson is learned** (ADR 0006): `learned()` in `js/play/progress.js`.
  - `RIGHT` and `STEADY` in `js/play/score.js` are the one place for the 85 and the 80 percent. The run must be with the band, and no slower than the first share of `PACE`. A run that is slower for this once (_Slower_, on the result or in the pause) is practice and does not count.
  - `save.mine` keeps the ids of the tunes that are yours, and nothing takes one away.
  - The notes star alone makes a tune played through: `save.through` keeps that, as 1 by microphone and 2 on a keyboard, and `ready()` lets the road go on. `needsTime()` is true for the second, which still comes back for the timing.
  - The two tries in a sitting: `tried()` in `js/play/part.js` counts them, and `verdict()` in `js/play/tale.js` has the words. After the first, the worst bars go slowly and then all of it.
- **When a new tune comes back** (ADR 0007): `WAITS` in `js/play/progress.js`: the day after, a week after that, and a month after that. The sitting and the warm-up open with it (`comeBack()` in `js/play/rehearsal.js`).
  - When it does not go well, it comes once more the day after, and stays learned (`keepComing()`). The page says what fell short, the notes or the time, and how many are enough (`cameBack()` in `js/play/part.js`).
  - The order is in `duesBack()` in `js/play/progress.js`: a tune that is not yours yet, then the newest in its first wait, then the week and the month, the one that waited longest first. `SINCE` in `js/play/rehearsal.js` has the words for how long ago it was.
  - A sitting has room for two (`RETURNS` in `js/play/rehearsal.js`), and for three when the road holds only a gig, a song or the last of the big piece. The first opens the day, and the others go between two steps of the lesson (`alsoBack()` and `putBetween()` there). No tune comes twice in a day, and no other version of one. The warm-up has one.
  - Once a fuller version of a tune is yours, the earlier ones stop coming back, when they ask for no other hand (`endOthers()` in `js/play/progress.js`). The page before such a tune has its longer name where there are more versions (`fullName()` in `js/content/pieces.js`).
  - The bars that went wrong do not come once more on the same day when the tune is still yours (`held` in `js/play/part.js`, `later()` in `js/play/rehearsal.js`).
  - Only the tune that the next day begins with is promised, so a page says "tomorrow" only when `comesTomorrow()` in `js/play/progress.js` says so, and else "another day". While the music waits no day is named (`leaveIt()` in `js/play/finish.js`). Bars that were left after a round without a slip count as right once (`leftIt()` in `js/play/part.js`).
  - A tune that is not yours yet comes back every day, one each day, and several take turns: first those whose notes were not right, then those played through on a keyboard (`comesDaily()`). One with a stretch that would not go starts with that stretch, slowly.
  - One that was missed on two days (`STUCK` in `js/play/progress.js`, counted in `save.missed`) starts with an easier run on the third: slower, or for a tune with both hands one hand alone, and the other hand the next day (`easyFirst()` in `js/play/rehearsal.js`). That run is practice and no try, and the whole tune follows. Where a stretch would not go, that stretch comes first in its place.
  - On such a day the lesson of each missed tune is passed over (`lessonNow()` in `js/play/progress.js`), so the day also has something new. With only such lessons left, another of their tunes comes after the first. The career sign names both, in the order they come (`daySays()` in `js/play/day.js`).
  - Each return that holds makes the arrangement of that tune richer, for good (ADR 0003): a roll in every fourth bar, then a walking bass, then the guitar between the beats. `save.held` counts them, 0 to 3 (`keepComing()`), and the run of the return has already what it is about to earn (`heldNow()` in `js/play/progress.js`). `earned()` in `js/play/ladder.js` plays it, at `SOFTER` of the loudness in a scale, and only with the players you have.
    - `newIn()` in `js/play/rehearsal.js` has the line on the page before it, once the player it needs is in the band.
    - Left out by microphone, in the dream and the finale, in what you practise slowly, and in a tune with a groove of its own or a beat that needs the plain band (`canGrow()` in `js/play/progress.js`).
  - _You, the first time_ plays the first whole run of the tune, slips and all, with the band as it was. It is there after a run that had more notes right than that one, when the tune is yours and comes back after a week or a month (`firstRun()` in `js/play/finish.js`). It is on the page between two parts and on the result. The only number with it is how long ago it was, and when today was not better nothing is said (ADR 0003). By microphone it is not there.
    - `keepFirst()` in `js/play/recorder.js` keeps the run in `save.firsts`, when at least half of its notes were right. A run where the band stopped and went back is kept as one, without its stops. A tune of more than `MOST` notes is not kept, nor one that was played to its end before.
    - Of two devices the earlier run counts, whole (`join()` in `js/sync.js`). When the browser is full, `store()` in `js/state.js` drops all first runs to make room.
  - A song you added never comes back by itself.
  - Nor does a scale, the chords of a key or a drill that goes round (`mayComeBack()`), also when a stretch of it would not go (`leaveIt()` in `js/play/finish.js`). Keys take turns by `dues()` in `js/play/keys.js`.
- **A reunion after a long break** (ADR 0013): `LONG_BREAK` in `js/play/progress.js` is how many days without the piano make one, and `longBreak()` there looks for the last day you played.
  - From `LONGER` days on, in the same file, the sitting has no round of keys (`longerBreak()`, asked by `newDay()` and `countsToday()` in `js/play/rehearsal.js`). The road gets no more parts for it, so the day is shorter.
  - `reunion()` in `js/play/rehearsal.js` has the words on the page of its first tune.
  - `knownFirst()` in `js/play/rehearsal.js` picks the tune that the sitting starts with: the one of yours that came back and held most often (`returned()`), and of those alike the one from the earliest lesson. The tune of your last lesson only when there is no other.
  - How that tune goes is not counted: `light` in `js/play/part.js`. Its page has no number (`went()`), its bars do not come once more (`later()` in `js/play/rehearsal.js`), and it does not come back for a run that did not go well, nor for a stretch of it that would not go (`finishTune()` and `leaveIt()` in `js/play/finish.js`).
  - `daySays()` in `js/play/day.js` has the words on the career sign.
- **The big piece of a place:** `big` in `js/content/venues.js`. The studio has the first part of Bach's Prelude in C.
  - `js/content/layers.js` makes the layers from the notes of the piece, and `layerOf(id)` puts one in a lesson. In `LAYERS`, `taught` are steps of lessons and `last` come after the lessons, with the piece itself at the end.
  - Its stop is between the lessons and the gig. A tap leads to the first layer you have not played (`rehearseBig()` in `js/play/rehearsal.js`).
  - `save.layers` keeps what is done (`layersAt()` in `js/play/progress.js`). The piece itself must be in time with the band, and need not be 85 percent right.
  - A second big piece needs its own entry in `LAYERS`, `big` in its place, and its layers in the lessons there.

## Tunes

- **How to write a tune:** the top of `js/content/tune.js`. A new tune that no lesson teaches goes in `js/content/songs.js`.
- **A tune with the soloist:** `solo` of the piece is the soloist's tune: you hear it, and it is not on the page. In the two lessons with the first chords the soloist plays the right hand and you the left (`duet`). The tunes of the open mic are in `js/content/duets.js`. `holds` are the beats where the soloist and the band wait (`js/play/feel.js`).
- **Swing, bars where the band plays and you answer, solos:** `swing`, `calls` and `jam` of a tune. Their rules are in `js/play/feel.js`. The lessons on the left hand, the dot and the blues scale each have a step with `calls`. Such a step has no `parts`, as the band plays each bar first, and the last bar is always yours.
  - What is said of a solo you made up: `aboutSolo()` in `js/play/solo.js`, one true line from the keys you struck in it (`g.made`), and not the same one twice in a row. `review()` in `js/play/tale.js` puts it after the words about the printed notes. It costs no star and never decides if the tune is yours. By microphone nothing is said of it, as the game cannot tell your solo from the band.
  - _Hear your solo_ plays the whole tune back (`js/play/tape.js`), on the result and on the page between two parts. It is not there when you played nothing in the solo.
  - `small` of a tune is the id of a smaller solo, in `SMALL_SOLOS` in `js/content/jazz.js`. Who plays nothing in the solo gets it once, after the next piece, or right away when none follows (`littler()` in `js/play/rehearsal.js`). It is of `kind: 'Jam'`, so it is never yours and never comes back by itself. So far only Your blues solo has one.
  - The drills of the lessons on off-beat rhythm and on swing have `drum: true`. Their first round waits for you. From the second one on the drummer keeps time (`drumIn()` in `js/play/lead.js`), and a slip does not stop it. Those rounds are judged by how many notes came in time (`drummedTime()` in `js/play/score.js`). By microphone every round waits.
  - Who plays the pairs of a swing tune even is told so (`EVEN` in `js/play/tale.js`), when it cost time. With the band, `settle()` in `js/play/lead.js` finds it: the notes between the beats came too soon next to those on the beats (`EARLIER`). When you lead, `evenPairs()` in `js/play/score.js` does.
- **A tune with only the names of its chords:** `chart: 60` of a tune, so far only Oh! Susanna in the lesson on the four-chord loop. Only the right hand is printed, and the names stand over it (`h` with `sym: true`). Every key below 60 is the left hand's and is never a wrong one. `js/play/chart.js` has the rules and the numbers to tune.
  - `free()` keeps those keys in `g.chart`. The five keys from middle C up are free too, when they belong to the chord and the tune does not wait for them, as the thumb may need them.
  - `namesPlayed()` counts the places where the chord changes. Two different notes of the chord are enough, in any octave and order, from half a beat before the change to a little over a beat after it. The chord over the last note counts only when it was whole or wrong, as the run ends there.
  - How it went is a sign beside the stars (`touched()` in `js/play/touch.js`), a line in place of "Nothing to fix" (`namesFix()`), and a line after each part (`namesSaid()`). The tune is yours by its printed notes alone (ADR 0006).
  - By microphone the chords cannot be told apart, so it is the tune alone, and nothing is said of them.
- **What the band plays under a tune:** `groove` of a tune names a pattern in `js/content/grooves.js`: a shuffle, a light two-step for ragtime, a pop beat, and for soft classical pieces a bass and a guitar without drums (`quiet`). In that one and in ragtime the drummer brushes the beats only while nobody else of the band sounds, or by microphone (`alone`). A tune without one has the plain beat, in `groove()` in `js/play/band.js`. A new groove needs a pattern for each length of bar of its tunes.
- **A tune where the band stops in your rest:** `stop: true` of a tune, so far only Hot Cross Buns with rests. `silent()` in `js/play/band.js` finds the beats where no note of the page sounds, in either hand, and there nobody plays, not even the soft stick when there is no drummer yet. When no key broke the silence (`breaks()` in `js/play/lead.js`), the drummer hits the cymbal on the next beat. A broken silence costs nothing more than the wrong key. There is no cymbal when you lead, by microphone, or before a drummer has joined.
- **The three stars:** `stars()` in `js/play/score.js`. Loud and soft, the pedal and the chords you played from their names are shown beside them, and never cost one.
- **Loud and soft:** `js/play/touch.js` tells whether the tune was louder than the left hand, and loud and soft where `dyn` says so. While the left hand covers the tune, the last member who joined stops playing.
  - A sign that was not won has its line in `UNTOUCHED` in `js/play/tale.js`, when nothing else is to fix.
  - `hears` of a tune, so far only Yankee Doodle (`'touch'`) and the Surprise Symphony (`'surprise'`): one line says what was heard of the new thing, in place of "You used it in real music". `touchSays()` in `js/play/touch.js` has the lines, and the numbers to tune. It is said only when the notes were right, and never costs a star. Where it can't be told, as by microphone, that is said once (`save.flag.soft`). On the result it stands in place of what went well, and under many words the stars make room (`reviewed()` in `js/screens/cards.js`).
- **The pedal:** `pedal` of a tune prints its marks: `true` for every bar, or a list of beats. `js/play/pedal.js` hears the right pedal. A piano without a pedal is never marked down.
  - Who keeps the foot down through a third of the marks is told so, when nothing else is to fix (`MUDDY` in `js/play/tale.js`).
  - `needs: 'pedal'` on the lesson: the page after its tune says when it was played without the pedal (`unheard()` in `js/play/part.js`). The tune is yours all the same.
- **Clefs:** `lclef` and `rclef` of a tune, also with a small 8 under them (`treble8`, `bass8`).

## The sitting and the pages between parts

- **The sitting of today** (ADR 0013): `sitting()` in `js/play/rehearsal.js` makes it, out of the same parts as the warm-up and the lessons. `js/play/day.js` keeps it and says it in words.
  - What is next on the road is decided in one place: `nextUp()` in `js/play/progress.js`.
  - Before it comes at most one lesson from behind you, new there or left half done (`behind()`, with the line from `whyNow()`). After the first three, it comes only every other day.
  - `FULL` is how many parts a day has at most, and `LONG` how many seconds (`secondsOf()`), times `save.slower`. A lesson that is too long is cut after one of its steps, but never so that only one or two parts are left (`fitting()`).
  - `save.slower` is how much longer a part takes this player than planned, from 0.8 to 3, and 1 at first. `clocked()` learns it from every part of a day or a lesson, with all its tries. So the next days are as long as planned for this player too.
  - When a day has gone on for more than `ENOUGH` seconds of playing (12 minutes), `stopInTime()` takes out the steps that are still to come, after a step of a lesson and only when more than two parts are left. The lesson goes on tomorrow. The page with three left hands goes with its tune. A gig, a song, a layer, the tunes that come back and the encore stay.
  - The sign and the first page say how long the day takes: `minutesLeft()`, with `TURN` seconds for each page. `newLine()` in `day.js` leaves out how far the gig is where the sign has no room for both. It is a plan: the time you played is never shown (ADR 0003).
  - `save.day` has the day, what each part is made of, which are done, where it goes on and how many seconds were played. `MAKE` makes a part again from that. A new kind of part needs an entry there, at the end, and in `DONE` in `day.js` when it can be done outside the sitting.
  - `inDay()` says if a stop of the road is what the day is about. `countsToday()` takes a lesson that was learned outside the sitting into the day.
  - Its last part is the encore. `encoreFor()` picks the two tunes: yours, left longest, and not one that comes back today. _Another tune_ swaps them, and _Skip_ beside it ends the day. Right after a tune that was missed there is no room for _Another tune_ beside _Slower_ and _One hand_, so it is left out. A day that began without one gets it at its end (`addEncore()`). Where the first step of the road would not fit, `keysFor()` leaves out the last round of the keys.
  - After the keys comes one thing the player has never met before: a tune by ear or a line to read, by turns (`turnNow()` and `withTurn()` in `js/play/rehearsal.js`). `save.turn` keeps which one the last sitting had. `earMost()` and `readMost()` in `js/play/progress.js` say from when, which is after lesson 3.
  - It takes the place of the last round of the keys: with two keys each has one round, and the tune follows the second. It is left out when today's lesson has a step of the same kind and the day has no room for both.
  - The encore is not judged: `finishEncore()` in `js/play/finish.js` keeps only the day it was played (`save.last`), and a steady beat can still bring the drummer. While it goes, `g.o.encore` keeps all of the band in and never stops it. By microphone you lead, so there the band joins as always.
  - A sitting never brings more than one new player.
  - The last page of a day shows who of the band may join next, as a shadow with its dots, and one line on what brings them. `comesNext()` says when: the player can do what it asks, and a dot was filled today or one is left. Not on a day when somebody joined. The drawing is `js/screens/nextmember.js`, which the result card has too.
  - Once, at the end of a day, the last page asks when you will play next (`askWhen()` in `js/play/day.js`). Not on the first day, and not when no note was right. Without an answer it asks on one more day (`ASKS`), and then it counts as "Not sure". After a reunion it asks anew. `WHEN` has the answers, `save.when` the one you gave, and `save.asked` the last day it was asked and on how many days.
    - Nothing ever checks the answer, and no page says that a time was missed (ADR 0003). The career sign has it only on a day that is done, and how far the gig is gives way on that sign when the line is too long (`overLine()`). A line on the profile changes it (`whenYouPlay()` and `turnWhen()`).
    - On that page how far the gig is is left out, and `fit()` in `js/play/rehearsal.js` keeps the question and what tomorrow begins with.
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
  - The next day begins the gig with those bars, slowly (`roadParts()` in `js/play/rehearsal.js`), and the career sign says how close it was (`lastTry()` in `js/play/day.js`). `save.again` has the numbers and the tune. The bars themselves are the slips of that tune. They are left out when the tune was played today or comes back today by itself (`toMend()`).
  - _Fix this bit_ plays the bars that were named (`fixGig()` and `fixSong()` in `js/play/rehearsal.js`).
  - _Slower_ and _One hand_ change the next run only (`easier()` in `js/play/modes.js`). Such a run is practice, and no try.
- **What is said of a reading line, a note drill or a round by ear:** `heardSaid` in `js/play/finish.js`, `{head, lines}`, set with `tellHeard()` by `finishLine()`, `finishDrill()` and `finish()` in `js/play/ear.js`. The result has it over the stars (`put()` in `js/screens/cards.js`). On the page between two parts the count comes from `wentBy()` or `heardBy()`, and a new step or the slowest notes from `alsoThen()`. The microphone hears no wrong key, so by microphone the words say "heard" and never "right".
- **What is said of the rounds of a key:** `keyWords()` in `js/screens/cards.js`, from `grown` in `finish.js`. When the key did not grow and a round was not steady, the count comes first, with one thing to do.
- **Practice in the middle of a tune** (ADR 0005): `slip()` in `js/play/lead.js` stops the band, `STOPS` times in a run at most. The first times at a spot (`BACK`) the tune goes back a bar (`goBack()`), and the next time comes the stretch. The notes that went wrong stay pink until they are played again (`slipped()`), also after a pause (`g.watch`), and in the stretch too: there a note that was right is black in the next round. When the tune goes back, a second line says why (`whyStop()`): you were ahead of the band, one hand was missing, or watch the pink notes. The music is less faint behind the words while there are pink notes (`body.why` in `style.css`). `barsAround()` picks its bars, and `spotOf()` tells if the spot is an old one. A scale and the chords of a key have the practice at once, `LOOPS` times at most. `CLEAN` and `MOST` in `js/play/finish.js` say how often it goes round, and `stepUp()` in `lead.js` plays it at 80 percent of the speed. After two rounds with slips (`HARD`) only the bar with the most slips goes round (`smaller()` in `lead.js`), with the hand over its keys (`showBar()` in `js/draw/hands.js`). When that was clean twice, all of the stretch comes once (`larger()`), and all these rounds count for `MOST`. When the small stretch goes wrong in a tune for both hands, the hand with more slips plays it alone (`weakHand()` in `js/play/tale.js`) and the band plays the other, until it was clean once or went wrong `ALONE` times. Then both hands are asked again. `g.sec.one` is that hand: `lend()` in `lead.js` counts the keys of the other one as down, and `carryOn()` in `js/play/run.js` plays what only the other one has. Its notes are faint (`onlyl` and `onlyr` in `style.css`). By microphone this is left out. When it would not go, the tune goes on at 80 percent of the speed to its end (`easeOff()` in `lead.js`), and so does the whole tune after a bit to fix that would not go (`whole()` in `finish.js`). `g.eased` keeps the speed you had chosen, so that a pause does not take the slower one away. After a second round that went wrong there may be a word about how you sit, once in a run (`posture()` in `js/draw/hands.js`).
- **The first page of the pause:** `#pbox` and, in a quieter row under it, `#phelp` in `index.html`: _Slower_, _One hand_ and _Hear it_. `help()` in `js/screens/pause.js` shows each only where it does something, and the row goes away while the settings are open.
  - _Slower_ and _One hand_ are for this run only, and nothing of them is saved. A speed you choose in the settings is kept for the tune.
  - A tap on _Slower_ takes 15 percent of the speed away (`LESS`). It is there only when the band leads.
  - _One hand_ takes the hand that slipped more (`handOf()` in `js/play/tale.js`), then the other one, then both again. Another hand starts from the top.
  - Both are practice and never make a tune yours (`practising()` in `js/play/modes.js`, ADR 0006).
- **Nothing played:** whatever the band leads stops when a bar of your notes went by and you struck no key (`untouched()` in `js/play/lead.js`). A gig, a booking and the dream go on without you, but the encore waits like any tune. A part with not one note right gets no praise (`js/play/tale.js`, and `overWords()` in `js/play/rehearsal.js`).
- **Who plays while you do** (ADR 0002): `js/play/react.js`. While the band leads, a member rests after two weak bars in a row (`WEAK`), in which at least half of your notes were slips, and is back after one clean bar. The last who joined rests first, and the drummer always keeps the beat. `barOver()` judges each bar one bar later, as its last notes may still come in late.
  - After four clean bars in a row (`MORE`) the bass walks, and the snare has a fill in every fourth bar (`more()` in `js/play/ladder.js`).
  - After the band stopped and the tune goes back, one of them still rests (`thinner()`).
  - Where you lead a tune, three notes in a row with a wrong key (`LOST`) send one to rest, and four notes in time (`BACK`) bring them back.
  - In the encore nobody rests.
  - `reacts()` says where none of this is so: a stretch, a reading line, the rounds of a scale, the dream and the finale, among others. At a gig and a booking it is so. The tape of the studio keeps the whole band, and the stars do not change.
- **The friend on guitar** (ADR 0002): until the guitarist is in, `friend()` in `js/play/band.js` strums the chords under every tune where you play one note at a time. The friend is no member, so is not on the stage and not in `band()`.
  - `friendly()` there says which tunes have it. By microphone none has. `SOFT` says how loud it is: softer once the bass player is in.
  - The tape and _Hear it first_ have it too (`sound()` in `js/play/tape.js`).
  - The page before the first such tune says it once (`friendNew()` in `js/play/rehearsal.js`), and `save.flag.friend` keeps that.
- **The words while you play** (ADR 0002): `say()` in `js/draw/stage.js` is always read out by a screen reader, and written on the screen only while the music waits for you. When you lead and stop to think, it says where the note sits, then its name, then it lights the key (`waitForYou()` in `js/play/run.js`). When both hands miss a key, it names the keys of each hand, and every lit key you still need has its finger (`fingersOf()` there). `scene()` there has the rule for when nothing is written.
  - At the first note the help comes after 6 seconds (`FIRST` there, to tune). In the dream there is none at the first note. This pause is not counted in `g.stalls`, and costs nothing.
  - By microphone a sign with a bar (`#ear`) shows how loud the piano arrives, when no note was heard for those 6 seconds (`hearsYou()` in `js/play/run.js`, `listens()` in `js/draw/stage.js`). When nothing arrived that was as loud as a note (`arrives()` in `js/piano/mic.js`), a line under the other words says to put the phone closer. That line follows the rule for words, so in a gig, the dream and a reading line only the sign is there.

## How a run is judged

- **Stars:** `tellApart()` in `js/play/score.js` counts notes and timing for the result. When the band leads, the timing star is the share of the notes in time. When you lead, it is how even your steps are, and a pause to think costs nothing.
- **In time:** `js/play/lead.js` decides (`offBeat()`, `outOfTime()`, `early()`). In time is a fifth of a beat to each side of your usual place (`TIGHT`), never less than 90 milliseconds (`FLOOR`). The most it can be goes by the newest open place (`CEIL`): 150 milliseconds in the garage, 135 at the open mic, 120 on the local bar tour, and 105 from the studio on. A right note further off is still right, but out of time.
- **A piano that is late:** your usual place is the middle of how late your notes came, as a piano without wires is always late by the same bit. Who never did the check of the delay has up to 120 milliseconds of it forgiven (`ASK`), as so much may also be the player. Who did has what was measured and 50 more (`SOON`), but never more than 250 (`WAY`). `allowed()` in `js/play/lead.js` has this rule. `save.lag` keeps the place for each device, and `settle()` looks at every note once more with it at the end of a run.
  - When the notes of a tune came later than that, `tellLag()` says so each time, on the result and on the page between two parts. While the delay was not measured, the button _Check the delay_ stands on that page too.
  - _Check the delay_ in the menu of sounds measures it, with a keyboard only: `js/piano/delay.js`. You hear four clicks and tap one key with the next eight. It counts when the middle half of the taps lies close together (`CLOSE`). Then `save.lag` has the number for the next run, and `save.tapped` keeps what was measured. Who never did the check has no `save.tapped`.
- **Slowing down or speeding up:** a run says something about the piano only when it is as late at its end as at its start (`DRIFT`). Otherwise the player is told (`drifted()` in `js/play/tale.js`). Three notes in a row, each well before its time, is getting ahead of the band (`follow()`), and the result names the bar.
- **An octave that a small hand can't reach:** `wide: true` on a tune, so far the two of the Moonlight lesson. The low note of a left-hand octave is then enough, and the upper one may still come, or not. `lacking()` in `js/music.js` says which notes of a chord are still to play, for every place that judges one. All other chords need all their notes.
- **Two hands:** the middle of the two counts. From 150 milliseconds apart (`TORN`) the note is out of time. Hands that are usually 70 or more apart, or notes usually 60 or more off (`WOBBLE`), are said on the result and cost no star.

## The rehearsal

- **The warm-up:** `plan()` in `js/play/rehearsal.js`. It ends with a choice of two tunes you know.
  - The first is the one you left longest of those from the last lessons before yours (`NEAR` there says how many), or of all you know when fewer than `FEW` are from there. The other is the one you left longest of all. Once every lesson is learned, both are from the gig.
  - No two tunes in it have the same name. Of several versions of a tune only the one taught last can be the last tune (`lastTaught()`).
- **What it may ask for** (ADR 0008): the list under that name in `js/play/progress.js`, each with the piece of the lesson that teaches it. How far a scale or the chords of a key go is in `js/play/known.js`, and `turn()` in `js/play/keys.js` asks it for the rehearsal, the chase and the sprint.
- **What the rehearsal shows:** `kindOpen()`, `lineOpen()`, `earOpen()` and `keyOpen()` in `js/play/progress.js`.
- **What it says before a piece:** `js/play/why.js`, in two short lines: what you do and why. A reading line and a note drill have words of their own, and can't be heard first (ADR 0007). By microphone `withBand()` leaves the band out.
  - **Why a piece comes today** is `reason()` there, one short line on the pages of the keys and the tunes that the game picked (`picked` of a part): one steady round already, a tune you have played in that key, the days since it was played, or that it is new to you. The days are those of the piece, never days you missed (ADR 0003).
- **The songbook:** `songs()` in `js/screens/rehearse.js` puts every piece in a group. A piece is there once the lesson that teaches it is behind you (`taughtAt()` in `js/content/asks.js`), and once its key, its time, its note lengths, both hands and the pedal were in a lesson (`asks()`). One that no lesson has needs an entry in `AFTER` there. Tests tell when an entry is missing.
  - A song that no lesson teaches (`hasRoad()` in `js/content/pieces.js`) opens a small road, like a song from your own file. Once it was played to its end a tap opens its page, and "Its parts first" there leads to the road. Those are Twinkle Twinkle Little Star, the Minuet in G and the songs of the bookings. A new song that is in no lesson gets a road by itself.
  - `roadSong()` there is the song as its road has it: a finger for every note, its own `parts` or those that `cut()` finds, and the speed of a new tune (`PACE`) until it was played once. A gig and a booking take the song from `byId()`, at its printed speed.
  - It never comes back by itself (`keepComing()` in `js/play/progress.js`), and it is done once it was played, however it went.
- **The wheel of keys:** `keyPage()` in `js/screens/rehearse.js`, opened from the profile (`openKey()`). The wheel is on the profile from the lesson with the C scale on (`kindOpen('scales')`).
- **How hard the reading lines get:** `STEPS` in `js/content/reading.js`. The `name` of a step is what the result calls it when it is new. The hand position goes up on its own, and waits for the lesson with the scale of the next one (`readOn()` in `js/play/progress.js`).
  - The lines of the songbook that are named for one hand (`LINES`) stop before the step where both hands read.
  - `save.top` has the furthest step of reading and by ear, as a step can go down again. `raise()` there keeps it.
- **Real tunes to read unseen:** `js/content/unseen.js`, each with its printed source and an `id` that stays with it.
- **Tunes to play back by ear:** `EARS` in `js/content/ear.js`. `er(i)` in a lesson is a round of four in hand position `i`. The round is in `js/play/ear.js`. No tune comes twice in a round.
  - How far they go is `earMost()` in `js/play/progress.js`: three notes next to each other after lesson 3, longer ones from the first round in a lesson, and minor after the minor chords. `heardWell()` lets the step go up no further than that. The rounds in the songbook have no such limit, so they wait for the round in a lesson (`kindOpen()`).
  - The last one is the start of a real tune, from `REAL` in the same file, and the result says its name. A new one needs a tune of the game with the same notes (`src`), five keys at most, and the least step at which it comes. `save.real` keeps the day each came last, by its name, so a name does not change.
  - **With the sound of the lesson:** `er(i, most, flavour)`, with a name from `FLAVOURS` in the same file. `offbeat` has its own rhythms, with a long note between two beats. `blues` has its own five keys, so its four tunes are all made up. Only the lessons on notes between the beats and the one on the blues scale have a flavour, and the step by ear moves as in any round.
- **The chord under a bar, by ear:** a step of `kind: 'Fits'` in a lesson, so far only `susannaFits` in the lesson on three chords. `js/play/fits.js` runs it on the page of `js/play/copy.js`. The flute plays a bar, you play one of three chords, and the bar comes again over it.
  - The bars and their chords (`h`, one for each bar) are those of the tune that follows. `shapes` has the keys of each chord to choose from, and `then` is the last line of the result.
  - After three chords that did not fit (`HELP`) the right one is lit. The three keys have to go down within a second (`ROLL`), and within three on the keyboard on the screen (`SLOW`).
  - By microphone it asks for one key only, the one the chord is named for.
  - The stars are as in a round by ear: the first for bars right at the first try, the second unless more than half were left out.
- **The rounds of a scale:** the ladder is `js/play/ladder.js`, and keys that grow over days are `js/play/keys.js`. A key has five levels (`LEVELS`): one steady round brings a new key to its first, and three on a new day (`NEED`) bring it one further. The hand changes with the level: right, left, right, left, then both. `FADE` there is the key level from which finger numbers stand only at the first note and where the thumb crosses.
- **What changes from round to round:** `CHANGES` in `js/play/change.js`, with `fits` for when one is left out. What it asks in words (`ASKS`) and its weather over the stage are in `js/draw/stage.js`.
- **The second visit to a key in the warm-up** (ADR 0007): `secondVisit()` in `js/play/change.js`. After a steady round it has the next change, and after one that was not steady the four notes around the hardest one come first, slowly. `keepLap()` in `js/play/part.js` keeps how the first round went, until the page is closed. What its page says is `ofSecond()` in `js/play/why.js`.
- **What the chords of a key ask for:** `STEPS` in `js/content/scales.js`, one entry for each key level.
- **A tune after a scale** (ADR 0012): `js/content/aftertune.js`, at the end of `MAJOR` or `MINOR`, with its source. `inKey()` moves it to the key and hand of the scale. It is played once, and nothing in it is held against the scale (`js/play/after.js`). None follows a scale in a lesson.

## Places, gigs and the band

- **A place:** add it at the end of `VENUE` in `js/content/venues.js`. Draw it in `drawing/places.mjs`, put its name in the list of rooms in `drawing/make.mjs`, and in the list of guests if a crowd comes, and add its picture, its colours and where everybody stands in `js/draw/places.js`.
- **What a place is about:** `topics` of the place, one or two things in a few words.
- **The kind of a gig:** `kind` of the place, one of `EVENT`. `gig` is always three tunes to choose from (`js/screens/setlist.js`), and `set` of the kind says how many you play. From the open mic on, each of the three is for both hands and asks for what the place teaches, so that no choice goes round it. `ITEMS` in `js/play/sets.js` puts the evening together.
- **What a gig waits for** (ADR 0004): `js/play/progress.js`. A tap on a gig that waits lists what is missing, with a way to each (`js/screens/needs.js`).
- **The refresher before a gig:** `REFRESH` in `js/content/refresh.js`, one entry for each place. `refresh()` in `js/play/rehearsal.js` puts it before the gig. From the open mic on, a lesson that was never opened is taught first. In any place, so is a tune of a choice that was never played. You can skip it all. Before the send-off, `hardest()` there picks the part of your tune with the most slips.
- **The opening of a gig:** `js/scenes/openings.js`, one small function for each place, in the order of `VENUE`. For a new place add one at the end of `OPENINGS`. It plays in full the first time, and after that only its last beat.
- **The end of a gig:** `js/scenes/applause.js`, three seconds of the whole stage, with the crowd clapping. `gigEnd()` in `js/play/sets.js` saves everything first, and the result comes after it. The recording in the studio and the gig that leads to the finale go without it, and their results do not count a crowd (`heard` there).
- **The recording:** `js/play/recorder.js` keeps the last take while the game is open, and `js/play/tape.js` plays it back. There is one tape: a tune with a solo of your own goes on it too, and so does the tune of a lesson, for its first time (`wanted()`). When the band stops and goes back, the bars that come again are taken off it (`rewound()`).
- **Who is in the band:** `MEMBERS` in `js/content/members.js`. What brings each one is in `js/play/progress.js` (`dotsOf`) and `proved()` in `js/play/finish.js`, and `asks` and `how` say it in words, `how` on the profile. Their drawings are put together in `ART` in `js/draw/people.js`.
- **The instruments of the soloist:** `WON` in `js/content/soloist.js`. The gigs from the send-off on bring the violin, the sax and the cello, and Vienna brings none. They are instruments and not more players, as the stage has four places. Nothing more is saved: it goes by the places that are open.
- **Your own song:** `js/play/write.js` is where you write it, two bars at a time: four picks, each from three cards (`choices()` in `js/content/own.js`). `GOES` says which chords may follow which, and `STYLE` turns the song into a piece for each city. A tap on two bars that are written changes only those: `choices()` with `change` keeps their chords and fits the tune to the notes on both sides. What you write is in `save.draft` at every step, and only "Keep it" puts it in `save.song`, which is the one the gigs ask for.

## The story

- **New, or the dream** (ADR 0011): the first page is `js/screens/first-run.js`. Who gets lost in the dream is offered lesson 1 (`js/play/offer.js`). The first page comes back on every visit until `save.ob` is set: by the first right key in the dream, or when lesson 1 begins from there. Without a piano, the dream leads back to the page with the ways to connect one (`noPiano()` in `js/play/dream.js`).
- **The dream:** its parts, which one comes next, and where each result puts you are in `js/play/placing.js`. `js/play/theme.js` plays the orchestra's theme. `woke()` in `js/play/dream.js` sets the level and has the card after waking up, with `started()` for who is new and `changed()` for who had begun. What went well is said by `heardWords()` in `js/play/placing.js`. By microphone (`mic` in `nextPart()` and `placeOf()`) there are no chords and no place past lesson 16.
  - Over the music each part has its sign, and each group that is in gives the pale orchestra more of its colour: `seats()` in `js/draw/stage.js`. `MOST` there is as far as the colour goes, so that the music stays the clearest thing. On the low strip the hall is a part of its large picture (`OVER` in `js/draw/places.js`), which is there pale and in colour.
  - After the first dream the card on the road has a button, Start earlier, but not at lesson 1. It opens a list of the earlier places to begin at (`js/screens/earlier.js`, drawn by `listOf()` in `js/screens/needs.js`). `startAt()` in `js/play/dream.js` puts you there.
  - When a second test finds a lower lesson than the one you are at, nothing is saved yet. `ask()` there puts a panel over the hall with two buttons, go on from the lower lesson or stay, and `decide()` takes the answer. To stay changes nothing at all.
  - Who goes on from the lower lesson has it in `save.low`. The lessons from there up to the newest place come first (`lowLeft()` in `js/play/progress.js`), and Career opens at the place of the first of them (`careerAt()`). `save.open` stays, so every place and gig stays open. When those lessons are done, the road goes on at the newest place by itself. Until then `backUp()` in `js/play/why.js` stands where the count of lessons before the gig would be.
- **The road after the dream:** `js/scenes/placed.js`. The van drives from the place you were at to the one Career opens at now (`woke()` in `js/play/dream.js`). After a lower result it does not drive, as it only goes forward: `wakeUp()` in `js/scenes/scenes.js` gets no `road` then. The map is in `js/scenes/map.js`.
- **The hall and the finale:** `HALL` in `js/content/venues.js` is the one place without lessons: the last concert, then `js/play/finale.js`.
  - After the scene of the end, `js/screens/last.js` shows what the road has taught you, each time. `youCan()` in `js/play/why.js` has the line, and says nothing that the save does not show.
  - From then on `ended()` in `js/play/progress.js` is true, and the first screen, the songbook and the pages of the rehearsal no longer ask for the concert.
  - The day then has one more thing in the place of the next lesson (ADR 0013). `nextUp()` calls it `beyond`, and `js/play/beyond.js` says what it is: a tune from the songbook, your own music, a solo or a key, in turn. A new kind goes at the end of `KINDS` there. The turn of a save then moves once, and nothing else of it changes.
    - `save.beyond` counts how many were done, and is never shown. `beyondParts()` in `js/play/rehearsal.js` makes the parts, and `MAKE.beyond` makes them again. The id of the tune stands in `save.day`, so it stays the same all day.
    - A song that no lesson teaches comes with its parts, as `roadSong()` has them, and comes back on later days like the tune of a lesson (`keepComing()`).
    - While you play your own music (`paper` of the part) the keys do nothing on the page, and you say yourself that you have played.

## Bookings and the shop

- **A song of the bookings:** at the end of `js/content/bookings.js`, with its style, its level and the places it suits. `parts` cuts it into verse, chorus and so on for the lesson before it. `fingered()` in `js/content/findfingers.js` gives that lesson a finger for every note.
- **How they are dealt:** `js/play/bookings.js`, with no tune twice until all were played. `FEE` says what each level pays.
- **What opens one** (ADR 0004): `opens` of a tune is the place your career must have reached, and `gear` a thing from the shop. A better thing from the same shelf does too: `enough()` in `js/play/shop.js` goes by `pays`. The last card of the list shows the next one that is closed.
- **What playing pays:** `payFor()` in `js/play/shop.js`, for bookings and for the gigs of your career.
  - The share of notes right first time says how much of the fee you get, in four steps (`STEPS`). Each star is a tip of a quarter of the fee. Under a quarter of the notes right pays nothing.
  - A gig pays when it is passed: `FEE` in `js/play/sets.js`. Played again, a gig or a booking pays only what it is better than before (`save.paid`).
- **The job of a booking** (ADR 0003): what a place asks and what a guest says after it are `JOBS` in `js/content/venues.js`. `js/play/jobs.js` has the rest: where a job can be judged (`jobOf()`), the two bars without the band (`gapOf()`), the long note of the wedding (`stayOf()`), and when it is done (`DONE`, with its numbers to tune).
  - It is on the card of the list, and is said before the first note (`first()` in `js/play/run.js`).
  - In the book store nobody else plays and you lead, so that booking waits for you (`how()` in `js/play/modes.js`). At the mall the band is away while `g.out` is true.
  - At the wedding the band stays on one long note, 2, 3 or 4 beats more by chance (`staying()` in `js/play/jobs.js`). `stays()` in `js/play/lead.js` gives the stroke on the hi-hat one beat before it goes on. A tune for a wedding needs a note of two beats or more that is not its last, or `stay` in `js/content/bookings.js` names the beat.
  - At the party a run with the notes star and the timing star is followed by a second one, `FASTER` in `js/play/bookings.js` times the printed speed (`wantMore()` there). The first time is paid before that, and the result is that of the first time. The second only decides about the tip for the job.
  - Softly is next to how hard you usually play: `save.touch`, kept by `keepTouch()` in `js/play/touch.js` after each tune outside a booking.
  - `paid()` in `js/play/bookings.js` adds the tip, once for each booking (`jobDone`). A booking that pays nothing brings no tip either. By microphone only the job of the book store is there.
- **A place for bookings:** its name in `BOOKED` in `js/content/venues.js`, its drawing in `drawing/bookings.mjs`, its name in the list of bookings rooms in `drawing/make.mjs`, its colours in `DAY` in `js/draw/places.js`.
- **Something for the shop:** `js/content/shop.js`. `pays` of a thing is how much more every booking pays while it is in use. It is a share and no sum, so that an easy tune with everything from the shop still pays far less than a hard one. A `prize` is not for sale: it is won with the gig of the concert hall.
- **The list and the shop:** `js/screens/bookings.js`.

## The chase

ADR 0009 says why it is there. It is a game beside the others, with a page, a clock and rules of its own.

- **A run:** opened by `openChase()` in `js/chase/chase.js`, with the options of `begin()` in `js/chase/run.js`. All chance of the route is `run.rnd()`. Times are kept in beats. The arrow out of a free run ends it (`endRun()`), so its metres, rounds and coins count, and a second tap leaves the chase.
- **The end of a free run:** `go()` in `js/chase/chase.js` gives it `SECS` and a `goal`. When the time is up you still have to get past the obstacle ahead (`reached()` in `run.js`), and then `facts.won` is true. Each won run (`leg`) makes the next one start `FASTER`, in the next of your keys. `save.chase.ride` is the best of free runs. `save.chase.best` is from before they had an end, and nothing reads it.
- **How fast it gets:** `run.level` goes up by two after two clean obstacles in a row, and a hit takes three off (`follow()` in `js/chase/road.js`). `speed()` and `gap()` there go by it. What comes next goes by `run.n`, so the road of a seed stays the same.
- **Time to read:** a sign over a lane comes no sooner than you can read it (`reads()` in `kinds/lanes.js`, `reading()` in `road.js`), 12 beats at most. It goes by `save.chase.look`, the seconds you take to find a note, which `reading.js` keeps. What you know by heart gets no extra time.
- **What a run practises:** `run.focus` is scales, chords, reading, or a mix of all three. `route.js` says what comes when, and `key.js` picks the one key of a run. The notes are made in `inkey.js` from `js/content/scales.js`.
- **A new obstacle:** a file in `js/chase/kinds/` and a line in `list.js` there. It calls `rush(run, it)` in `moves.js` when there is nothing more to do for it.
  - The ramp is `kinds/leap.js`: the scale of the key, which a run for scales plays up to the whole octave. The third ramp for the scale and every second one after it are without the band (`ramp()` in `inkey.js` says which, and `away()` of the ramp when it is silent). Your place then goes by your own first note.
  - A wall takes chord 1, 4 or 5 the way the player has already done it steadily (`WAYS` in `inkey.js`). After the changes, eight walls carry the chords of a real tune (`walltune.js`).
  - The tunnel is `kinds/tunnel.js`, with its rules in `ear.js`. It comes once the open mic is open.
- **What the signs say:** `deck.js` says what the lanes ask for, and `reads.js` takes the notes from what you read. `signs.js` draws a sign. `reading.js` keeps how you read each note, and `save.chase.slow` has up to three that stand out. `tunes.js` spells a tune you know.
- **Being right:** a sign that takes you into a free lane solves that obstacle, and `rush()` takes you past it. So `run.p` is the beat, for all that goes with the music, and `run.d` is the road under you, for the scenery and the metres.
- **From reading to knowing:** what you played clean on a ramp or a wall is known for the rest of the run (`known.js`). Its next sign has an empty place for each note, and a wrong key brings the notes back.
- **The van, the boost and the band:** `van.js` has the numbers for how the van gains and drops back (`run.gap`), and the run is over when it has you. In the very first run of a save it comes with the third obstacle (`run.calm`). In a free run it also gains by itself after a while (`DRIVE`), but never the last length. A swerve or a wall right on the beat is a boost. The band comes in with clean passes in a row (`band.js`), and `beat.js` says what it plays.
- **What it counts for:** `practice.js` counts the clean rounds, and `ride()` in `js/play/keys.js` writes them down by the rule of the rehearsal. The walls of a tune are no round. The walls ask for the chords as you know them, so the last round of a new key level has to come from the rehearsal.
- **Half a round:** when a run ends after a clean way up of the scale and before the way down, `practice.js` keeps it in `save.chase.half`. The next free run for scales of that day, in the same key and hand, begins with the way down, and the two make a round. That first ramp has the band.
- **The route of the day:** `daily.js`. The road and the speed at its start are the same for everybody, and then the speed follows the player. It is the first run of a day, in the warm-up (`ride()` in `js/play/rehearsal.js`) or from the sign, and is tried once.
- **Its pay:** `coins.js`, a coin for every 250 metres, up to 15 a day (ADR 0003). It pays nothing before the first gig.
- **Its picture:** a list of layers (`picture/layers.js`), drawn with the helpers of `picture/view.js`. The things are pictures from `drawing/chase.mjs`, stood on the road by `put()` in `picture/sprites.js`.
- **The rest:** whatever only wants to know what happens in a run listens with `on()` (`bus.js` lists the events) and has its line in `features.js`. The small signs at the lower edge are in `hud.js`, the page after a run in `end.js`, the story in `story.js`.
- **The sprint:** _Race your ghost_ on the page before a run. The rules are in `js/chase/sprint-rules.js`, the page in `sprint.js`, the ghost in `picture/ghost.js`. `save.chase.ghost` has your best for each key and hand. Only an even race with at most one wrong key gets in (`result()`), so the ghost is always a good one to follow. A faster one that is not is told its time and changes nothing. An old ghost that is clearly uneven is left out when it is read (`ghostOf()`). A new best counts for its key as a run of the chase does, and pays nothing.

## Songs from your own files

- **Reading the file:** `js/content/musicxml.js` turns a MusicXML file (`.mxl`, `.musicxml`) into a tune. Repeats are written out. Grace notes, words, loudness and pedal are left out.
- **Keeping it:** `js/content/added.js`, in the browser under `band-game-songs`. Nothing is sent anywhere.
- **Its road:** `js/content/path.js` finds the stops in the notes, `js/screens/home.js` draws the road, and `learnStop()` in `js/play/rehearsal.js` plays a stop. `save.parts` keeps the rounds by the names from `rounds()`. No other tune is played there. A song of the songbook that no lesson teaches has the same road (see "The songbook").
- **Its fingers:** `js/content/findfingers.js` works out a finger for every note, unless the file has them.
- **Its band:** strings and nobody else, as the file names no chords and no style. `js/content/strings.js` reads them from the notes, and `bow()` in `js/sound.js` plays them.

## The music on the page

ADR 0001 says why it stands still.

- **How it is printed:** `js/draw/engrave.js` turns a tune into a page and knows nothing about the game. `js/draw/sheet.js` puts that page on the screen and marks it while you play. Reading lines and drills have no band, so there the music has the whole screen (`bare`).
- **The count-in:** `countIn()` in `js/play/lead.js`. It starts on a bar line (`countFrom()`), and `countAloud()` shows the beat of the bar, so a pickup comes in where its beat would be counted. When the soloist starts before you, the count goes on up to your first note, and no note is marked until then (`clockMark()`).
- **Where you are:** `here()` in `js/draw/sheet.js`, told once a frame by `inBar()` in `js/play/lead.js`.
- **Half a chord:** while the music waits for the rest of it, the notes that are down already have the colour of a played note (`downs()` in `js/draw/sheet.js`).
- **The next line:** `lineAt()` in `js/draw/sheet.js`. At least two lines show wherever they can be read. `twins()` are the copies for the next round of a scale.
  - **Where only one line fits:** `peek()` in the same file. In the last bar of the line, the first bar of the next one comes into sight, where it will stand when its line comes. The bars between the two go, and nothing moves.
- **The keyboard with the keys to press:** `beside()` in `js/draw/stage.js`. It never lies on the next line, as you read ahead there. In a solo it lies over the empty upper staff.
- **Too early, too late:** `offTime()` in `js/draw/sheet.js` draws the red mark, on the left of a note that came too early and on the right of one that came too late.
- **The wrong key you struck:** `js/draw/ghost.js` puts it beside the note that was due, for a second and a half. `strayed()` in `js/draw/sheet.js` says when: not in a gig, the dream or the finale.

## Screens, piano and sound

- **The first screen** (ADR 0013): `js/screens/front.js`. `enter()` says where a tap leads, and `daySays()` in `js/play/day.js` has the line of the career sign.
  - **What the end of the day says of tomorrow:** `dayEnds()` in `js/play/day.js`, for the last page of the sitting and for the sign. An open gig is named first, and the tune that comes back is then its warm-up.
- **The ways from the first screen:** `js/screens/ways.js`, one short animation into each of the three. A tap ends it, and after the first time each is quicker.
- **The roads and the profile:** `js/screens/home.js`.
  - **The numbers on the profile:** `nums()` in `js/play/finish.js`: the furthest step of reading and by ear, the keys with a level, and the reading speed. A number with nothing to show yet is left out. By microphone it says which of them need a keyboard.
  - **The band on the profile:** `crew()` in `js/screens/home.js`. It stands in the place of the wheel of keys until the first scale. Only the next member has a line on what brings them (`how` in `MEMBERS`).
- **The music of the first screen:** `js/screens/lounge.js`. `BARS` has the notes and `SOFT` says how loud it is.
- **The switches of all sounds:** the music (`save.still`), the sounds of the scenes (`save.quiet`), and your piano in the app (`save.mute`).
- **Connecting a piano:** `js/screens/first-run.js` says the three ways to play: a keyboard by cable or Bluetooth, the microphone, or the screen. Where the browser does not have to ask about MIDI, a first visit listens at once (`listenFree()` in `js/piano/input.js`), and a key of the piano leads on from there (`obKey()`). When a try fails there, the page itself says what to check (`head()`), and `trouble` in `js/piano/input.js` says what went wrong. Everywhere else `tell()` in `js/draw/stage.js` says it over the game.
- **A keyboard that drops out:** the run waits in the pause, and after a key it counts in from the same bar. `to.pianoLost`, `to.pianoBack` and `findKeys()` in `js/screens/pause.js`, called from `js/piano/input.js`. A gig, a booking, the dream and a part that is being shown stop as before, and so does a run by microphone.
- **The keyboard on the screen:** `js/piano/screen.js`, only to try the game. Its keys go the same way as MIDI (`pressed()` in `js/piano/input.js`). The chase and the sprint want a real one.
- **A new version on a phone that has the game open:** `js/screens/fresh.js` loads it on the first screen or on the road.

## Pictures

ADR 0010 says why they are drawn by code.

- **All pictures:** change a drawing in `drawing/`, then `node drawing/make.mjs` makes all of `art/` and `js/draw/parts.js` again. `rooms`, `people`, `looks`, `bookings` or `chase` after it makes only those.
- **Clothes and pianos:** other drawings of the same parts (`drawing/clothes.mjs`, `drawing/uprights.mjs`). A piano is drawn twice: upright, and as a grand for the concert hall.
- **The scenes:** `js/scenes/`. `pen.js` draws the props in the line of the pictures.

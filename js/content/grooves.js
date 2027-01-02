// What the band plays in each style. A tune names its groove (groove in tune.js), and groove() in play/band.js plays it. A tune that names none has the plain beat there.
// For each length of a bar one pattern. Beats count from 0 in the bar, in steps of a half. In a swing tune a half beat falls late by itself.
// kick, snare  [beat, ...]
// hat          [[beat, loudness], ...]
// brush        [[beat, loudness, seconds], ...]
// alone        the same as brush, but only while nobody else of the band sounds, so that the beat can still be heard. By microphone always, as the others are hardly heard there.
// bass         [[beat, tone, beats long], ...]. tone: 'r', '3' or '5' of the chord
// guitar       [[beat, beats long], ...]
// soft         not a list but a number from 0 to 1: how loud the bass and the guitar are. Left out: 1
// A list that is left out is silent. Who plays what is the same in all of them: the drums with one player, the bass with two, the guitar with three.

// prettier-ignore
export const GROOVES = {
  // the blues: ding, ding-a ding, and the bass walks
  shuffle: {
    4: {
      kick: [0, 2],
      hat: [[0, 0.1], [1, 0.15], [1.5, 0.09], [2, 0.1], [3, 0.15], [3.5, 0.09]],
      brush: [[1, 0.16, 0.12], [3, 0.16, 0.12]],
      bass: [[0, 'r', 0.95], [1, '3', 0.95], [2, '5', 0.95], [3, '3', 0.95]],
      guitar: [[1, 0.3], [3, 0.3]],
    },
  },
  // a light two-step without a kick: the bass on the beats, brushes and the guitar between them. A drummer alone has the beats too, as your long notes come between them
  rag: {
    2: {
      brush: [[0.5, 0.1, 0.08], [1.5, 0.1, 0.08]],
      alone: [[0, 0.16, 0.14], [1, 0.16, 0.14]],
      bass: [[0, 'r', 0.8], [1, '5', 0.8]],
      guitar: [[0.5, 0.3], [1.5, 0.3]],
    },
  },
  // the snare on beats 2 and 4, the kick and the bass also between the beats, and chords that ring
  pop: {
    4: {
      kick: [0, 2, 2.5],
      snare: [1, 3],
      hat: [[0, 0.12], [0.5, 0.07], [1, 0.12], [1.5, 0.07], [2, 0.12], [2.5, 0.07], [3, 0.12], [3.5, 0.07]],
      bass: [[0, 'r', 1.4], [1.5, 'r', 0.45], [2, 'r', 1.4], [3.5, '5', 0.45]],
      guitar: [[0, 1.9], [2.5, 1.4]],
    },
  },
  // soft classical pieces: a long bass and the guitar, and no drums. Nothing between the beats, so that twos and threes both fit over it
  quiet: {
    3: {
      soft: 0.6,
      bass: [[0, 'r', 2.8]],
      guitar: [[1, 0.9], [2, 0.9]],
      alone: [[0, 0.07, 0.3], [1, 0.04, 0.2], [2, 0.04, 0.2]],
    },
    4: {
      soft: 0.6,
      bass: [[0, 'r', 1.9], [2, 'r', 1.9]],
      guitar: [[1, 0.9], [3, 0.9]],
      alone: [[0, 0.07, 0.3], [1, 0.04, 0.2], [2, 0.06, 0.3], [3, 0.04, 0.2]],
    },
  },
  // the same where the beats are short: the guitar would be too busy, so it is silent
  quietFast: {
    3: {
      soft: 0.6,
      bass: [[0, 'r', 2.8]],
      alone: [[0, 0.07, 0.3], [1, 0.04, 0.2], [2, 0.04, 0.2]],
    },
  },
};

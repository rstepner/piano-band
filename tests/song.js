// A made-up song as a MusicXML file, for the tests of js/content/musicxml.js and of "Add a song".

// 'C#4+Eb4' for 12 (a quarter note) in hand 1 or 2. more: elements that come before the voice, like <tie type="start"/>. r: a rest
export const n = (names, len, hand = 1, more = '') =>
  names
    .split('+')
    .map((x, i) => {
      const [, step, sign, octave] = x.match(/^([A-G])([#b]?)(\d)$/) || [];
      return (
        `<note>${i ? '<chord/>' : ''}` +
        (step
          ? `<pitch><step>${step}</step>${sign && `<alter>${sign === '#' ? 1 : -1}</alter>`}<octave>${octave}</octave></pitch>`
          : '<rest/>') +
        `<duration>${len}</duration>${more}<voice>${hand * 4 - 3}</voice><staff>${hand}</staff></note>`
      );
    })
    .join('');
export const back = len => `<backup><duration>${len}</duration></backup>`;
const clef = (hand, sign, down) =>
  `<clef number="${hand}"><sign>${sign}</sign>${down ? '<clef-octave-change>-1</clef-octave-change>' : ''}</clef>`;
export const low = `<attributes>${clef(1, 'G', true)}${clef(2, 'F', true)}</attributes>`;
export const score = (title, bars, {time = [4, 4], first = '', key = 3} = {}) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 4.0 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">
<score-partwise version="4.0"><!-- made up --><work><work-title>${title}</work-title></work>
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1">${bars
    .map(
      (b, i) =>
        `<measure number="${i + 1}"${i ? '' : first}>${
          i
            ? ''
            : `<attributes><divisions>12</divisions><key><fifths>${key}</fifths></key><time><beats>${time[0]}</beats><beat-type>${time[1]}</beat-type></time><staves>2</staves>${clef(1, 'G')}${clef(2, 'F')}</attributes><direction><sound tempo="80"/></direction>`
        }${b}</measure>`,
    )
    .join('')}</part></score-partwise>`;

// 24 bars, no two alike in a row: six parts to learn
const TUNE = 'A4 C#5 E5 D5 B4 F#4 G#4'.split(' '),
  LOW = ['A2+E3', 'D3+A3', 'E2+B2'];
export const SONG = score(
  'Paper Lanterns &amp; Rain',
  Array.from(
    {length: 24},
    (_, b) =>
      [0, 1, 2, 3, 4, 5, 6, 7].map(i => n(TUNE[(b * b + i * (1 + (b % 3))) % 7], 6)).join('') +
      back(48) +
      n(LOW[b % 3], 48, 2),
  ),
);

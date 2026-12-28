'use strict';

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const CHROMATIC_SCALE = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MAJOR_SCALE = [0, 2, 4, 5, 7, 9, 11];
const PENTATONIC_SCALE = [0, 2, 4, 7, 9];

const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const TOP_ROW = 0;
const HOME_ROW = 1;
const BOTTOM_ROW = 2;
const LAST_LEFT_HAND_COLUMN = 4;

function scaleDegreeToSemitone(degree, scale) {
  const octave = Math.floor(degree / scale.length);
  return octave * 12 + scale[degree - octave * scale.length];
}

function buildLayout(pitchOfKey) {
  const layout = new Map();
  KEY_ROWS.forEach((letters, row) => {
    [...letters].forEach((letter, column) => layout.set(letter, pitchOfKey(row, column)));
  });
  return layout;
}

function rowDirection(row) {
  return { [TOP_ROW]: 1, [HOME_ROW]: 0, [BOTTOM_ROW]: -1 }[row];
}

function isomorphicLayout({ scale, rightStep, upLeftStep }) {
  return buildLayout((row, column) =>
    scaleDegreeToSemitone(column * rightStep + rowDirection(row) * upLeftStep, scale),
  );
}

function mirroredLayout({ scale, rowStep, rightHandShift }) {
  return buildLayout((row, column) => {
    const isLeftHand = column <= LAST_LEFT_HAND_COLUMN;
    const distanceFromIndexFinger = isLeftHand ? 3 - column : column - 6;
    const handShift = isLeftHand ? 0 : rightHandShift;
    return scaleDegreeToSemitone(
      distanceFromIndexFinger + rowDirection(row) * rowStep + handShift,
      scale,
    );
  });
}

function explicitLayout(pitchesByLetter) {
  return new Map(Object.entries(pitchesByLetter));
}

const LAYOUTS = {
  'piano-chromatic': explicitLayout({
    q: 0, w: 1, e: 3, r: 5, t: 6, y: 8, u: 10, i: 12, o: 13, p: 15,
    a: 0, s: 2, d: 4, f: 5, g: 7, h: 9, j: 11, k: 12, l: 14,
    z: -12, x: -10, c: -8, v: -7, b: -5, n: -3, m: -1,
  }),
  'wicki-hayden': isomorphicLayout({ scale: CHROMATIC_SCALE, rightStep: 2, upLeftStep: 5 }),
  'diatonic-isomorphic': isomorphicLayout({ scale: MAJOR_SCALE, rightStep: 1, upLeftStep: 2 }),
  'pentatonic-isomorphic': isomorphicLayout({ scale: PENTATONIC_SCALE, rightStep: 1, upLeftStep: 2 }),
  'pentatonic-octave-rows': isomorphicLayout({ scale: PENTATONIC_SCALE, rightStep: 1, upLeftStep: 5 }),
  'mirrored-pentatonic': mirroredLayout({ scale: PENTATONIC_SCALE, rowStep: 2, rightHandShift: 0 }),
  'mirrored-pentatonic-offset': mirroredLayout({ scale: PENTATONIC_SCALE, rowStep: 2, rightHandShift: 2 }),
};

function pitchClass(pitch) {
  return ((pitch % 12) + 12) % 12;
}

function pitchName(pitch) {
  return `${NOTE_NAMES[pitchClass(pitch)]}${4 + Math.floor(pitch / 12)}`;
}

module.exports = { LAYOUTS, MAJOR_SCALE, NOTE_NAMES, pitchClass, pitchName };

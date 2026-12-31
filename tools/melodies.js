'use strict';

const NOTE_OFFSETS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACCIDENTAL_OFFSETS = { '': 0, '#': 1, b: -1 };
const NOTE_PATTERN = /^([A-G])(#|b)?(\d)(?::(\d+(?:\.\d+)?))?$/;
const DEFAULT_BEATS = 1;

function parseNote(text) {
  const match = NOTE_PATTERN.exec(text);
  if (!match) throw new Error(`Invalid note: ${text}`);
  const [, letter, accidental = '', octave, beats = DEFAULT_BEATS] = match;
  return {
    pitch: NOTE_OFFSETS[letter] + ACCIDENTAL_OFFSETS[accidental] + (Number(octave) - 4) * 12,
    beats: Number(beats),
  };
}

function parsePhrase(text) {
  return text.trim().split(/\s+/).map(parseNote);
}

function melody(name, style, phraseTexts, { isSong = true } = {}) {
  const parsedPhrases = phraseTexts.map(parsePhrase);
  return {
    name,
    style,
    isSong,
    phrases: parsedPhrases.map((notes) => notes.map(({ pitch }) => pitch)),
    beats: parsedPhrases.map((notes) => notes.map(({ beats }) => beats)),
  };
}

const MAJOR = 'major';
const MINOR_OR_MODAL = 'minor/modal';
const CHROMATIC = 'chromatic';
const BLUES_OR_ROCK = 'blues/rock';
const NON_WESTERN = 'non-western';

const MELODIES = [
  melody('Twinkle Twinkle', MAJOR, [
    'C4 C4 G4 G4 A4 A4 G4:2',
    'F4 F4 E4 E4 D4 D4 C4:2',
    'G4 G4 F4 F4 E4 E4 D4:2',
  ]),
  melody('Happy Birthday', MAJOR, [
    'G3 G3 A3 G3 C4 B3:2',
    'G3 G3 A3 G3 D4 C4:2',
    'G3 G3 G4 E4 C4 B3 A3:2',
    'F4 F4 E4 C4 D4 C4:2',
  ]),
  melody('Jingle Bells', MAJOR, [
    'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4 D4 E4:4',
    'F4 F4 F4 F4 F4 E4 E4',
    'E4 E4 D4 D4 E4 D4:2 G4:2',
  ]),
  melody('Mary Had a Little Lamb', MAJOR, [
    'E4 D4 C4 D4 E4 E4 E4:2',
    'D4 D4 D4:2 E4 G4 G4:2',
    'E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4:4',
  ]),
  melody('Ode to Joy', MAJOR, [
    'E4 E4 F4 G4 G4 F4 E4 D4',
    'C4 C4 D4 E4 E4 D4 D4:2',
    'C4 C4 D4 E4 D4 C4 C4:2',
  ]),
  melody('Deck the Halls (fa la la)', MAJOR, [
    'G4 F4 E4 D4 C4 D4 E4 C4',
    'D4 E4 F4 D4 E4 D4 C4 B3 C4:2',
  ]),
  melody('Frere Jacques', MAJOR, [
    'C4 D4 E4 C4 C4 D4 E4 C4',
    'E4 F4 G4:2 E4 F4 G4:2',
    'G4 A4 G4 F4 E4 C4 G4 A4 G4 F4 E4 C4',
    'C4 G3 C4:2 C4 G3 C4:2',
  ]),
  melody('Row Row Row Your Boat', MAJOR, [
    'C4 C4 C4 D4 E4:2',
    'E4 D4 E4 F4 G4:2',
    'C5 C5 C5 G4 G4 G4 E4 E4 E4 C4 C4 C4',
    'G4 F4 E4 D4 C4:2',
  ]),
  melody('London Bridge', MAJOR, [
    'G4 A4 G4 F4 E4 F4 G4:2',
    'D4 E4 F4:2 E4 F4 G4:2',
    'G4 A4 G4 F4 E4 F4 G4:2',
    'D4:2 G4:2 E4 C4:2',
  ]),
  melody('Old MacDonald', MAJOR, [
    'G4 G4 G4 D4 E4 E4 D4:2',
    'B4 B4 A4 A4 G4:2',
    'D4 G4 G4 G4 D4 E4 E4 D4:2',
    'B4 B4 A4 A4 G4:2',
  ]),
  melody('Yankee Doodle', MAJOR, [
    'C4 C4 D4 E4 C4 E4 D4 G3',
    'C4 C4 D4 E4 C4:2 B3:2',
    'C4 C4 D4 E4 F4 E4 D4 C4 B3 G3 A3 B3 C4 C4:2',
  ]),
  melody('Oh! Susanna', MAJOR, [
    'C4 D4 E4 G4 G4 A4 G4 E4 C4 D4 E4 E4 D4 C4 D4:2',
    'C4 D4 E4 G4 G4 A4 G4 E4 C4 D4 E4 E4 D4 D4 C4:2',
  ]),
  melody('Amazing Grace', MAJOR, [
    'D4 G4:2 B4 G4 B4:2 A4 G4:2 E4 D4:2',
    'D4 G4:2 B4 G4 B4:2 A4 D5:3',
    'B4 D5:2 B4 G4 D4:2 E4 G4:2 E4 D4:2',
    'D4 G4:2 B4 G4 B4:2 A4 G4:3',
  ]),
  melody('When the Saints Go Marching In', MAJOR, [
    'C4 E4 F4 G4:4',
    'C4 E4 F4 G4:4',
    'C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:3',
    'E4 E4 D4 C4 C4 E4 G4 G4 F4:3',
  ]),
  melody('Auld Lang Syne', MAJOR, [
    'C4 F4 F4 F4 A4 G4 F4 G4 A4',
    'F4 F4 A4 C5 D5:3',
    'D5 C5 A4 A4 F4 G4 F4 G4 A4',
    'F4 D4 D4 C4 F4:3',
  ]),
  melody('Brahms Lullaby', MAJOR, [
    'E4 E4 G4:3 E4 E4 G4:3',
    'E4 G4 C5:2 B4 A4 A4 G4',
    'D4 E4 F4:2 D4 D4 E4 F4:2',
    'D4 F4 B4 A4 G4 B4 C5:3',
  ]),
  melody('Eine kleine Nachtmusik', MAJOR, [
    'G4 D4 G4 D4 G4 D4 G4 B4 D5:2',
    'C5 A4 C5 A4 C5 A4 F#4 A4 D4:2',
  ]),
  melody('Pachelbel Canon', MAJOR, [
    'F#5 E5 D5 C#5 B4 A4 B4 C#5',
    'D5 C#5 B4 A4 G4 F#4 G4 E4',
  ]),
  melody('La Cucaracha', MAJOR, [
    'C4 C4 C4 F4 A4:2',
    'C4 C4 C4 F4 A4:2',
    'F4 F4 E4 E4 D4 D4 C4:2',
  ]),
  melody('Scarborough Fair', MINOR_OR_MODAL, [
    'D4:2 D4 A4:2 A4 E4 F4 E4 D4:3',
    'A4:2 C5 D5:2 C5 A4 B4 G4 A4:3',
  ]),
  melody('Drunken Sailor', MINOR_OR_MODAL, [
    'A4 A4 A4 A4 A4 A4 A4 D4 F4 A4:2',
    'G4 G4 G4 G4 G4 G4 G4 C4 E4 G4:2',
    'A4 A4 A4 A4 A4 A4 A4 B4 C5 D5:2',
    'C5 A4 G4 E4 D4 D4:2',
  ]),
  melody('Korobeiniki (Tetris)', MINOR_OR_MODAL, [
    'E5 B4 C5 D5 C5 B4 A4 A4 C5 E5 D5 C5 B4 C5 D5 E5 C5 A4 A4:2',
    'D5 F5 A5 G5 F5 E5 C5 E5 D5 C5 B4 B4 C5 D5 E5 C5 A4 A4:2',
  ]),
  melody('Little Fugue (BWV 578)', MINOR_OR_MODAL, [
    'G4 D5 A#4 A4 G4 A#4 A4 G4 F#4 A4 D4',
    'G4 D4 A4 D4 A#4 A4 G4 A4 D4 G4 D4 G4 A4 D4 A4 A#4 A4 G4 A4 D4 D5 C5',
    'A#4 A4 G4 A#4 A4 G4 F#4 A4 G4 D4 G4 A4 A#4 C5 D5 E5 F5 E5 D5 F5 E5 D5 C#5 E5 D5 A4 D5 E5',
    'F5 G5 F5 G5 A5 G5 A5 G5 A5 G5 A5 F5 G5 A5 G5 A5 A#5 A5 G5 F5 E5 F5 A5 G5 A5 C#5 A5 G5 A5 D5 A5 G5 A5 C#5 A5 G5 A5',
    'F5 D5 C#5 D5 G5 D5 C#5 D5 A5 D5 C#5 D5 G5 D5 C#5 D5 F5 E5 D5 F5',
  ]),
  melody('Symphony No. 40 (K. 550)', MINOR_OR_MODAL, [
    'D#5 D5 D5 D#5 D5 D5 D#5 D5 D5 A#5 A#5 A5 G5 G5 F5 D#5 D#5 D5 C5 C5',
    'D5 C5 C5 D5 C5 C5 D5 C5 C5 A5 A5 G5 F#5 F#5 D#5 D5 D5 C5 A#4 A#4',
    'A#5 A5 A5 C6 F#5 A5 G5 D5 A#5 A5 A5 C6 F#5 A5 G5 A#5 A5 G5',
    'F5 D#5 D5:4 F#5 G5 A5 A#5 C6 A#5 A5 G5 F#5 C#6:2 D6 C#6:2',
    'D6 C#6:2 D6 C#6 D6 C#6 D6 D#5 D5 D5 D#5 D5 D5',
    'D#5 D5 D5 A#5 A#5 A5 G5 G5 F5 D#5 D#5 D5 C5 C5 F5 D#5 D#5 F5 D#5 D#5',
  ]),
  melody('Greensleeves', CHROMATIC, [
    'A4 C5 D5 E5 F5 E5 D5 B4 G4 A4 B4 C5 A4 A4 G#4 A4 B4 G#4 E4:2',
    'A4 C5 D5 E5 F5 E5 D5 B4 G4 A4 B4 C5 B4 A4 G#4 F#4 G#4 A4 A4:2',
  ]),
  melody('Fur Elise', CHROMATIC, [
    'E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2',
    'C4 E4 A4 B4:2',
    'E4 G#4 B4 C5:2',
    'E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:2',
    'C4 E4 A4 B4:2',
    'E4 C5 B4 A4:2',
  ]),
  melody('The Entertainer', CHROMATIC, [
    'D4 D#4 E4 C5 E4 C5 E4 C5:3',
    'C5 D5 D#5 E5 C5 D5 E5 B4 D5 C5:2',
  ]),
  melody('In the Hall of the Mountain King', CHROMATIC, [
    'B3 C#4 D4 E4 F#4 D4 F#4:2',
    'F4 C#4 F4:2',
    'E4 C4 E4:2',
    'B3 C#4 D4 E4 F#4 D4 F#4 B4 A4 F#4 D4 F#4 A4:2',
  ]),
  melody(
    'Boogie bass line',
    BLUES_OR_ROCK,
    ['A3 C#4 E4 F#4 G4 F#4 E4 C#4', 'D4 F#4 A4 B4 C5 B4 A4 F#4'],
    { isSong: false },
  ),
  melody(
    'Minor pentatonic rock riff',
    BLUES_OR_ROCK,
    ['E4 G4 A4 B4 D5 E5:2', 'D5 B4 A4 G4 E4:2', 'E4 E4 G4 E4 A4 G4 E4:2'],
    { isSong: false },
  ),
  melody(
    'Blues scale lick',
    BLUES_OR_ROCK,
    ['A3 C4 D4 D#4 E4 G4 A4:2', 'A4 G4 E4 D#4 D4 C4 A3:2'],
    { isSong: false },
  ),
  melody('Sakura Sakura', NON_WESTERN, [
    'A4 A4 B4:2 A4 A4 B4:2',
    'A4 B4 C5 B4 A4 B4 A4 F4:2',
    'E4 C4 E4 F4 E4 E4 C4 B3:2',
  ]),
];

module.exports = { MELODIES };

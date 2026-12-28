'use strict';

const NOTE_OFFSETS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const ACCIDENTAL_OFFSETS = { '': 0, '#': 1, b: -1 };
const NOTE_PATTERN = /^([A-G])(#|b)?(\d)$/;

function parseNote(text) {
  const match = NOTE_PATTERN.exec(text);
  if (!match) throw new Error(`Invalid note: ${text}`);
  const [, letter, accidental = '', octave] = match;
  return NOTE_OFFSETS[letter] + ACCIDENTAL_OFFSETS[accidental] + (Number(octave) - 4) * 12;
}

function parsePhrase(text) {
  return text.trim().split(/\s+/).map(parseNote);
}

function melody(name, style, phrases) {
  return { name, style, phrases: phrases.map(parsePhrase) };
}

const MAJOR = 'major';
const MINOR_OR_MODAL = 'minor/modal';
const CHROMATIC = 'chromatic';
const BLUES_OR_ROCK = 'blues/rock';
const NON_WESTERN = 'non-western';

const MELODIES = [
  melody('Twinkle Twinkle', MAJOR, [
    'C4 C4 G4 G4 A4 A4 G4',
    'F4 F4 E4 E4 D4 D4 C4',
    'G4 G4 F4 F4 E4 E4 D4',
  ]),
  melody('Happy Birthday', MAJOR, [
    'G3 G3 A3 G3 C4 B3',
    'G3 G3 A3 G3 D4 C4',
    'G3 G3 G4 E4 C4 B3 A3',
    'F4 F4 E4 C4 D4 C4',
  ]),
  melody('Jingle Bells', MAJOR, [
    'E4 E4 E4 E4 E4 E4 E4 G4 C4 D4 E4',
    'F4 F4 F4 F4 F4 E4 E4',
    'E4 E4 D4 D4 E4 D4 G4',
  ]),
  melody('Mary Had a Little Lamb', MAJOR, [
    'E4 D4 C4 D4 E4 E4 E4',
    'D4 D4 D4 E4 G4 G4',
    'E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4',
  ]),
  melody('Ode to Joy', MAJOR, [
    'E4 E4 F4 G4 G4 F4 E4 D4',
    'C4 C4 D4 E4 E4 D4 D4',
    'C4 C4 D4 E4 D4 C4 C4',
  ]),
  melody('Deck the Halls (fa la la)', MAJOR, [
    'G4 F4 E4 D4 C4 D4 E4 C4',
    'D4 E4 F4 D4 E4 D4 C4 B3 C4',
  ]),
  melody('Frere Jacques', MAJOR, [
    'C4 D4 E4 C4 C4 D4 E4 C4',
    'E4 F4 G4 E4 F4 G4',
    'G4 A4 G4 F4 E4 C4 G4 A4 G4 F4 E4 C4',
    'C4 G3 C4 C4 G3 C4',
  ]),
  melody('Row Row Row Your Boat', MAJOR, [
    'C4 C4 C4 D4 E4',
    'E4 D4 E4 F4 G4',
    'C5 C5 C5 G4 G4 G4 E4 E4 E4 C4 C4 C4',
    'G4 F4 E4 D4 C4',
  ]),
  melody('London Bridge', MAJOR, [
    'G4 A4 G4 F4 E4 F4 G4',
    'D4 E4 F4 E4 F4 G4',
    'G4 A4 G4 F4 E4 F4 G4',
    'D4 G4 E4 C4',
  ]),
  melody('Old MacDonald', MAJOR, [
    'G4 G4 G4 D4 E4 E4 D4',
    'B4 B4 A4 A4 G4',
    'D4 G4 G4 G4 D4 E4 E4 D4',
    'B4 B4 A4 A4 G4',
  ]),
  melody('Yankee Doodle', MAJOR, [
    'C4 C4 D4 E4 C4 E4 D4 G3',
    'C4 C4 D4 E4 C4 B3',
    'C4 C4 D4 E4 F4 E4 D4 C4 B3 G3 A3 B3 C4 C4',
  ]),
  melody('Oh! Susanna', MAJOR, [
    'C4 D4 E4 G4 G4 A4 G4 E4 C4 D4 E4 E4 D4 C4 D4',
    'C4 D4 E4 G4 G4 A4 G4 E4 C4 D4 E4 E4 D4 D4 C4',
  ]),
  melody('Amazing Grace', MAJOR, [
    'D4 G4 B4 G4 B4 A4 G4 E4 D4',
    'D4 G4 B4 G4 B4 A4 D5',
    'B4 D5 B4 G4 D4 E4 G4 E4 D4',
    'D4 G4 B4 G4 B4 A4 G4',
  ]),
  melody('When the Saints Go Marching In', MAJOR, [
    'C4 E4 F4 G4',
    'C4 E4 F4 G4',
    'C4 E4 F4 G4 E4 C4 E4 D4',
    'E4 E4 D4 C4 C4 E4 G4 G4 F4',
  ]),
  melody('Auld Lang Syne', MAJOR, [
    'C4 F4 F4 F4 A4 G4 F4 G4 A4',
    'F4 F4 A4 C5 D5',
    'D5 C5 A4 A4 F4 G4 F4 G4 A4',
    'F4 D4 D4 C4 F4',
  ]),
  melody('Brahms Lullaby', MAJOR, [
    'E4 E4 G4 E4 E4 G4',
    'E4 G4 C5 B4 A4 A4 G4',
    'D4 E4 F4 D4 D4 E4 F4',
    'D4 F4 B4 A4 G4 B4 C5',
  ]),
  melody('Eine kleine Nachtmusik', MAJOR, [
    'G4 D4 G4 D4 G4 D4 G4 B4 D5',
    'C5 A4 C5 A4 C5 A4 F#4 A4 D4',
  ]),
  melody('Pachelbel Canon', MAJOR, [
    'F#5 E5 D5 C#5 B4 A4 B4 C#5',
    'D5 C#5 B4 A4 G4 F#4 G4 E4',
  ]),
  melody('La Cucaracha', MAJOR, [
    'C4 C4 C4 F4 A4',
    'C4 C4 C4 F4 A4',
    'F4 F4 E4 E4 D4 D4 C4',
  ]),
  melody('Scarborough Fair', MINOR_OR_MODAL, [
    'D4 D4 A4 A4 E4 F4 E4 D4',
    'A4 C5 D5 C5 A4 B4 G4 A4',
  ]),
  melody('Drunken Sailor', MINOR_OR_MODAL, [
    'A4 A4 A4 A4 A4 A4 A4 D4 F4 A4',
    'G4 G4 G4 G4 G4 G4 G4 C4 E4 G4',
    'A4 A4 A4 A4 A4 A4 A4 B4 C5 D5',
    'C5 A4 G4 E4 D4 D4',
  ]),
  melody('Korobeiniki (Tetris)', MINOR_OR_MODAL, [
    'E5 B4 C5 D5 C5 B4 A4 A4 C5 E5 D5 C5 B4 C5 D5 E5 C5 A4 A4',
    'D5 F5 A5 G5 F5 E5 C5 E5 D5 C5 B4 B4 C5 D5 E5 C5 A4 A4',
  ]),
  melody('Greensleeves', CHROMATIC, [
    'A4 C5 D5 E5 F5 E5 D5 B4 G4 A4 B4 C5 A4 A4 G#4 A4 B4 G#4 E4',
    'A4 C5 D5 E5 F5 E5 D5 B4 G4 A4 B4 C5 B4 A4 G#4 F#4 G#4 A4 A4',
  ]),
  melody('Fur Elise', CHROMATIC, [
    'E5 D#5 E5 D#5 E5 B4 D5 C5 A4',
    'C4 E4 A4 B4',
    'E4 G#4 B4 C5',
    'E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4',
    'C4 E4 A4 B4',
    'E4 C5 B4 A4',
  ]),
  melody('The Entertainer', CHROMATIC, [
    'D4 D#4 E4 C5 E4 C5 E4 C5',
    'C5 D5 D#5 E5 C5 D5 E5 B4 D5 C5',
  ]),
  melody('In the Hall of the Mountain King', CHROMATIC, [
    'B3 C#4 D4 E4 F#4 D4 F#4',
    'F4 C#4 F4',
    'E4 C4 E4',
    'B3 C#4 D4 E4 F#4 D4 F#4 B4 A4 F#4 D4 F#4 A4',
  ]),
  melody('Boogie bass line', BLUES_OR_ROCK, [
    'A3 C#4 E4 F#4 G4 F#4 E4 C#4',
    'D4 F#4 A4 B4 C5 B4 A4 F#4',
  ]),
  melody('Minor pentatonic rock riff', BLUES_OR_ROCK, [
    'E4 G4 A4 B4 D5 E5',
    'D5 B4 A4 G4 E4',
    'E4 E4 G4 E4 A4 G4 E4',
  ]),
  melody('Blues scale lick', BLUES_OR_ROCK, [
    'A3 C4 D4 D#4 E4 G4 A4',
    'A4 G4 E4 D#4 D4 C4 A3',
  ]),
  melody('Sakura Sakura', NON_WESTERN, [
    'A4 A4 B4 A4 A4 B4',
    'A4 B4 C5 B4 A4 B4 A4 F4',
    'E4 C4 E4 F4 E4 E4 C4 B3',
  ]),
];

module.exports = { MELODIES };

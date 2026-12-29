'use strict';

function letterKeys(letters) {
  return [...letters].map((letter) => ({ code: `Key${letter}`, label: letter }));
}

const KEYBOARD_ROWS = [
  [
    { code: 'Backquote' },
    { code: 'Digit1' },
    { code: 'Digit2' },
    { code: 'Digit3' },
    { code: 'Digit4' },
    { code: 'Digit5' },
    { code: 'Digit6' },
    { code: 'Digit7' },
    { code: 'Digit8' },
    { code: 'Digit9' },
    { code: 'Digit0' },
    { code: 'Minus' },
    { code: 'Equal' },
    { code: 'Backspace', width: 2 },
  ],
  [
    { code: 'Tab', width: 1.5 },
    ...letterKeys('QWERTYUIOP'),
    { code: 'BracketLeft' },
    { code: 'BracketRight' },
    { code: 'Backslash', width: 1.5 },
  ],
  [
    { code: 'CapsLock', width: 1.75 },
    ...letterKeys('ASDFGHJKL'),
    { code: 'Semicolon' },
    { code: 'Quote' },
    { code: 'Enter', width: 2.25 },
  ],
  [
    { code: 'ShiftLeft', width: 2.25 },
    ...letterKeys('ZXCVBNM'),
    { code: 'Comma' },
    { code: 'Period' },
    { code: 'Slash' },
    { code: 'ShiftRight', width: 2.75 },
  ],
  [
    { code: 'ControlLeft', width: 1.25 },
    { code: 'MetaLeft', width: 1.25 },
    { code: 'AltLeft', width: 1.25 },
    { code: 'Space', label: 'Space', width: 6.25 },
    { code: 'AltRight', width: 1.25 },
    { code: 'MetaRight', width: 1.25 },
    { code: 'ContextMenu', width: 1.25 },
    { code: 'ControlRight', width: 1.25 },
  ],
];

const COLUMNS_PER_UNIT = 4;

const C4_FREQUENCY = 261.63;

const NOTE_ATTACK_SECONDS = 0.005;
const NOTE_RELEASE_SECONDS = 0.08;
const NOTE_PEAK_GAIN = 0.3;

function semitoneToFrequency(semitone) {
  return C4_FREQUENCY * 2 ** (semitone / 12);
}

let audioContext = null;

function startNote(frequency) {
  audioContext ??= new AudioContext();
  const startTime = audioContext.currentTime;
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();

  oscillator.type = 'triangle';
  oscillator.frequency.value = frequency;
  envelope.gain.setValueAtTime(0, startTime);
  envelope.gain.linearRampToValueAtTime(NOTE_PEAK_GAIN, startTime + NOTE_ATTACK_SECONDS);

  oscillator.connect(envelope).connect(audioContext.destination);
  oscillator.start(startTime);

  return function stopNote() {
    const releaseTime = Math.max(audioContext.currentTime, startTime + NOTE_ATTACK_SECONDS);
    envelope.gain.setTargetAtTime(0, releaseTime, NOTE_RELEASE_SECONDS / 4);
    oscillator.stop(releaseTime + NOTE_RELEASE_SECONDS);
  };
}

const heldNotes = new Map();

function releaseNote(code) {
  heldNotes.get(code)?.();
  heldNotes.delete(code);
}

const keyboard = document.getElementById('keyboard');

const pressableKeys = new Map();

for (const row of KEYBOARD_ROWS) {
  const rowElement = document.createElement('div');
  rowElement.className = 'keyboard-row';

  for (const { code, label = '', width = 1 } of row) {
    const keyElement = document.createElement('div');
    keyElement.className = 'key';
    keyElement.textContent = label;
    keyElement.style.gridColumn = `span ${width * COLUMNS_PER_UNIT}`;
    rowElement.append(keyElement);

    if (label) {
      pressableKeys.set(code, keyElement);
    }
  }

  keyboard.append(rowElement);
}

const songSelect = document.getElementById('song-select');
const songText = document.getElementById('song-text');

const HOLD_MARK = '-';
const MIN_HELD_BEATS = 2;

let songNotes = [];
let currentNoteIndex = 0;
const heldNoteIndexes = new Map();

function showCurrentNote() {
  const heldIndexes = new Set(heldNoteIndexes.values());
  songNotes.forEach(({ element, holdElement }, index) => {
    const isHeld = heldIndexes.has(index);
    element.classList.toggle('is-current', index === currentNoteIndex || isHeld);
    holdElement?.classList.toggle('is-current', isHeld);
  });
}

function loadSong(song) {
  songText.replaceChildren();
  songNotes = [];
  currentNoteIndex = 0;
  heldNoteIndexes.clear();

  for (const { text, notes, beats } of song.phrases) {
    const phraseElement = document.createElement('div');
    [...text].forEach((character, index) => {
      const element = document.createElement('span');
      element.textContent = character;
      phraseElement.append(element);

      let holdElement = null;
      if (character !== ' ' && beats[index] >= MIN_HELD_BEATS) {
        holdElement = document.createElement('span');
        holdElement.textContent = HOLD_MARK;
        phraseElement.append(holdElement);
      }

      const isHeld = beats[index] >= MIN_HELD_BEATS;
      songNotes.push({ character, semitone: notes[index], element, holdElement, isHeld });
    });
    songText.append(phraseElement);
  }

  showCurrentNote();
}

function typedCharacter(code) {
  return code === 'Space' ? ' ' : code.slice('Key'.length).toLowerCase();
}

function handleTyped(code) {
  const currentNote = songNotes[currentNoteIndex];
  if (!currentNote || currentNote.character !== typedCharacter(code)) return;

  releaseNote(code);
  heldNotes.set(code, startNote(semitoneToFrequency(currentNote.semitone)));

  if (currentNote.isHeld) heldNoteIndexes.set(code, currentNoteIndex);
  currentNoteIndex = (currentNoteIndex + 1) % songNotes.length;
  showCurrentNote();
}

function handleReleased(code) {
  releaseNote(code);
  if (heldNoteIndexes.delete(code)) showCurrentNote();
}

const DEFAULT_SONG_NAME = 'Little Fugue (BWV 578)';

const sortedSongs = [...SONGS].sort((first, second) => first.name.localeCompare(second.name));

sortedSongs.forEach(({ name }, index) => {
  songSelect.add(new Option(name, index, name === DEFAULT_SONG_NAME, name === DEFAULT_SONG_NAME));
});

songSelect.addEventListener('change', () => {
  loadSong(sortedSongs[songSelect.value]);
  songSelect.blur();
});

loadSong(sortedSongs[songSelect.value]);

document.addEventListener('keydown', (event) => {
  const keyElement = pressableKeys.get(event.code);
  if (!keyElement) return;

  event.preventDefault();
  keyElement.classList.add('is-pressed');

  if (!event.repeat) handleTyped(event.code);
});

document.addEventListener('keyup', (event) => {
  pressableKeys.get(event.code)?.classList.remove('is-pressed');
  handleReleased(event.code);
});

window.addEventListener('blur', () => {
  for (const [code, keyElement] of pressableKeys) {
    keyElement.classList.remove('is-pressed');
    handleReleased(code);
  }
});

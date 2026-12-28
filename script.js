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

document.addEventListener('keydown', (event) => {
  const keyElement = pressableKeys.get(event.code);
  if (!keyElement) return;

  event.preventDefault();
  keyElement.classList.add('is-pressed');
});

document.addEventListener('keyup', (event) => {
  pressableKeys.get(event.code)?.classList.remove('is-pressed');
});

window.addEventListener('blur', () => {
  for (const keyElement of pressableKeys.values()) {
    keyElement.classList.remove('is-pressed');
  }
});

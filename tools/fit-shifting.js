'use strict';

const { LAYOUTS } = require('./layouts');
const { MELODIES } = require('./melodies');
const { loadCommonWords, loadNearWords } = require('./words');

const MIN_WORD_LENGTH = 2;
const MAX_WORD_LENGTH = 13;
const MAX_SHIFT = 24;
const SHIFTS = Array.from({ length: MAX_SHIFT * 2 + 1 }, (_, index) => index - MAX_SHIFT);

const NOTE_SCORE = 2;
const WORD_COST = 3;
const COMMON_RANK_LIMIT = 1000;
const COMMON_WORD_BONUS = 1;
const SHIFT_BASE_COST = 1;
const SHIFT_COST_PER_SEMITONE = 0.25;
const NEAR_WORD_PENALTY = 2;
const NEAR_WORD_MIN_BASE_LENGTH = 3;
const TWO_LETTER_WORDS = new Set(
  'am an as at be by do go he if in is it me my no of oh ok on or so to up us we'.split(' '),
);

const SHOW_DETAILS = process.argv.includes('--details');
const USE_NEAR_WORDS = process.argv.includes('--near-words');
const KEEP_CONTOUR = process.argv.includes('--keep-contour');
const TOLERANCE = Number(
  process.argv.find((argument) => argument.startsWith('--tolerance='))?.split('=')[1] ?? 0,
);
const LIE_COST_PER_SEMITONE = 0.5;
const LETTER_FREQUENCY_ORDER = 'etaoinshrdlcumwfgypbvkjxqz';
const UNPLAYABLE = '?';
const LAYOUT_LABELS = {
  'piano-chromatic': 'piano',
  'wicki-hayden': 'wicki',
  'diatonic-isomorphic': 'dia-iso',
  'pentatonic-isomorphic': 'pent-iso',
  'pentatonic-octave-rows': 'pent-oct',
  'mirrored-pentatonic': 'mirror',
  'mirrored-pentatonic-offset': 'mirror+',
};
const CELL_WIDTH = 9;

function shapeOf(pitches) {
  return pitches
    .slice(1)
    .map((pitch, index) => pitch - pitches[index])
    .join(',');
}

function indexWordsByShape(layout, entries) {
  const wordsByShape = new Map();
  for (const entry of entries) {
    const pitches = [...entry.word].map((letter) => layout.get(letter));
    const shape = shapeOf(pitches);
    const wordsByFirstPitch = wordsByShape.get(shape) ?? new Map();
    if (!wordsByFirstPitch.has(pitches[0])) wordsByFirstPitch.set(pitches[0], entry);
    wordsByShape.set(shape, wordsByFirstPitch);
  }
  return wordsByShape;
}

function indexWordsByLength(layout, entries) {
  const wordsByLength = new Map();
  for (const entry of entries) {
    const pitches = [...entry.word].map((letter) => layout.get(letter));
    const words = wordsByLength.get(pitches.length) ?? [];
    words.push({ entry, pitches });
    wordsByLength.set(pitches.length, words);
  }
  return wordsByLength;
}

function hasSameContour(chunk, pitches) {
  for (let index = 1; index < chunk.length; index += 1) {
    const chunkDirection = Math.sign(chunk[index] - chunk[index - 1]);
    const wordDirection = Math.sign(pitches[index] - pitches[index - 1]);
    if (chunkDirection !== wordDirection) return false;
  }
  return true;
}

function exactMatches(chunk, layoutIndex) {
  const wordsByFirstPitch = layoutIndex.wordsByShape.get(shapeOf(chunk));
  if (!wordsByFirstPitch) return [];
  return [...wordsByFirstPitch]
    .map(([firstPitch, entry]) => ({ shift: chunk[0] - firstPitch, entry, lie: 0 }))
    .filter(({ shift }) => Math.abs(shift) <= MAX_SHIFT);
}

function approximateMatches(chunk, layoutIndex) {
  const bestByShift = new Map();
  for (const { entry, pitches } of layoutIndex.wordsByLength.get(chunk.length) ?? []) {
    let lowestDifference = Infinity;
    let highestDifference = -Infinity;
    for (let index = 0; index < chunk.length; index += 1) {
      const difference = chunk[index] - pitches[index];
      lowestDifference = Math.min(lowestDifference, difference);
      highestDifference = Math.max(highestDifference, difference);
    }
    if (highestDifference - lowestDifference > 2 * TOLERANCE) continue;
    if (KEEP_CONTOUR && !hasSameContour(chunk, pitches)) continue;

    const lowestShift = Math.max(-MAX_SHIFT, highestDifference - TOLERANCE);
    const highestShift = Math.min(MAX_SHIFT, lowestDifference + TOLERANCE);
    for (let shift = lowestShift; shift <= highestShift; shift += 1) {
      const lie = chunk.reduce((sum, note, index) => sum + Math.abs(note - pitches[index] - shift), 0);
      const score = wordScore(entry) - LIE_COST_PER_SEMITONE * lie;
      if (score > (bestByShift.get(shift)?.score ?? -Infinity)) {
        bestByShift.set(shift, { shift, entry, lie, score });
      }
    }
  }
  return [...bestByShift.values()];
}

function matchesFor(chunk, layoutIndex) {
  const key = chunk.join(',');
  if (!layoutIndex.matchCache.has(key)) {
    const matches = TOLERANCE > 0 ? approximateMatches(chunk, layoutIndex) : exactMatches(chunk, layoutIndex);
    layoutIndex.matchCache.set(key, matches);
  }
  return layoutIndex.matchCache.get(key);
}

function shiftCost(fromShift, toShift, allowShifts) {
  if (fromShift === toShift) return 0;
  if (!allowShifts) return Infinity;
  return SHIFT_BASE_COST + SHIFT_COST_PER_SEMITONE * Math.abs(toShift - fromShift);
}

function wordScore({ word, rank, base }) {
  if (base) return NOTE_SCORE * word.length - WORD_COST - NEAR_WORD_PENALTY;
  const commonBonus = rank < COMMON_RANK_LIMIT ? COMMON_WORD_BONUS : 0;
  return NOTE_SCORE * word.length - WORD_COST + commonBonus;
}

function flattenPhrases(phrases) {
  const notes = [];
  const phraseIds = [];
  phrases.forEach((phrase, phraseId) => {
    for (const note of phrase) {
      notes.push(note);
      phraseIds.push(phraseId);
    }
  });
  return { notes, phraseIds };
}

function fitWithShifts(phrases, layoutIndex, allowShifts) {
  const { notes, phraseIds } = flattenPhrases(phrases);
  const stateCount = SHIFTS.length;
  const scores = Array.from({ length: notes.length + 1 }, () => new Array(stateCount).fill(-Infinity));
  const steps = Array.from({ length: notes.length + 1 }, () => new Array(stateCount).fill(null));
  scores[0].fill(0);

  const incoming = [];
  const bestIncoming = (position) => {
    if (incoming[position]) return incoming[position];
    incoming[position] = SHIFTS.map((toShift) => {
      let best = { score: -Infinity, fromIndex: -1 };
      SHIFTS.forEach((fromShift, fromIndex) => {
        const score = scores[position][fromIndex] - shiftCost(fromShift, toShift, allowShifts);
        if (score > best.score) best = { score, fromIndex };
      });
      return best;
    });
    return incoming[position];
  };

  for (let end = 1; end <= notes.length; end += 1) {
    for (let index = 0; index < stateCount; index += 1) {
      scores[end][index] = scores[end - 1][index];
      steps[end][index] = { kind: 'gap', start: end - 1, fromIndex: index };
    }

    const earliestStart = Math.max(0, end - MAX_WORD_LENGTH);
    for (let start = end - MIN_WORD_LENGTH; start >= earliestStart; start -= 1) {
      if (phraseIds[start] !== phraseIds[end - 1]) break;
      const chunk = notes.slice(start, end);
      for (const { shift, entry, lie } of matchesFor(chunk, layoutIndex)) {
        const shiftIndex = shift + MAX_SHIFT;
        const { score: incomingScore, fromIndex } = bestIncoming(start)[shiftIndex];
        const score = incomingScore + wordScore(entry) - LIE_COST_PER_SEMITONE * lie;
        if (score > scores[end][shiftIndex]) {
          scores[end][shiftIndex] = score;
          steps[end][shiftIndex] = { kind: 'word', start, fromIndex, entry, lie };
        }
      }
    }
  }

  return backtrack(scores, steps, notes, phraseIds);
}

function backtrack(scores, steps, notes, phraseIds) {
  let index = scores[notes.length].indexOf(Math.max(...scores[notes.length]));
  const parts = [];
  for (let end = notes.length; end > 0; ) {
    const step = steps[end][index];
    parts.unshift({
      kind: step.kind,
      start: step.start,
      length: end - step.start,
      shift: SHIFTS[index],
      phraseId: phraseIds[step.start],
      note: notes[step.start],
      ...(step.entry ?? {}),
      lie: step.lie ?? 0,
    });
    end = step.start;
    index = step.fromIndex;
  }
  return parts;
}

function summarize(parts) {
  const words = parts.filter((part) => part.kind === 'word');
  const shiftSizes = words
    .slice(1)
    .map((word, index) => Math.abs(word.shift - words[index].shift))
    .filter((size) => size > 0);
  return {
    notes: parts.reduce((sum, part) => sum + part.length, 0),
    wordNotes: words.reduce((sum, word) => sum + word.length, 0),
    wordCount: words.length,
    commonWordCount: words.filter((word) => !word.base && word.rank < COMMON_RANK_LIMIT).length,
    nearWordCount: words.filter((word) => word.base).length,
    boundaries: Math.max(0, words.length - 1),
    shiftCount: shiftSizes.length,
    shiftTotal: shiftSizes.reduce((sum, size) => sum + size, 0),
    lieTotal: words.reduce((sum, word) => sum + word.lie, 0),
  };
}

function emptyTotals() {
  return {
    notes: 0,
    wordNotes: 0,
    wordCount: 0,
    commonWordCount: 0,
    nearWordCount: 0,
    boundaries: 0,
    shiftCount: 0,
    shiftTotal: 0,
    lieTotal: 0,
  };
}

function addTotals(total, summary) {
  for (const key of Object.keys(total)) total[key] += summary[key];
}

function formatShift(shift) {
  return shift >= 0 ? `+${shift}` : `${shift}`;
}

function lettersByPitchOf(layout) {
  const lettersByPitch = new Map();
  for (const letter of LETTER_FREQUENCY_ORDER) {
    const pitch = layout.get(letter);
    if (!lettersByPitch.has(pitch)) lettersByPitch.set(pitch, letter);
  }
  return lettersByPitch;
}

function gapLetter(part, lettersByPitch) {
  const pitch = part.note - part.shift;
  for (let distance = 0; distance <= TOLERANCE; distance += 1) {
    const letter = lettersByPitch.get(pitch - distance) ?? lettersByPitch.get(pitch + distance);
    if (letter) return letter.toUpperCase() + '~'.repeat(distance);
  }
  return UNPLAYABLE;
}

function renderParts(parts, lettersByPitch) {
  let text = '';
  let currentShift = null;
  let currentPhrase = parts[0]?.phraseId;
  for (const part of parts) {
    if (part.phraseId !== currentPhrase) {
      text += ' /';
      currentPhrase = part.phraseId;
    }
    if (part.kind === 'gap') {
      text += ` ${gapLetter(part, lettersByPitch)}`;
      continue;
    }
    if (part.shift !== currentShift) {
      text += ` [${formatShift(part.shift)}]`;
      currentShift = part.shift;
    }
    text += part.base ? ` ${part.word}(${part.base})` : ` ${part.word}`;
    if (part.lie > 0) text += '~'.repeat(part.lie);
  }
  return text.trim();
}

function percent(part, whole) {
  return whole ? Math.round((part / whole) * 100) : 0;
}

const commonWords = loadCommonWords({ minLength: MIN_WORD_LENGTH }).filter(
  (word) => word.length > 2 || TWO_LETTER_WORDS.has(word),
);
const realWordEntries = commonWords.map((word, rank) => ({ word, rank }));
const nearWordEntries = USE_NEAR_WORDS
  ? loadNearWords(commonWords, { minBaseLength: NEAR_WORD_MIN_BASE_LENGTH })
  : [];
const vocabulary = [...realWordEntries, ...nearWordEntries];
const layouts = Object.entries(LAYOUTS).map(([name, layout]) => ({
  name,
  label: LAYOUT_LABELS[name],
  lettersByPitch: lettersByPitchOf(layout),
  wordsByShape: indexWordsByShape(layout, vocabulary),
  wordsByLength: TOLERANCE > 0 ? indexWordsByLength(layout, vocabulary) : null,
  matchCache: new Map(),
}));

const results = MELODIES.map((melody) => ({
  melody,
  byLayout: layouts.map((layout) => {
    const fixedParts = fitWithShifts(melody.phrases, layout, false);
    const shiftingParts = fitWithShifts(melody.phrases, layout, true);
    return {
      layout,
      fixed: summarize(fixedParts),
      shifting: summarize(shiftingParts),
      shiftingParts,
    };
  }),
}));

function header(labelWidth) {
  return ''.padEnd(labelWidth) + layouts.map(({ label }) => label.padStart(CELL_WIDTH)).join('');
}

const nameWidth = Math.max(...MELODIES.map(({ name }) => name.length));
const styleWidth = Math.max(...MELODIES.map(({ style }) => style.length));
const songLabelWidth = nameWidth + styleWidth + 2;

console.log('Cells show % of notes covered by real words: keyboard fixed / keyboard shifting.\n');
console.log(header(songLabelWidth));
for (const { melody, byLayout } of results) {
  const cells = byLayout.map(({ fixed, shifting }) =>
    `${percent(fixed.wordNotes, fixed.notes)}/${percent(shifting.wordNotes, shifting.notes)}`.padStart(CELL_WIDTH),
  );
  console.log(`${melody.name.padEnd(nameWidth)}  ${melody.style.padEnd(styleWidth)}${cells.join('')}`);
}

const styles = [...new Set(MELODIES.map(({ style }) => style))];
const groups = [
  ...styles.map((style) => [style, results.filter(({ melody }) => melody.style === style)]),
  ['all songs', results],
];
const groupLabelWidth = styleWidth + 12;

const groupTotals = groups.map(([groupName, groupResults]) => {
  const totals = layouts.map(() => ({ fixed: emptyTotals(), shifting: emptyTotals() }));
  for (const { byLayout } of groupResults) {
    byLayout.forEach(({ fixed, shifting }, index) => {
      addTotals(totals[index].fixed, fixed);
      addTotals(totals[index].shifting, shifting);
    });
  }
  return { label: `${groupName} (${groupResults.length})`, totals };
});

console.log(`\n${header(groupLabelWidth)}`);
for (const { label, totals } of groupTotals) {
  const cells = totals.map(({ fixed, shifting }) =>
    `${percent(fixed.wordNotes, fixed.notes)}/${percent(shifting.wordNotes, shifting.notes)}`.padStart(CELL_WIDTH),
  );
  console.log(`${label.padEnd(groupLabelWidth)}${cells.join('')}`);
}

const allTotals = groupTotals.at(-1).totals.map(({ shifting }) => shifting);
const statRows = [
  ['coverage %', (total) => percent(total.wordNotes, total.notes)],
  ['near-words %', (total) => percent(total.nearWordCount, total.wordCount)],
  ['avg word length', (total) => (total.wordNotes / total.wordCount).toFixed(2)],
  [`top-${COMMON_RANK_LIMIT} words %`, (total) => percent(total.commonWordCount, total.wordCount)],
  ['words between shifts', (total) => (total.boundaries / Math.max(1, total.shiftCount)).toFixed(2)],
  ['avg lie per letter', (total) => (total.lieTotal / Math.max(1, total.wordNotes)).toFixed(2)],
  ['avg shift (semitones)', (total) => (total.shiftTotal / Math.max(1, total.shiftCount)).toFixed(1)],
];
console.log(`\nWith shifting, all songs:\n${header(groupLabelWidth)}`);
for (const [label, format] of statRows) {
  console.log(label.padEnd(groupLabelWidth) + allTotals.map((total) => `${format(total)}`.padStart(CELL_WIDTH)).join(''));
}

if (SHOW_DETAILS) {
  for (const { melody, byLayout } of results) {
    console.log(`\n=== ${melody.name} ===`);
    for (const { layout, shiftingParts } of byLayout) {
      console.log(`${layout.label.padEnd(9)} ${renderParts(shiftingParts, layout.lettersByPitch)}`);
    }
  }
}

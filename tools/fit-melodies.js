'use strict';

const { LAYOUTS, pitchName } = require('./layouts');
const { MELODIES } = require('./melodies');
const { couldBecomeSayable, isSayable, loadCommonWords } = require('./words');

const LETTER_FREQUENCY_ORDER = 'etaoinshrdlcumwfgypbvkjxqz';

const MIN_CHUNK_LENGTH = 2;
const MAX_SAYABLE_CHUNK_LENGTH = 8;
const MAX_WORD_CHUNK_LENGTH = 13;
const WORD_WEIGHT = 2;
const SAYABLE_WEIGHT = 1;
const CHUNK_PENALTY = 1;
const TRANSPOSITIONS = Array.from({ length: 61 }, (_, index) => index - 24);
const GAP = '_';

function findSayable(letterOptions, prefix = '') {
  if (prefix.length === letterOptions.length) return isSayable(prefix) ? prefix : null;
  for (const letter of letterOptions[prefix.length]) {
    const candidate = prefix + letter;
    if (!couldBecomeSayable(candidate)) continue;
    const found = findSayable(letterOptions, candidate);
    if (found) return found;
  }
  return null;
}

function prepareLayout(layout, commonWords) {
  const lettersByPitch = new Map();
  for (const letter of LETTER_FREQUENCY_ORDER) {
    const pitch = layout.get(letter);
    lettersByPitch.set(pitch, [...(lettersByPitch.get(pitch) ?? []), letter]);
  }

  const wordsByMelody = new Map();
  for (const word of commonWords) {
    const key = [...word].map((letter) => layout.get(letter)).join(',');
    if (!wordsByMelody.has(key)) wordsByMelody.set(key, word);
  }

  const sayableCache = new Map();
  function sayableFor(notes) {
    const key = notes.join(',');
    if (!sayableCache.has(key)) {
      const letterOptions = notes.map((note) => lettersByPitch.get(note) ?? []);
      sayableCache.set(key, letterOptions.every((options) => options.length) ? findSayable(letterOptions) : null);
    }
    return sayableCache.get(key);
  }

  return { lettersByPitch, wordsByMelody, sayableFor };
}

function isBetterFit(candidate, current) {
  if (!current) return true;
  if (candidate.score !== current.score) return candidate.score > current.score;
  return candidate.parts.length < current.parts.length;
}

function fitPhrase(notes, preparedLayout) {
  const best = [{ score: 0, parts: [] }];
  for (let end = 1; end <= notes.length; end += 1) {
    let bestHere = null;
    const consider = (start, part, score) => {
      const candidate = { score: best[start].score + score, parts: [...best[start].parts, part] };
      if (isBetterFit(candidate, bestHere)) bestHere = candidate;
    };

    consider(end - 1, { kind: 'gap', text: GAP, length: 1 }, 0);
    for (let start = Math.max(0, end - MAX_WORD_CHUNK_LENGTH); start <= end - MIN_CHUNK_LENGTH; start += 1) {
      const chunk = notes.slice(start, end);
      const word = preparedLayout.wordsByMelody.get(chunk.join(','));
      if (word) {
        consider(start, { kind: 'word', text: word, length: chunk.length }, WORD_WEIGHT * chunk.length - CHUNK_PENALTY);
      } else if (chunk.length <= MAX_SAYABLE_CHUNK_LENGTH) {
        const sayable = preparedLayout.sayableFor(chunk);
        if (sayable) {
          consider(start, { kind: 'sayable', text: sayable, length: chunk.length }, SAYABLE_WEIGHT * chunk.length - CHUNK_PENALTY);
        }
      }
    }
    best[end] = bestHere;
  }
  return best[notes.length];
}

function mergeGaps(parts) {
  const merged = [];
  for (const part of parts) {
    const lastPart = merged.at(-1);
    if (part.kind === 'gap' && lastPart?.kind === 'gap') {
      lastPart.text += GAP;
    } else {
      merged.push({ ...part });
    }
  }
  return merged;
}

function fitMelody(phrases, preparedLayout) {
  let bestFit = null;
  for (const transposition of TRANSPOSITIONS) {
    const phraseFits = phrases.map((phrase) =>
      fitPhrase(phrase.map((note) => note + transposition), preparedLayout),
    );
    const score = phraseFits.reduce((sum, fit) => sum + fit.score, 0);
    const chunkCount = phraseFits.reduce((sum, fit) => sum + fit.parts.length, 0);
    const isBetter =
      !bestFit ||
      score > bestFit.score ||
      (score === bestFit.score && chunkCount < bestFit.chunkCount);
    if (isBetter) bestFit = { transposition, phraseFits, score, chunkCount };
  }
  return bestFit;
}

function countNotes(fit, kinds) {
  return fit.phraseFits
    .flatMap((phraseFit) => phraseFit.parts)
    .filter((part) => kinds.includes(part.kind))
    .reduce((sum, part) => sum + part.length, 0);
}

function renderPart(part) {
  return part.kind === 'word' ? part.text.toUpperCase() : part.text;
}

const commonWords = loadCommonWords({ minLength: MIN_CHUNK_LENGTH });
const preparedLayouts = Object.entries(LAYOUTS).map(([name, layout]) => [
  name,
  prepareLayout(layout, commonWords),
]);
const SHOW_DETAILS = process.argv.includes('--details');
const LAYOUT_LABELS = {
  'piano-chromatic': 'piano',
  'wicki-hayden': 'wicki',
  'diatonic-isomorphic': 'dia-iso',
  'pentatonic-isomorphic': 'pent-iso',
  'pentatonic-octave-rows': 'pent-oct',
  'mirrored-pentatonic': 'mirror',
  'mirrored-pentatonic-offset': 'mirror+',
};
const NAME_WIDTH = Math.max(...MELODIES.map(({ name }) => name.length));
const STYLE_WIDTH = Math.max(...MELODIES.map(({ style }) => style.length));
const CELL_WIDTH = 9;

function emptyTotal() {
  return { notes: 0, words: 0, sayable: 0 };
}

function addToTotal(total, result) {
  total.notes += result.noteCount;
  total.words += result.wordNotes;
  total.sayable += result.sayableNotes;
}

function formatCell(words, sayable, notes) {
  const wordShare = Math.round((words / notes) * 100);
  const sayableShare = Math.round((sayable / notes) * 100);
  return `${wordShare}/${sayableShare}`.padStart(CELL_WIDTH);
}

function formatRow(label, width, totalsByLayout) {
  const cells = preparedLayouts.map(([layoutName]) => {
    const { words, sayable, notes } = totalsByLayout.get(layoutName);
    return formatCell(words, sayable, notes);
  });
  return `${label.padEnd(width)}${cells.join('')}`;
}

function header(width) {
  const labels = preparedLayouts.map(([layoutName]) => LAYOUT_LABELS[layoutName].padStart(CELL_WIDTH));
  return `${''.padEnd(width)}${labels.join('')}`;
}

function renderFit(fit) {
  return fit.phraseFits
    .map((phraseFit) => mergeGaps(phraseFit.parts).map(renderPart).join(' '))
    .join(' / ');
}

const results = MELODIES.map((melody) => {
  const noteCount = melody.phrases.flat().length;
  const byLayout = new Map(
    preparedLayouts.map(([layoutName, preparedLayout]) => {
      const fit = fitMelody(melody.phrases, preparedLayout);
      return [
        layoutName,
        {
          fit,
          noteCount,
          wordNotes: countNotes(fit, ['word']),
          sayableNotes: countNotes(fit, ['word', 'sayable']),
        },
      ];
    }),
  );
  return { melody, byLayout };
});

const songLabelWidth = NAME_WIDTH + STYLE_WIDTH + 2;
console.log('Cells show % of notes covered by real words / by real or sayable letters.\n');
console.log(header(songLabelWidth));
for (const { melody, byLayout } of results) {
  const totalsByLayout = new Map();
  for (const [layoutName, result] of byLayout) {
    const total = emptyTotal();
    addToTotal(total, result);
    totalsByLayout.set(layoutName, total);
  }
  const label = `${melody.name.padEnd(NAME_WIDTH)}  ${melody.style}`;
  console.log(formatRow(label, songLabelWidth, totalsByLayout));
}

const styles = [...new Set(MELODIES.map(({ style }) => style))];
const groups = [
  ...styles.map((style) => [style, results.filter(({ melody }) => melody.style === style)]),
  ['all songs', results],
];
console.log(`\n${header(STYLE_WIDTH + 12)}`);
for (const [groupName, groupResults] of groups) {
  const totalsByLayout = new Map(preparedLayouts.map(([layoutName]) => [layoutName, emptyTotal()]));
  for (const { byLayout } of groupResults) {
    for (const [layoutName, result] of byLayout) addToTotal(totalsByLayout.get(layoutName), result);
  }
  console.log(formatRow(`${groupName} (${groupResults.length})`, STYLE_WIDTH + 12, totalsByLayout));
}

if (SHOW_DETAILS) {
  for (const { melody, byLayout } of results) {
    console.log(`\n=== ${melody.name} ===`);
    for (const [layoutName, { fit }] of byLayout) {
      console.log(`${LAYOUT_LABELS[layoutName].padEnd(9)} ${pitchName(fit.transposition).padEnd(4)} ${renderFit(fit)}`);
    }
  }
}

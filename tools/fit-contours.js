'use strict';

const fs = require('node:fs');

const { MELODIES } = require('./melodies');
const { loadCommonWords } = require('./words');

const LETTERS_LOW_TO_HIGH = 'qazwsxedcrfvtgbyhnujmikolp';
const MAX_WORD_NOTES = 24;
const LETTER_NOTE_SCORE = 2;
const REPEAT_NOTE_SCORE = Number(process.argv.find((argument) => argument.startsWith('--repeat-score='))?.split('=')[1] ?? 2);
const SPACE_NOTE_SCORE = Number(process.argv.find((argument) => argument.startsWith('--space-score='))?.split('=')[1] ?? 0);
const WORD_COST = Number(process.argv.find((argument) => argument.startsWith('--word-cost='))?.split('=')[1] ?? 3);
const COMMON_RANK_LIMIT = 1000;
const COMMON_WORD_BONUS = 1;
const SHORT_WORDS = new Set(
  'a i am an as at be by do go he if in is it me my no of oh ok on or so to up us we'.split(' '),
);
const GAP = '_';
const SPACE = ' ';
const VISIBLE_SPACE = '␣';

const WHOLE_PHRASE = process.argv.includes('--whole-phrase');
const EXPORT_PATH = process.argv.find((argument) => argument.startsWith('--export='))?.split('=')[1];

const START = { kind: 'start' };

function direction(from, to) {
  return Math.sign(to - from);
}

function letterHeight(letter) {
  return LETTERS_LOW_TO_HIGH.indexOf(letter);
}

function runsOf(values) {
  const runs = [];
  for (const value of values) {
    const lastRun = runs.at(-1);
    if (lastRun && lastRun.value === value) {
      lastRun.count += 1;
    } else {
      runs.push({ value, count: 1 });
    }
  }
  return runs;
}

function contourOfRuns(runs) {
  return runs
    .slice(1)
    .map((run, index) => direction(runs[index].value, run.value))
    .join(',');
}

function indexWords(words) {
  const wordsByContour = new Map();
  words.forEach((word, rank) => {
    const letterRuns = runsOf([...word].map(letterHeight));
    const contour = contourOfRuns(letterRuns);
    const entries = wordsByContour.get(contour) ?? [];
    entries.push({ word, rank, letterCounts: letterRuns.map((run) => run.count) });
    wordsByContour.set(contour, entries);
  });
  return wordsByContour;
}

function fitsRunLengths(entry, noteRuns) {
  return entry.letterCounts.every((count, index) => count <= noteRuns[index].count);
}

function typedText(word, noteRuns) {
  return runsOf([...word])
    .map((run, index) => run.value.repeat(noteRuns[index].count))
    .join('');
}

function wordScore(entry, noteCount) {
  const commonBonus = entry.rank < COMMON_RANK_LIMIT ? COMMON_WORD_BONUS : 0;
  const repeatCount = noteCount - entry.word.length;
  return LETTER_NOTE_SCORE * entry.word.length + REPEAT_NOTE_SCORE * repeatCount - WORD_COST + commonBonus;
}

function stateKey(state) {
  return state.kind === 'start'
    ? state.kind
    : `${state.kind}:${state.lastLetter}:${state.lastNote}:${state.lastWordLength}`;
}

function canStartWordAfter(state, word, notes, start) {
  if (state.kind === 'word') return false;
  if (word.length === 1 && state.lastWordLength === 1) return false;
  if (state.kind !== 'space' || !WHOLE_PHRASE || !state.lastLetter) return true;
  return (
    direction(letterHeight(state.lastLetter), letterHeight(word[0])) === direction(state.lastNote, notes[start])
  );
}

function isBetterFit(candidate, current) {
  if (!current) return true;
  if (candidate.score !== current.score) return candidate.score > current.score;
  return candidate.parts.length < current.parts.length;
}

function fitPhrase(notes, wordsByContour, { leadingSpace, trailingSpace }) {
  const best = Array.from({ length: notes.length + 1 }, () => new Map());
  if (leadingSpace) {
    best[1].set('leading', {
      state: { kind: 'space' },
      score: SPACE_NOTE_SCORE,
      parts: [{ kind: 'space', noteCount: 1 }],
    });
  } else {
    best[0].set(stateKey(START), { state: START, score: 0, parts: [] });
  }

  const consider = (end, candidate) => {
    const key = stateKey(candidate.state);
    if (isBetterFit(candidate, best[end].get(key))) best[end].set(key, candidate);
  };

  for (let start = 0; start < notes.length; start += 1) {
    for (const fit of best[start].values()) {
      const { state } = fit;

      if (state.kind !== 'space') {
        consider(start + 1, {
          state,
          score: fit.score,
          parts: [...fit.parts, { kind: 'gap', noteCount: 1 }],
        });
      }

      if (state.kind === 'word') {
        consider(start + 1, {
          state: { ...state, kind: 'space' },
          score: fit.score + SPACE_NOTE_SCORE,
          parts: [...fit.parts, { kind: 'space', noteCount: 1 }],
        });
        continue;
      }

      for (let end = start + 1; end <= Math.min(notes.length, start + MAX_WORD_NOTES); end += 1) {
        const chunkRuns = runsOf(notes.slice(start, end));
        const entries = wordsByContour.get(contourOfRuns(chunkRuns));
        if (!entries) continue;

        const bestByLastLetter = new Map();
        for (const entry of entries) {
          const lastLetter = entry.word.at(-1);
          if (bestByLastLetter.has(lastLetter)) continue;
          if (!fitsRunLengths(entry, chunkRuns)) continue;
          if (!canStartWordAfter(state, entry.word, notes, start)) continue;
          bestByLastLetter.set(lastLetter, entry);
        }

        const noteCount = end - start;
        for (const [lastLetter, entry] of bestByLastLetter) {
          consider(end, {
            state: { kind: 'word', lastLetter, lastNote: notes[end - 1], lastWordLength: entry.word.length },
            score: fit.score + wordScore(entry, noteCount),
            parts: [...fit.parts, { kind: 'word', ...entry, text: typedText(entry.word, chunkRuns), noteCount }],
          });
        }
      }
    }
  }

  const endsWithSpace = (fit) => fit.parts.at(-1)?.kind === 'space';
  const finished = [...best[notes.length].values()].filter((fit) =>
    trailingSpace ? endsWithSpace(fit) && fit.parts.length > 1 : fit.state.kind !== 'space',
  );
  return finished.reduce((winner, fit) => (isBetterFit(fit, winner) ? fit : winner), null);
}

function fitSong(phrases, wordsByContour) {
  const variants = [false, true].flatMap((leadingSpace) =>
    [false, true].map((trailingSpace) => ({ leadingSpace, trailingSpace })),
  );
  let chains = [{ score: 0, fits: [], trailingSpace: false }];

  phrases.forEach((notes, index) => {
    const isFirst = index === 0;
    const isLast = index === phrases.length - 1;
    const nextChains = [];
    for (const variant of variants) {
      if (isFirst && variant.leadingSpace) continue;
      if (isLast && variant.trailingSpace) continue;
      const fit = fitPhrase(notes, wordsByContour, variant);
      if (!fit) continue;
      for (const chain of chains) {
        const needsLeadingSpace = !isFirst && !chain.trailingSpace;
        if (variant.leadingSpace !== needsLeadingSpace) continue;
        const candidate = { score: chain.score + fit.score, fits: [...chain.fits, fit], trailingSpace: variant.trailingSpace };
        const sameEnding = nextChains.findIndex((other) => other.trailingSpace === candidate.trailingSpace);
        if (sameEnding === -1) nextChains.push(candidate);
        else if (candidate.score > nextChains[sameEnding].score) nextChains[sameEnding] = candidate;
      }
    }
    chains = nextChains;
  });

  return chains.reduce((winner, chain) => (chain.score > winner.score ? chain : winner)).fits;
}

function render(parts) {
  return parts
    .map((part, index) => {
      if (part.kind === 'gap') return GAP;
      if (part.kind === 'word') return part.text;
      return index === 0 || index === parts.length - 1 ? VISIBLE_SPACE : SPACE;
    })
    .join('');
}

function chartPhrase(notes, beats, parts) {
  let text = '';
  const playedNotes = [];
  const playedBeats = [];
  let noteIndex = 0;
  for (const part of parts) {
    if (part.kind !== 'gap') {
      text += part.kind === 'space' ? SPACE : part.text;
      playedNotes.push(...notes.slice(noteIndex, noteIndex + part.noteCount));
      playedBeats.push(...beats.slice(noteIndex, noteIndex + part.noteCount));
    }
    noteIndex += part.noteCount;
  }
  return { text, notes: playedNotes, beats: playedBeats };
}

function quote(text) {
  return `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function songsFileContents(charts) {
  const songs = charts.map(({ name, phrases }) => {
    const phraseLines = phrases.map(
      ({ text, notes, beats }) =>
        `      { text: ${quote(text)}, notes: [${notes.join(', ')}], beats: [${beats.join(', ')}] },`,
    );
    return [`  {`, `    name: ${quote(name)},`, `    phrases: [`, ...phraseLines, `    ],`, `  },`].join('\n');
  });
  return `'use strict';\n\nconst SONGS = [\n${songs.join('\n')}\n];\n`;
}

function percent(part, whole) {
  return Math.round((part / whole) * 100);
}

const words = loadCommonWords({ minLength: 1 }).filter((word) => word.length > 2 || SHORT_WORDS.has(word));
const wordsByContour = indexWords(words);

const totals = { notes: 0, letterNotes: 0, spaceNotes: 0, wordCount: 0, letterCount: 0, commonWordCount: 0 };
const charts = [];
const nameWidth = Math.max(...MELODIES.map(({ name }) => name.length));

console.log(`Contour from key position, ${WHOLE_PHRASE ? 'across whole phrases' : 'within words'}.`);
console.log('Repeated notes may repeat the previous letter. Each space is a wildcard note, and one is typed between phrases (shown as ␣).');
console.log('_ is an unplayed note.\n');
for (const { name, phrases, beats, isSong } of MELODIES) {
  const fits = fitSong(phrases, wordsByContour);
  if (isSong) charts.push({ name, phrases: phrases.map((phrase, index) => chartPhrase(phrase, beats[index], fits[index].parts)) });
  const parts = fits.flatMap((fit) => fit.parts);
  const wordParts = parts.filter((part) => part.kind === 'word');
  const noteCount = phrases.flat().length;
  const letterNotes = wordParts.reduce((sum, part) => sum + part.noteCount, 0);
  const spaceNotes = parts.filter((part) => part.kind === 'space').length;

  totals.notes += noteCount;
  totals.letterNotes += letterNotes;
  totals.spaceNotes += spaceNotes;
  totals.wordCount += wordParts.length;
  totals.letterCount += wordParts.reduce((sum, part) => sum + part.word.length, 0);
  totals.commonWordCount += wordParts.filter(({ rank }) => rank < COMMON_RANK_LIMIT).length;

  const coverage = `${percent(letterNotes + spaceNotes, noteCount)}%`.padStart(4);
  console.log(`${name.padEnd(nameWidth)} ${coverage}  ${fits.map((fit) => render(fit.parts)).join(' / ')}`);
}

console.log(`\ncoverage: ${percent(totals.letterNotes + totals.spaceNotes, totals.notes)}%`);
console.log(`notes played by spaces: ${percent(totals.spaceNotes, totals.notes)}%`);
console.log(`avg word length: ${(totals.letterCount / totals.wordCount).toFixed(2)}`);
console.log(`words per phrase: ${(totals.wordCount / MELODIES.reduce((sum, { phrases }) => sum + phrases.length, 0)).toFixed(2)}`);
console.log(`top-${COMMON_RANK_LIMIT} words: ${percent(totals.commonWordCount, totals.wordCount)}%`);

if (EXPORT_PATH) {
  fs.writeFileSync(EXPORT_PATH, songsFileContents(charts));
  console.log(`\nwrote ${charts.length} songs to ${EXPORT_PATH}`);
}

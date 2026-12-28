'use strict';

const fs = require('node:fs');
const path = require('node:path');

const COMMON_WORDS_PATH = path.join(__dirname, 'data', 'common-words.txt');
const DICTIONARY_PATH = '/usr/share/dict/words';

const VOWELS = new Set('aeiouy');
const VOWEL_PAIRS = new Set(
  'ai au ay ea ee ei eu ey ia ie io oa oe oi oo ou oy ua ue ui uy ya ye yo yu'.split(' '),
);
const ONSETS = new Set(
  'bl br ch cl cr dr fl fr gl gr kl kn kr ph pl pr sc sh sk sl sm sn sp st sw th tr tw wh wr str spr scr thr shr spl'.split(' '),
);
const CODAS = new Set(
  'ch ck ct ff ft ld lf lk ll lm lp lt mp nd ng nk ns nt pt rb rd rf rg rk rl rm rn rp rs rt sh sk sp ss st th zz'.split(' '),
);
const LINKING_CODA_LETTERS = new Set('lmnrs');

function letterRuns(text) {
  const runs = [];
  for (const letter of text) {
    const isVowel = VOWELS.has(letter);
    const lastRun = runs.at(-1);
    if (lastRun && lastRun.isVowel === isVowel) {
      lastRun.letters += letter;
    } else {
      runs.push({ isVowel, letters: letter });
    }
  }
  return runs;
}

function isValidVowelRun(letters) {
  return letters.length === 1 || (letters.length === 2 && VOWEL_PAIRS.has(letters));
}

function isValidConsonantRun(letters, isFirst, isLast) {
  if (letters.length === 1) return true;
  if (isFirst) return ONSETS.has(letters);
  if (isLast) return CODAS.has(letters);
  if (letters.length === 2) {
    return (
      letters[0] === letters[1] ||
      ONSETS.has(letters) ||
      CODAS.has(letters) ||
      LINKING_CODA_LETTERS.has(letters[0])
    );
  }
  if (letters.length === 3) {
    return (
      (LINKING_CODA_LETTERS.has(letters[0]) && ONSETS.has(letters.slice(1))) ||
      CODAS.has(letters.slice(0, 2))
    );
  }
  return false;
}

function isSayable(text) {
  if (/q(?!u)/.test(text)) return false;
  const runs = letterRuns(text);
  if (!runs.some((run) => run.isVowel)) return false;
  return runs.every((run, index) =>
    run.isVowel
      ? isValidVowelRun(run.letters)
      : isValidConsonantRun(run.letters, index === 0, index === runs.length - 1),
  );
}

function couldBecomeSayable(prefix) {
  if (/q[^u]/.test(prefix)) return false;
  const runs = letterRuns(prefix);
  const lastRun = runs.at(-1);
  const completedRunsAreValid = runs
    .slice(0, -1)
    .every((run, index) =>
      run.isVowel ? isValidVowelRun(run.letters) : isValidConsonantRun(run.letters, index === 0, false),
    );
  if (!completedRunsAreValid) return false;
  if (lastRun.isVowel) return isValidVowelRun(lastRun.letters);
  if (runs.length === 1) {
    return [...ONSETS].some((onset) => onset.startsWith(lastRun.letters)) || lastRun.letters.length === 1;
  }
  return lastRun.letters.length <= 3;
}

function loadCommonWords({ minLength }) {
  const dictionary = new Set(fs.readFileSync(DICTIONARY_PATH, 'utf8').toLowerCase().split('\n'));
  return fs
    .readFileSync(COMMON_WORDS_PATH, 'utf8')
    .split('\n')
    .filter((word) => /^[a-z]+$/.test(word))
    .filter((word) => word.length >= minLength)
    .filter((word) => dictionary.has(word) && isSayable(word));
}

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

function oneLetterInsertions(word) {
  const variants = new Set();
  for (let index = 0; index <= word.length; index += 1) {
    for (const letter of ALPHABET) {
      variants.add(word.slice(0, index) + letter + word.slice(index));
    }
  }
  return variants;
}

function loadNearWords(realWords, { minBaseLength }) {
  const realWordSet = new Set(realWords);
  const nearWords = new Map();
  realWords.forEach((base, rank) => {
    if (base.length < minBaseLength) return;
    for (const variant of oneLetterInsertions(base)) {
      if (realWordSet.has(variant) || nearWords.has(variant)) continue;
      nearWords.set(variant, { word: variant, base, rank });
    }
  });
  return [...nearWords.values()];
}

module.exports = { couldBecomeSayable, isSayable, loadCommonWords, loadNearWords };

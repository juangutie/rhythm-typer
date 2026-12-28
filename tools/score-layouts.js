'use strict';

const fs = require('node:fs');

const { LAYOUTS, MAJOR_SCALE, NOTE_NAMES, pitchClass, pitchName } = require('./layouts');

const DICTIONARY_PATH = '/usr/share/dict/words';

const COMMON_WORDS = `
  the and that have for not with you this but his from they say her she will
  one all would there their what out about who get which when make can like
  time just him know take people into year your good some could them see
  other than then now look only come its over think also back after use two
  how our work first well way even new want because any these give day most
  hello game play type music song beat rhythm note sound dance sing word
`.trim().split(/\s+/);

const DEFAULT_PROBE_WORDS = ['potato', 'hohoho', 'falalala', 'hello', 'typing', 'rhythm', 'music'];

const MAX_INTERVAL = 7;
const TRITONE = 6;
const MAX_STEP = 2;
const MIN_STEP_SHARE = 0.5;

function intervalsOf(pitches) {
  return pitches.slice(1).map((pitch, index) => pitch - pitches[index]);
}

function fitsOneMajorKey(pitches) {
  return NOTE_NAMES.some((_, tonic) =>
    pitches.every((pitch) => MAJOR_SCALE.includes(pitchClass(pitch - tonic))),
  );
}

function findProblem(pitches) {
  const intervals = intervalsOf(pitches).map(Math.abs);
  if (new Set(pitches).size < 2) return 'one pitch';
  if (!fitsOneMajorKey(pitches)) return 'out of key';
  if (intervals.includes(TRITONE)) return 'tritone';
  if (intervals.some((interval) => interval > MAX_INTERVAL)) return 'leap';
  const stepShare = intervals.filter((interval) => interval <= MAX_STEP).length / intervals.length;
  if (stepShare < MIN_STEP_SHARE) return 'jumpy';
  return null;
}

function averageLeap(pitches) {
  const intervals = intervalsOf(pitches).map(Math.abs);
  return intervals.reduce((sum, interval) => sum + interval, 0) / intervals.length;
}

function loadDictionary() {
  const words = fs.readFileSync(DICTIONARY_PATH, 'utf8').split('\n');
  return [...new Set(words.filter((word) => /^[a-z]{3,10}$/.test(word)))];
}

function percent(part, whole) {
  return `${((part / whole) * 100).toFixed(1)}%`;
}

function reportLayout(name, layout, dictionary, probeWords) {
  const melodyOf = (word) => [...word].map((letter) => layout.get(letter));
  const isViable = (word) => findProblem(melodyOf(word)) === null;

  const viableDictionaryWords = dictionary.filter(isViable);
  const viableCommonWords = COMMON_WORDS.filter(isViable);
  const smoothestLongWords = viableDictionaryWords
    .filter((word) => word.length >= 6)
    .sort((first, second) => averageLeap(melodyOf(first)) - averageLeap(melodyOf(second)))
    .slice(0, 8);

  console.log(`\n=== ${name} ===`);
  console.log(
    `viable: ${viableDictionaryWords.length} of ${dictionary.length} dictionary words ` +
      `(${percent(viableDictionaryWords.length, dictionary.length)}), ` +
      `${viableCommonWords.length} of ${COMMON_WORDS.length} common words ` +
      `(${percent(viableCommonWords.length, COMMON_WORDS.length)})`,
  );
  console.log(`common: ${viableCommonWords.join(' ') || '(none)'}`);
  console.log(`smoothest 6+ letters: ${smoothestLongWords.join(' ') || '(none)'}`);
  for (const word of probeWords) {
    const melody = melodyOf(word);
    const verdict = findProblem(melody) ?? 'ok';
    console.log(`  ${word.padEnd(10)} ${melody.map(pitchName).join(' ').padEnd(36)} ${verdict}`);
  }
}

const probeWords = process.argv.length > 2 ? process.argv.slice(2) : DEFAULT_PROBE_WORDS;
const dictionary = loadDictionary();
for (const [name, layout] of Object.entries(LAYOUTS)) {
  reportLayout(name, layout, dictionary, probeWords);
}

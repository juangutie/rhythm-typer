'use strict';

const path = require('node:path');

const { pitchName } = require('./layouts');
const { readMidi } = require('./midi');

const DEFAULT_MIDI_PATH = path.join(__dirname, 'data', 'bwv578.mid');
const BEATS_PER_BAR = 4;
const BARS_PER_PHRASE = 2;
const GRID_BEATS = 0.125;
const SHORTEST_WRITTEN_BEATS = 0.25;
const RECENT_NOTE_COUNT = 4;
const MAX_REGISTER_DISTANCE = 9;
const TRILL_NOTE_MAX_BEATS = 0.2;
const TRILL_MAX_GAP_BEATS = 0.05;
const DEFAULT_BARS = 10;
const MICROSECONDS_PER_SECOND = 1e6;

const option = (name, fallback) =>
  process.argv.find((argument) => argument.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;

const midiPath = option('midi', DEFAULT_MIDI_PATH);
const trackIndex = Number(option('track', 1));
const voiceIndex = Number(option('voice', 0));
const barCount = Number(option('bars', DEFAULT_BARS));

function snapToGrid(beats) {
  return Math.round(beats / GRID_BEATS) * GRID_BEATS;
}

function secondsAtBeat(beat, tempos) {
  let seconds = 0;
  let previous = { beat: 0, microsecondsPerQuarter: tempos[0].microsecondsPerQuarter };
  for (const tempo of tempos) {
    if (tempo.beat >= beat) break;
    seconds += ((tempo.beat - previous.beat) * previous.microsecondsPerQuarter) / MICROSECONDS_PER_SECOND;
    previous = tempo;
  }
  return seconds + ((beat - previous.beat) * previous.microsecondsPerQuarter) / MICROSECONDS_PER_SECOND;
}

function mergeTrills(notes) {
  const result = [];
  let trill = null;
  for (const note of notes) {
    const isTrillNote = note.end - note.start < TRILL_NOTE_MAX_BEATS;
    if (isTrillNote && trill && note.start - trill.end <= TRILL_MAX_GAP_BEATS) {
      trill.end = note.end;
      trill.trillNotes.push(note);
    } else if (isTrillNote) {
      trill = { ...note, trillNotes: [note] };
      result.push(trill);
    } else {
      result.push(note);
    }
  }
  return result;
}

function recentRegister(voice) {
  const recent = voice.slice(-RECENT_NOTE_COUNT);
  return recent.reduce((sum, note) => sum + note.pitch, 0) / recent.length;
}

function separateVoices(notes) {
  const voices = [];
  const onsets = Map.groupBy(notes, (note) => note.start);

  for (const [start, group] of [...onsets].sort(([first], [second]) => first - second)) {
    const freeVoices = voices.filter((voice) => voice.at(-1).end - start < SHORTEST_WRITTEN_BEATS);
    for (const note of [...group].sort((first, second) => second.pitch - first.pitch)) {
      let nearest = null;
      for (const voice of freeVoices) {
        const distance = Math.abs(recentRegister(voice) - note.pitch);
        if (distance > MAX_REGISTER_DISTANCE) continue;
        if (!nearest || distance < nearest.distance) nearest = { voice, distance };
      }
      if (nearest) {
        nearest.voice.push(note);
        freeVoices.splice(freeVoices.indexOf(nearest.voice), 1);
      } else {
        voices.push([note]);
      }
    }
  }
  return voices;
}

function expandTrills(voice) {
  return voice.flatMap((note) => note.trillNotes?.map(snapNote) ?? [note]);
}

function snapNote({ pitch, start, end }) {
  const snappedStart = snapToGrid(start);
  return { pitch, start: snappedStart, end: Math.max(snappedStart + GRID_BEATS, snapToGrid(end)) };
}

function formatNote({ pitch, start, end }) {
  const beats = end - start;
  return beats >= 2 ? `${pitchName(pitch)}:${beats}` : pitchName(pitch);
}

const midi = readMidi(midiPath);
const tempos = midi.tracks
  .flatMap((track) => track.tempos)
  .map(({ tick, microsecondsPerQuarter }) => ({ beat: tick / midi.ticksPerQuarter, microsecondsPerQuarter }))
  .sort((first, second) => first.beat - second.beat);

const unsnappedNotes = midi.tracks[trackIndex].notes.map(({ pitch, startTick, endTick }) => ({
  pitch,
  start: startTick / midi.ticksPerQuarter,
  end: endTick / midi.ticksPerQuarter,
}));
const notes = mergeTrills(unsnappedNotes).map((note) => ({ ...snapNote(note), trillNotes: note.trillNotes }));

const phraseBeats = BEATS_PER_BAR * BARS_PER_PHRASE;
const endBeat = barCount * BEATS_PER_BAR;

const voices = separateVoices(notes);
const voice = expandTrills(voices[voiceIndex]).filter((note) => note.start < endBeat);
voice.at(-1).end = Math.min(voice.at(-1).end, endBeat);

const phrases = [];
for (const note of voice) {
  const phraseIndex = Math.floor(note.start / phraseBeats);
  (phrases[phraseIndex] ??= []).push(note);
}

console.error(
  `voice ${voiceIndex} of ${voices.length}: ${voice.length} notes, ${endBeat / BEATS_PER_BAR} bars, ` +
    `${secondsAtBeat(endBeat, tempos).toFixed(1)} seconds`,
);
console.log(
  phrases
    .filter(Boolean)
    .map((phrase) => `    '${phrase.map(formatNote).join(' ')}',`)
    .join('\n'),
);

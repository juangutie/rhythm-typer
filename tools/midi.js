'use strict';

const fs = require('node:fs');

const HEADER_CHUNK = 'MThd';
const TRACK_CHUNK = 'MTrk';
const META_EVENT = 0xff;
const SYSEX_EVENT = 0xf0;
const SYSEX_CONTINUATION = 0xf7;
const META_TRACK_NAME = 0x03;
const META_TEMPO = 0x51;
const META_END_OF_TRACK = 0x2f;
const NOTE_OFF = 0x80;
const NOTE_ON = 0x90;
const DATA_BYTES_BY_STATUS = { 0x80: 2, 0x90: 2, 0xa0: 2, 0xb0: 2, 0xc0: 1, 0xd0: 1, 0xe0: 2 };
const MIDDLE_C = 60;

function createReader(bytes) {
  let offset = 0;
  return {
    get offset() {
      return offset;
    },
    byte() {
      return bytes[offset++];
    },
    bytes(count) {
      const slice = bytes.subarray(offset, offset + count);
      offset += count;
      return slice;
    },
    text(count) {
      return this.bytes(count).toString('latin1');
    },
    uint(count) {
      let value = 0;
      for (let index = 0; index < count; index += 1) value = value * 256 + this.byte();
      return value;
    },
    variableLength() {
      let value = 0;
      let byte;
      do {
        byte = this.byte();
        value = value * 128 + (byte & 0x7f);
      } while (byte & 0x80);
      return value;
    },
  };
}

function readTrack(reader, length) {
  const end = reader.offset + length;
  const track = { name: '', notes: [], tempos: [] };
  const openNotes = new Map();
  let tick = 0;
  let runningStatus = 0;

  while (reader.offset < end) {
    tick += reader.variableLength();
    let status = reader.byte();

    if (status === META_EVENT) {
      const type = reader.byte();
      const data = reader.bytes(reader.variableLength());
      if (type === META_TRACK_NAME) track.name = data.toString('latin1');
      if (type === META_TEMPO) track.tempos.push({ tick, microsecondsPerQuarter: data.readUIntBE(0, 3) });
      if (type === META_END_OF_TRACK) break;
      continue;
    }
    if (status === SYSEX_EVENT || status === SYSEX_CONTINUATION) {
      reader.bytes(reader.variableLength());
      continue;
    }

    let firstDataByte;
    if (status < 0x80) {
      firstDataByte = status;
      status = runningStatus;
    } else {
      runningStatus = status;
      firstDataByte = reader.byte();
    }
    const kind = status & 0xf0;
    const channel = status & 0x0f;
    const secondDataByte = DATA_BYTES_BY_STATUS[kind] === 2 ? reader.byte() : undefined;

    const isNoteOn = kind === NOTE_ON && secondDataByte > 0;
    const isNoteOff = kind === NOTE_OFF || (kind === NOTE_ON && secondDataByte === 0);
    const key = `${channel}:${firstDataByte}`;
    if (isNoteOn) {
      openNotes.set(key, [...(openNotes.get(key) ?? []), tick]);
    } else if (isNoteOff && openNotes.get(key)?.length) {
      const startTick = openNotes.get(key).shift();
      track.notes.push({ pitch: firstDataByte - MIDDLE_C, channel, startTick, endTick: tick });
    }
  }

  track.notes.sort((first, second) => first.startTick - second.startTick || second.pitch - first.pitch);
  return track;
}

function readMidi(filePath) {
  const reader = createReader(fs.readFileSync(filePath));
  if (reader.text(4) !== HEADER_CHUNK) throw new Error(`${filePath} is not a MIDI file`);
  const headerLength = reader.uint(4);
  const format = reader.uint(2);
  const trackCount = reader.uint(2);
  const ticksPerQuarter = reader.uint(2);
  reader.bytes(headerLength - 6);

  const tracks = [];
  while (tracks.length < trackCount) {
    const chunkType = reader.text(4);
    const chunkLength = reader.uint(4);
    if (chunkType === TRACK_CHUNK) {
      tracks.push(readTrack(reader, chunkLength));
    } else {
      reader.bytes(chunkLength);
    }
  }

  return { format, ticksPerQuarter, tracks };
}

module.exports = { readMidi };

/// <reference types="node" />

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { soundIds, sounds, type SoundId } from '../sounds';

// Objective checks of the generated set (scripts/generate-sounds.mjs). They cannot judge taste: listen on a device after any change.
type Wav = { sr: number; channels: number; bits: number; x: Float64Array; raw: Int16Array };

function readWav(id: SoundId): Wav {
  const buf = readFileSync(join(__dirname, '..', '..', '..', 'assets', 'sounds', `${id}.wav`));
  expect(buf.toString('ascii', 0, 4)).toBe('RIFF');
  expect(buf.toString('ascii', 8, 16)).toBe('WAVEfmt ');
  expect(buf.readUInt16LE(20)).toBe(1);
  const bytes = buf.readUInt32LE(40);
  const raw = new Int16Array(bytes / 2);
  for (let i = 0; i < raw.length; i++) raw[i] = buf.readInt16LE(44 + i * 2);
  return { sr: buf.readUInt32LE(24), channels: buf.readUInt16LE(22), bits: buf.readUInt16LE(34), raw, x: Float64Array.from(raw, (v) => v / 32768) };
}

const db = (v: number) => 20 * Math.log10(Math.max(v, 1e-12));
const peakOf = (x: Float64Array) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);

function shortTermRms(x: Float64Array, sr: number) {
  const w = Math.round(0.3 * sr);
  let sum = 0;
  for (let i = 0; i < Math.min(w, x.length); i++) sum += x[i] * x[i];
  let best = sum;
  for (let i = w; i < x.length; i++) {
    sum += x[i] * x[i] - x[i - w] * x[i - w];
    best = Math.max(best, sum);
  }
  return Math.sqrt(best / w);
}

function powerSpectrum(x: Float64Array) {
  let n = 1;
  while (n < x.length) n <<= 1;
  const re = new Float64Array(n);
  const im = new Float64Array(n);
  re.set(x);
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) [re[i], re[j]] = [re[j], re[i]];
  }
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (-2 * Math.PI) / len;
    for (let i = 0; i < n; i += len) {
      for (let k = 0; k < len / 2; k++) {
        const wr = Math.cos(ang * k);
        const wi = Math.sin(ang * k);
        const ar = re[i + k + len / 2] * wr - im[i + k + len / 2] * wi;
        const ai = re[i + k + len / 2] * wi + im[i + k + len / 2] * wr;
        re[i + k + len / 2] = re[i + k] - ar;
        im[i + k + len / 2] = im[i + k] - ai;
        re[i + k] += ar;
        im[i + k] += ai;
      }
    }
  }
  return { n, power: Float64Array.from({ length: n / 2 }, (_, k) => re[k] * re[k] + im[k] * im[k]) };
}

function bands(w: Wav) {
  const { n, power } = powerSpectrum(w.x);
  const hz = (k: number) => (k * w.sr) / n;
  let total = 0;
  let low = 0;
  let high = 0;
  let weighted = 0;
  power.forEach((p, k) => {
    total += p;
    weighted += p * hz(k);
    if (hz(k) < 80) low += p;
    if (hz(k) > 8000) high += p;
  });
  return { total, low: low / total, high: high / total, centroid: weighted / total };
}

// Loudness targets the generator normalises to (short-term = loudest 300 ms window).
const TARGET_DB: Record<SoundId, number> = Object.fromEntries(soundIds.map((id) => [id, sounds[id].tier === 'event' ? -16 : sounds[id].tier === 'alert' ? -17 : -22])) as Record<SoundId, number>;
TARGET_DB['radar-ping'] = -24;
TARGET_DB.tap = -34;

const MAX_SECONDS: Partial<Record<SoundId, number>> = { tap: 0.1, toggle: 0.6, 'message-sent': 0.7, 'splash-jingle': 2.1 };

describe.each(soundIds)('%s.wav', (id) => {
  const w = readWav(id);
  const entry = sounds[id];
  const seconds = w.raw.length / w.sr;

  test('16-bit mono PCM at 22.05 or 44.1 kHz', () => {
    expect(w.channels).toBe(1);
    expect(w.bits).toBe(16);
    expect([22050, 44100]).toContain(w.sr);
  });

  test('length fits its role', () => {
    if ('loop' in entry) expect(seconds).toBeCloseTo(3, 2);
    else {
      expect(seconds).toBeGreaterThan(0.03);
      expect(seconds).toBeLessThanOrEqual(MAX_SECONDS[id] ?? 1.6);
    }
  });

  test('loudness on target, peaks at or below -1 dBFS, no clipping', () => {
    const peak = db(peakOf(w.x));
    expect(Number.isFinite(peak)).toBe(true);
    expect(peak).toBeLessThanOrEqual(-1);
    expect(w.raw.some((v) => v >= 32767 || v <= -32768)).toBe(false);
    expect(db(shortTermRms(w.x, w.sr))).toBeCloseTo(TARGET_DB[id], 0);
  });

  test('no DC offset', () => {
    const mean = w.x.reduce((s, v) => s + v, 0) / w.x.length;
    expect(Math.abs(mean)).toBeLessThan(0.002);
  });

  test('no click at the edges (one-shots) or the seam (loops)', () => {
    const steps = Array.from({ length: w.x.length - 1 }, (_, i) => Math.abs(w.x[i + 1] - w.x[i])).sort((a, b) => a - b);
    const typical = steps[Math.floor(steps.length * 0.999)];
    if ('loop' in entry) {
      expect(Math.abs(w.x[0] - w.x[w.x.length - 1])).toBeLessThanOrEqual(typical);
    } else {
      expect(w.raw[0]).toBe(0);
      expect(w.raw[w.raw.length - 1]).toBe(0);
      const tail = w.x.subarray(w.x.length - Math.round(0.01 * w.sr));
      expect(peakOf(tail)).toBeLessThan(0.01);
    }
  });

  test('spectrum: finite, energy in the musical band, little rumble or hiss', () => {
    const b = bands(w);
    expect(Number.isFinite(b.total) && b.total > 0).toBe(true);
    expect(b.low).toBeLessThan(0.03);
    expect(b.high).toBeLessThan(0.02);
    expect(b.centroid).toBeGreaterThan(250);
    expect(b.centroid).toBeLessThan(3500);
  });
});

describe('the set as a whole', () => {
  const rms = (id: SoundId) => db(shortTermRms(readWav(id).x, readWav(id).sr));

  test('UI cues are quieter than event cues, the tap tick quietest', () => {
    const ui = soundIds.filter((id) => sounds[id].tier === 'ui');
    const events = soundIds.filter((id) => sounds[id].tier === 'event');
    const loudestUi = Math.max(...ui.map(rms));
    expect(loudestUi).toBeLessThan(Math.min(...events.map(rms)) - 4);
    expect(rms('tap')).toBe(Math.min(...soundIds.map(rms)));
  });

  test('error sits lower than success; the set stays small', () => {
    expect(bands(readWav('error')).centroid).toBeLessThan(bands(readWav('success')).centroid);
    const bytes = soundIds.reduce((s, id) => s + readWav(id).raw.length * 2, 0);
    expect(bytes).toBeLessThan(1.5 * 1024 * 1024);
  });
});

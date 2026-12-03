// Synthesises Courio's sound set into assets/sounds/*.wav (16-bit mono PCM, deterministic, no dependencies).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'sounds');
const TAU = Math.PI * 2;

// Shared key: C major pentatonic (C D E G A), so every cue harmonises with the others.
const N = { C4: 261.63, E4: 329.63, G4: 392.0, A4: 440.0, C5: 523.25, D5: 587.33, E5: 659.26, G5: 783.99, A5: 880.0, C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98 };

// Loudness targets in dBFS, measured as the loudest 300 ms RMS window (short-term level).
const LEVEL = { event: -16, alert: -17, ui: -22, ambient: -24, tick: -34 };
const PEAK_CEILING_DB = -1.5;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const env = (t, attack, decay) => (t < 0 ? 0 : t < attack ? 0.5 - 0.5 * Math.cos((Math.PI * t) / attack) : Math.exp(-(t - attack) / decay));

function add(buf, sr, t0, seconds, fn) {
  const start = Math.round(t0 * sr);
  const len = Math.min(buf.length - start, Math.round(seconds * sr));
  for (let i = 0; i < len; i++) buf[start + i] += fn(i / sr);
}

// Marimba-like bar: near-4:1 and ~10:1 partials that die faster than the fundamental, plus a soft mallet thump.
function marimba(buf, sr, t0, f, amp = 1, length = 1) {
  const k = Math.pow(440 / f, 0.3);
  const parts = [
    [1, 1, 0.42 * k * length],
    [3.93, 0.22, 0.1 * k],
    [9.7, 0.05, 0.03 * k],
  ];
  const noise = rng(Math.round(f * 7));
  let lp = 0;
  add(buf, sr, t0, 2.2 * length, (t) => {
    let s = 0;
    for (const [ratio, a, d] of parts) if (f * ratio < sr / 2.2) s += a * env(t, 0.0025, d) * Math.sin(TAU * f * ratio * t);
    lp += 0.08 * ((noise() * 2 - 1) - lp);
    return amp * (s + (t < 0.012 ? 0.35 * lp * (1 - t / 0.012) : 0));
  });
}

// Warm electric-bell: 2:1 FM with a decaying index, slight detuned double for width.
function bell(buf, sr, t0, f, amp = 1, decay = 0.9) {
  add(buf, sr, t0, decay * 5, (t) => {
    const index = 1.3 * Math.exp(-t / 0.18) + 0.12;
    const a = env(t, 0.004, decay);
    const voice = (ff) => Math.sin(TAU * ff * t + index * Math.sin(TAU * 2 * ff * t));
    return amp * a * 0.5 * (voice(f) + voice(f * 1.0021));
  });
}

// Karplus-Strong pluck with a darkening loop filter.
function pluck(buf, sr, t0, f, amp = 1, sustain = 0.994) {
  const period = Math.max(2, Math.round(sr / f));
  const noise = rng(Math.round(f * 13));
  const line = Float64Array.from({ length: period }, () => noise() * 2 - 1);
  let prev = 0;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < period; i++) line[i] = prev = 0.55 * line[i] + 0.45 * prev;
  let idx = 0;
  add(buf, sr, t0, 1.6, (t) => {
    const cur = line[idx];
    const next = line[(idx + 1) % period];
    line[idx] = sustain * 0.5 * (cur + next);
    idx = (idx + 1) % period;
    return amp * cur * (t < 0.003 ? t / 0.003 : 1);
  });
}

function sine(buf, sr, t0, f, amp, attack, decay, seconds = decay * 6) {
  add(buf, sr, t0, seconds, (t) => amp * env(t, attack, decay) * Math.sin(TAU * f * t));
}

function chirp(buf, sr, t0, f0, f1, seconds, amp) {
  let phase = 0;
  add(buf, sr, t0, seconds, (t) => {
    const p = t / seconds;
    phase += (TAU * (f0 + (f1 - f0) * p * p)) / sr;
    return amp * Math.sin(Math.PI * p) ** 2 * Math.sin(phase);
  });
}

// Schroeder reverb (4 damped combs + 2 allpasses), mixed in parallel.
function reverb(buf, sr, wet, size = 1) {
  const scale = (sr / 44100) * size;
  const combs = [1557, 1617, 1491, 1422].map((d) => ({ d: Math.round(d * scale), b: null, i: 0, lp: 0 }));
  const alls = [556, 225].map((d) => ({ d: Math.round(d * (sr / 44100)), b: null, i: 0 }));
  for (const c of [...combs, ...alls]) c.b = new Float64Array(c.d);
  const out = new Float64Array(buf.length);
  for (let n = 0; n < buf.length; n++) {
    let s = 0;
    for (const c of combs) {
      const y = c.b[c.i];
      c.lp = y * 0.6 + c.lp * 0.4;
      c.b[c.i] = buf[n] * 0.25 + c.lp * 0.78;
      c.i = (c.i + 1) % c.d;
      s += y;
    }
    for (const a of alls) {
      const y = a.b[a.i];
      a.b[a.i] = s + y * 0.5;
      a.i = (a.i + 1) % a.d;
      s = y - s * 0.5;
    }
    out[n] = buf[n] + wet * s;
  }
  return out;
}

function tone(buf, sr, cutoff) {
  const lpA = 1 - Math.exp((-TAU * cutoff) / sr);
  const hpA = Math.exp((-TAU * 30) / sr);
  let lp = 0;
  let hpPrevIn = 0;
  let hpPrevOut = 0;
  for (let n = 0; n < buf.length; n++) {
    lp += lpA * (buf[n] - lp);
    hpPrevOut = hpA * (hpPrevOut + lp - hpPrevIn);
    hpPrevIn = lp;
    buf[n] = hpPrevOut;
  }
}

function shortTermRms(x, sr, windowSec = 0.3) {
  const w = Math.round(windowSec * sr);
  let sum = 0;
  for (let i = 0; i < Math.min(w, x.length); i++) sum += x[i] * x[i];
  let best = sum;
  for (let i = w; i < x.length; i++) {
    sum += x[i] * x[i] - x[i - w] * x[i - w];
    if (sum > best) best = sum;
  }
  return Math.sqrt(Math.max(best, 0) / w);
}

const db = (v) => 20 * Math.log10(Math.max(v, 1e-12));

function normalise(x, sr, targetDb) {
  const peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const gain = Math.min(10 ** (targetDb / 20) / shortTermRms(x, sr), 10 ** (PEAK_CEILING_DB / 20) / peak);
  for (let i = 0; i < x.length; i++) x[i] *= gain;
}

function trimAndFade(x, sr, maxSeconds) {
  const peak = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  const floor = peak * 10 ** (-50 / 20);
  let end = x.length - 1;
  while (end > 0 && Math.abs(x[end]) < floor) end--;
  const len = Math.min(x.length, end + Math.round(0.02 * sr), Math.round(maxSeconds * sr));
  const out = x.slice(0, len);
  const fade = Math.min(len >> 1, Math.round(0.08 * sr));
  for (let i = 0; i < fade; i++) out[len - 1 - i] *= 0.5 - 0.5 * Math.cos((Math.PI * i) / fade);
  out[0] = 0;
  out[len - 1] = 0;
  return out;
}

function render({ sr = 22050, seconds, tail = 0.4, wet = 0.14, room = 1, cutoff = 7000, level, loop = false, play }) {
  if (!loop) {
    const buf = new Float64Array(Math.round((seconds + 1.2) * sr));
    play(buf, sr, 0.004);
    tone(buf, sr, cutoff);
    const x = reverb(buf, sr, wet, room);
    normalise(x, sr, LEVEL[level]);
    return { sr, data: trimAndFade(x, sr, seconds + tail) };
  }
  // Loops: render four periods and keep the third, so every tail wraps into the next cycle seamlessly.
  const period = Math.round(seconds * sr);
  const buf = new Float64Array(period * 4);
  for (let k = 0; k < 4; k++) play(buf, sr, k * seconds);
  tone(buf, sr, cutoff);
  const x = reverb(buf, sr, wet, room).slice(period * 2, period * 3);
  normalise(x, sr, LEVEL[level]);
  return { sr, data: x };
}

const SOUNDS = {
  'splash-jingle': {
    sr: 44100, seconds: 1.6, wet: 0.2, room: 1.1, cutoff: 9000, level: 'event',
    play: (b, sr, t) => {
      marimba(b, sr, t, N.C5, 0.8);
      marimba(b, sr, t + 0.13, N.E5, 0.8);
      marimba(b, sr, t + 0.26, N.G5, 0.85);
      marimba(b, sr, t + 0.42, N.C4, 0.6, 1.6);
      bell(b, sr, t + 0.42, N.C6, 0.5, 0.7);
      bell(b, sr, t + 0.42, N.G5, 0.32, 0.75);
      bell(b, sr, t + 0.62, N.E6, 0.16, 0.5);
    },
  },
  success: {
    seconds: 0.55, level: 'event',
    play: (b, sr, t) => {
      marimba(b, sr, t, N.G5, 0.8);
      marimba(b, sr, t + 0.085, N.C6, 0.9);
      bell(b, sr, t + 0.085, N.C6, 0.22, 0.35);
    },
  },
  delivered: {
    seconds: 1.1, wet: 0.2, level: 'event',
    play: (b, sr, t) => {
      marimba(b, sr, t, N.C5, 0.7);
      marimba(b, sr, t + 0.08, N.E5, 0.7);
      marimba(b, sr, t + 0.16, N.G5, 0.75);
      marimba(b, sr, t + 0.3, N.C4, 0.55, 1.4);
      bell(b, sr, t + 0.3, N.C6, 0.4, 0.6);
      bell(b, sr, t + 0.3, N.E6, 0.18, 0.5);
      bell(b, sr, t + 0.3, N.G5, 0.26, 0.6);
    },
  },
  error: {
    seconds: 0.45, wet: 0.1, cutoff: 3200, level: 'event',
    play: (b, sr, t) => {
      pluck(b, sr, t, N.E4, 0.8, 0.99);
      pluck(b, sr, t + 0.13, N.C4, 0.9, 0.99);
      sine(b, sr, t + 0.13, N.C4 / 2, 0.25, 0.01, 0.12);
    },
  },
  notify: {
    seconds: 0.7, wet: 0.18, level: 'event',
    play: (b, sr, t) => {
      bell(b, sr, t, N.A5, 0.6, 0.35);
      bell(b, sr, t + 0.11, N.E6, 0.45, 0.45);
    },
  },
  'message-sent': {
    seconds: 0.3, wet: 0.08, level: 'ui',
    play: (b, sr, t) => {
      chirp(b, sr, t, 420, 980, 0.07, 0.35);
      pluck(b, sr, t + 0.05, N.G5, 0.7, 0.985);
    },
  },
  'message-received': {
    seconds: 0.4, wet: 0.12, level: 'ui',
    play: (b, sr, t) => {
      marimba(b, sr, t, N.A5, 0.7, 0.7);
      marimba(b, sr, t + 0.075, N.E5, 0.75, 0.8);
    },
  },
  tap: {
    seconds: 0.04, wet: 0, cutoff: 6000, level: 'tick',
    play: (b, sr, t) => {
      sine(b, sr, t, 1760, 0.8, 0.0008, 0.006, 0.04);
      sine(b, sr, t, N.A4, 0.3, 0.0008, 0.01, 0.04);
    },
  },
  toggle: {
    seconds: 0.14, wet: 0.05, level: 'ui',
    play: (b, sr, t) => marimba(b, sr, t, N.D6, 0.8, 0.3),
  },
  'swipe-complete': {
    seconds: 0.6, wet: 0.15, level: 'event',
    play: (b, sr, t) => {
      chirp(b, sr, t, 300, 900, 0.16, 0.25);
      marimba(b, sr, t + 0.1, N.C5, 0.7);
      marimba(b, sr, t + 0.17, N.G5, 0.75);
      marimba(b, sr, t + 0.24, N.C6, 0.8);
    },
  },
  'radar-ping': {
    seconds: 0.9, wet: 0.35, room: 1.3, cutoff: 5000, level: 'ambient',
    play: (b, sr, t) => {
      sine(b, sr, t, N.A5, 0.6, 0.006, 0.18);
      sine(b, sr, t, N.A5 * 2, 0.12, 0.004, 0.06);
      sine(b, sr, t + 0.22, N.A5, 0.18, 0.006, 0.14);
    },
  },
  match: {
    seconds: 0.8, wet: 0.2, level: 'event',
    play: (b, sr, t) => {
      marimba(b, sr, t, N.C5, 0.6);
      bell(b, sr, t + 0.06, N.E6, 0.4, 0.4);
      bell(b, sr, t + 0.14, N.G6, 0.32, 0.45);
      bell(b, sr, t + 0.14, N.C6, 0.3, 0.5);
    },
  },
  'request-alert': {
    seconds: 3, loop: true, wet: 0.14, level: 'alert',
    play: (b, sr, t) => {
      for (const start of [0, 1.5]) {
        marimba(b, sr, t + start, N.G5, 0.75, 0.8);
        marimba(b, sr, t + start + 0.14, N.E5, 0.7, 0.8);
        marimba(b, sr, t + start + 0.28, N.G5, 0.75, 0.8);
        marimba(b, sr, t + start + 0.42, N.C6, 0.85, 0.9);
        marimba(b, sr, t + start + 0.42, N.C4, 0.4, 0.9);
      }
    },
  },
  'call-ring': {
    seconds: 3, loop: true, wet: 0.16, level: 'alert',
    play: (b, sr, t) => {
      for (const burst of [0, 0.55]) for (let i = 0; i < 4; i++) bell(b, sr, t + burst + i * 0.1, i % 2 ? N.A5 : N.C6, 0.5, 0.22);
    },
  },
  'courier-arrived': {
    seconds: 1.1, wet: 0.2, level: 'event',
    play: (b, sr, t) => {
      bell(b, sr, t, N.G5, 0.6, 0.55);
      bell(b, sr, t + 0.32, N.C5, 0.7, 0.7);
      marimba(b, sr, t + 0.32, N.C4, 0.3, 1.2);
    },
  },
  'customer-coming': {
    seconds: 0.6, wet: 0.14, level: 'event',
    play: (b, sr, t) => {
      pluck(b, sr, t, N.C5, 0.7, 0.993);
      pluck(b, sr, t + 0.09, N.E5, 0.7, 0.993);
      marimba(b, sr, t + 0.18, N.G5, 0.6, 0.8);
    },
  },
};

function wav({ sr, data }) {
  const bytes = Buffer.alloc(44 + data.length * 2);
  bytes.write('RIFF', 0);
  bytes.writeUInt32LE(36 + data.length * 2, 4);
  bytes.write('WAVEfmt ', 8);
  bytes.writeUInt32LE(16, 16);
  bytes.writeUInt16LE(1, 20);
  bytes.writeUInt16LE(1, 22);
  bytes.writeUInt32LE(sr, 24);
  bytes.writeUInt32LE(sr * 2, 28);
  bytes.writeUInt16LE(2, 32);
  bytes.writeUInt16LE(16, 34);
  bytes.write('data', 36);
  bytes.writeUInt32LE(data.length * 2, 40);
  for (let i = 0; i < data.length; i++) bytes.writeInt16LE(Math.round(Math.max(-1, Math.min(1, data[i])) * 32767), 44 + i * 2);
  return bytes;
}

mkdirSync(OUT, { recursive: true });
const rows = [];
for (const [id, spec] of Object.entries(SOUNDS)) {
  const out = render(spec);
  writeFileSync(join(OUT, `${id}.wav`), wav(out));
  const peak = out.data.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
  rows.push({ id, sr: out.sr, sec: +(out.data.length / out.sr).toFixed(2), level: spec.level, stRms: +db(shortTermRms(out.data, out.sr)).toFixed(1), peak: +db(peak).toFixed(1), loop: !!spec.loop });
}
console.table(rows);

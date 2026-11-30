// Every effect is synthesised; only the porter's voice is recorded. Silent until the
// visitor turns sound on (the browser only allows audio after a tap or key anyway).
import { voiceKey } from './script';

let ctx = null;
let master = null;
let hum = null;
let on = false;

function start() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  // Corridor hum: a mains buzz and a low room tone, both very quiet.
  const buzz = ctx.createOscillator();
  buzz.type = 'sawtooth';
  buzz.frequency.value = 50;
  const buzzFilter = ctx.createBiquadFilter();
  buzzFilter.type = 'lowpass';
  buzzFilter.frequency.value = 260;
  const buzzGain = ctx.createGain();
  buzzGain.gain.value = 0.018;
  buzz.connect(buzzFilter).connect(buzzGain).connect(master);
  buzz.start();
  const tone = noise(4);
  const toneFilter = ctx.createBiquadFilter();
  toneFilter.type = 'lowpass';
  toneFilter.frequency.value = 180;
  const toneGain = ctx.createGain();
  toneGain.gain.value = 0.05;
  tone.loop = true;
  tone.connect(toneFilter).connect(toneGain).connect(master);
  tone.start();
  hum = { buzzGain, toneGain };
}

function noise(seconds) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  return src;
}

export function isOn() { return on; }
// The home page plays only its music: the hotel's hum belongs to the game.
export function quietHum() { if (hum && ctx) { hum.buzzGain.gain.value = 0; hum.toneGain.gain.value = 0; } }

// A locked phone suspends audio; the next touch wakes it.
if (typeof window !== 'undefined') window.addEventListener('pointerdown', () => { if (on && ctx?.state === 'suspended') ctx.resume(); }, { passive: true });

export function setOn(next) {
  on = next;
  if (!on) hush();
  if (on) start();
  if (!ctx) return;
  if (on) ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.15);
  if (on) playMusic(wanted);
  else if (music) { const m = music; music = null; setTimeout(() => m.stop(), 400); }
}

// Radio static between stations (the tuning dial, and the carrier drifting off 40.4). 0..1.
let hiss = null;
export function setStatic(level) {
  if (!ctx) return;
  if (!hiss) {
    const n = noise(2);
    n.loop = true;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1900;
    f.Q.value = 0.5;
    hiss = ctx.createGain();
    hiss.gain.value = 0;
    n.connect(f).connect(hiss).connect(master);
    n.start();
  }
  hiss.gain.setTargetAtTime(Math.max(0, Math.min(1, level)) * 0.2, ctx.currentTime, 0.08);
}

// Background music: one recorded, looping track per place (CC0 / public domain, see README), quiet under
// everything, lower still while the porter speaks, crossfading when the place changes.
const MUSIC_LEVEL = 0.3;
let music = null;
let wanted = null;
const tracks = new Map(); // src -> decoded buffer (decoded once, looped without a gap)
export function playMusic(src) {
  wanted = src;
  if (!on || !ctx || music?.src === src) return;
  const old = music;
  music = null;
  if (old) {
    old.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.7);
    setTimeout(() => old.stop(), 3500);
  }
  if (!src) return;
  const me = { src, gain: ctx.createGain(), stop: () => {} };
  me.gain.gain.value = 0;
  me.gain.connect(master);
  music = me;
  (async () => {
    let buf = tracks.get(src);
    if (!buf) {
      const res = await fetch(src);
      buf = await ctx.decodeAudioData(await res.arrayBuffer());
      tracks.set(src, buf);
    }
    if (music !== me) return;
    const node = ctx.createBufferSource();
    node.buffer = buf;
    node.loop = true;
    node.connect(me.gain);
    node.start();
    me.stop = () => { try { node.stop(); } catch { /* already stopped */ } me.gain.disconnect(); };
    me.gain.gain.setTargetAtTime(current ? MUSIC_LEVEL * 0.4 : MUSIC_LEVEL, ctx.currentTime, 0.9);
  })().catch(() => { if (music === me) music = null; });
}
function duck(down) {
  if (music) music.gain.gain.setTargetAtTime(down ? MUSIC_LEVEL * 0.4 : MUSIC_LEVEL, ctx.currentTime, 0.25);
}

// One-shot effects. Each does nothing while sound is off.
function envelope(node, peak, attack, release) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, ctx.currentTime);
  g.gain.linearRampToValueAtTime(peak, ctx.currentTime + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + attack + release);
  node.connect(g).connect(master);
  return g;
}

export const sfx = {
  // The porter's radio keying up: a short band-passed static crackle.
  radio() {
    if (!on) return;
    const n = noise(0.5);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2200;
    f.Q.value = 0.9;
    envelope(n.connect(f), 0.12, 0.01, 0.45);
    n.start();
  },
  // The torch dying: three uneven clicks.
  flicker() {
    if (!on) return;
    [0, 0.09, 0.23].forEach((d) => {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.value = 160;
      const g = ctx.createGain();
      const t = ctx.currentTime + d;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.05, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 0.06);
    });
  },
  // The reception bell: a bright brass ding with a long ring.
  bell() {
    if (!on) return;
    [[1568, 0.12], [3136, 0.05], [4704, 0.03], [2350, 0.04]].forEach(([hz, peak]) => {
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = hz;
      const g = ctx.createGain();
      const t = ctx.currentTime;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.6);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 2.7);
    });
  },
  // The key: a low, warm two-note chime.
  key() {
    if (!on) return;
    [523.25, 784].forEach((hz, i) => {
      const t = ctx.currentTime + i * 0.18;
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = hz;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 1.3);
    });
  },
  // A footstep on carpet, louder the nearer it is (near: 0..1).
  step(near = 0) {
    if (!on) return;
    const n = noise(0.18);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 140 + near * 260;
    envelope(n.connect(f), 0.12 + near * 0.55, 0.005, 0.16);
    n.start();
  },
  // A held breath when your light lands on it.
  breath() {
    if (!on) return;
    const n = noise(1.2);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 900;
    f.Q.value = 0.7;
    envelope(n.connect(f), 0.07, 0.35, 0.8);
    n.start();
  },
  // A soft chime when you pick up a letter.
  pickup() {
    if (!on) return;
    [880, 1320].forEach((hz, i) => {
      const t = ctx.currentTime + i * 0.07;
      const o = ctx.createOscillator();
      o.type = 'sine';
      o.frequency.value = hz;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g).connect(master);
      o.start(t);
      o.stop(t + 0.55);
    });
  },
  // The catch: a short dissonant sting with a thump. Sharp, not loud, never a scream.
  sting() {
    if (!on) return;
    [233, 247, 311].forEach((hz) => {
      const o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(hz, ctx.currentTime);
      o.frequency.exponentialRampToValueAtTime(hz * 0.5, ctx.currentTime + 0.6);
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 1800;
      envelope(o.connect(f), 0.09, 0.01, 0.7);
      o.start();
      o.stop(ctx.currentTime + 0.8);
    });
    const n = noise(0.4);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 120;
    envelope(n.connect(f), 0.5, 0.005, 0.35);
    n.start();
  },
  // A heavy door: a filtered thump and a latch click.
  door() {
    if (!on) return;
    const n = noise(0.6);
    const f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 220;
    envelope(n.connect(f), 0.6, 0.01, 0.5);
    n.start();
    const click = ctx.createOscillator();
    click.type = 'square';
    click.frequency.value = 1800;
    envelope(click, 0.04, 0.001, 0.04);
    click.start();
    click.stop(ctx.currentTime + 0.06);
  },
  // The corridor folding back on itself: a slow downward whoosh.
  loop() {
    if (!on) return;
    const n = noise(1.4);
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 1.4;
    f.frequency.setValueAtTime(1600, ctx.currentTime);
    f.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 1.2);
    envelope(n.connect(f), 0.35, 0.3, 1.0);
    n.start();
  },
  // Letters shuffling on a plaque: tiny ticks.
  tick() {
    if (!on) return;
    const o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.value = 2400 + Math.random() * 800;
    envelope(o, 0.03, 0.001, 0.03);
    o.start();
    o.stop(ctx.currentTime + 0.05);
  },
  // The signal that remembers the way back: your alarm clock, far away, then close.
  alarm() {
    if (!on) return;
    for (let i = 0; i < 4; i++) {
      const o = ctx.createOscillator();
      o.type = 'square';
      o.frequency.value = 2048;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 3000;
      const g = ctx.createGain();
      const t = ctx.currentTime + i * 0.32;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.05 + i * 0.03, t + 0.01);
      g.gain.setValueAtTime(0.05 + i * 0.03, t + 0.16);
      g.gain.linearRampToValueAtTime(0, t + 0.18);
      o.connect(f).connect(g).connect(master);
      o.start(t);
      o.stop(t + 0.2);
    }
    if (hum) {
      hum.buzzGain.gain.setTargetAtTime(0, ctx.currentTime + 0.6, 0.3);
      hum.toneGain.gain.setTargetAtTime(0, ctx.currentTime + 0.6, 0.3);
    }
  },
};

// The porter's voice: each line was recorded ahead of time (scripts/voice.mjs) and is
// played back lower and slower through a radio: band-limited, a little overdriven, a
// warble like old tape, static underneath and an echo down the stairwell.
const voiceCache = new Map();
let radioIn = null;
let current = null;

function radioChain() {
  if (radioIn) return radioIn;
  radioIn = ctx.createGain();
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 320;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 3000;
  const drive = ctx.createWaveShaper();
  const curve = new Float32Array(1024);
  for (let i = 0; i < curve.length; i++) { const x = (i / 511.5) - 1; curve[i] = Math.tanh(x * 2.6); }
  drive.curve = curve;
  const dry = ctx.createGain();
  dry.gain.value = 1.1;
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.23;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.3;
  const wet = ctx.createGain();
  wet.gain.value = 0.32;
  radioIn.connect(hp).connect(lp).connect(drive);
  drive.connect(dry).connect(master);
  drive.connect(delay).connect(wet).connect(master);
  delay.connect(feedback).connect(delay);
  return radioIn;
}

// The shadow's own voice: thin and breathy (no low end, no overdrive), close, with a long tail.
let whisperIn = null;
function whisperChain() {
  if (whisperIn) return whisperIn;
  whisperIn = ctx.createGain();
  whisperIn.gain.value = 0.9;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 900;
  const lp = ctx.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 5200;
  const delay = ctx.createDelay(1);
  delay.delayTime.value = 0.37;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.45;
  const wet = ctx.createGain();
  wet.gain.value = 0.5;
  whisperIn.connect(hp).connect(lp);
  lp.connect(master);
  lp.connect(delay).connect(wet).connect(master);
  delay.connect(feedback).connect(delay);
  return whisperIn;
}

function staticBed(seconds) {
  const n = noise(seconds);
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 2600;
  f.Q.value = 0.6;
  const g = ctx.createGain();
  g.gain.value = 0.025;
  n.connect(f).connect(g).connect(master);
  n.start();
  return n;
}

function fallback(text, resolve) {
  const s = window.speechSynthesis;
  if (!s) return resolve();
  const u = new SpeechSynthesisUtterance(text.replace(/…/g, '...'));
  const en = (s.getVoices?.() || []).filter((x) => /^en/i.test(x.lang));
  const voice = en.find((x) => /daniel|arthur|george|male|uk|gb/i.test(`${x.name} ${x.lang}`)) || en[0];
  if (voice) u.voice = voice;
  u.rate = 0.85;
  u.pitch = 0.4;
  u.onend = resolve;
  u.onerror = resolve;
  s.speak(u);
}

// Resolves when whatever the porter is saying now has finished (at most `cap` ms).
let speaking = null;
export function idle(cap = 9000) {
  return speaking ? Promise.race([speaking, new Promise((r) => setTimeout(r, cap))]) : Promise.resolve();
}

// Resolves when the line has finished (at once while sound is off).
async function loadVoice(text) {
  let buf = voiceCache.get(text);
  if (!buf) {
    const res = await fetch(`/voice/${voiceKey(text)}.m4a`);
    if (!res.ok) throw new Error('no recording');
    buf = await ctx.decodeAudioData(await res.arrayBuffer());
    voiceCache.set(text, buf);
  }
  return buf;
}

// While tuning: his whisper, looped very quietly under the static, louder the closer you are
// to his frequency (level 0..1). nearVoice(null) stops it.
let near = null;
export function nearVoice(text, level = 0) {
  if (!on || !ctx || !text) {
    if (near && ctx) { const n = near; n.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1); setTimeout(() => n.stop(), 400); }
    near = null;
    return;
  }
  if (!near || near.text !== text) {
    nearVoice(null);
    const me = { text, gain: ctx.createGain(), stop: () => {} };
    me.gain.gain.value = 0;
    me.gain.connect(whisperChain());
    near = me;
    loadVoice(text).then((buf) => {
      if (near !== me) return;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.playbackRate.value = 0.72;
      src.connect(me.gain);
      src.start();
      me.stop = () => { try { src.stop(); } catch { /* stopped */ } me.gain.disconnect(); };
    }).catch(() => {});
  }
  near.gain.gain.setTargetAtTime(Math.max(0, Math.min(1, level)) * 0.55, ctx.currentTime, 0.12);
}

export function speak(text, { whisper = false } = {}) {
  hush();
  if (!on || !text || !ctx) return Promise.resolve();
  const p = new Promise((resolve) => {
    const me = { resolve, stop: null };
    current = me;
    (async () => {
      const buf = await loadVoice(text);
      if (current !== me) return resolve();
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const rate = whisper ? 0.72 : 0.84;
      src.playbackRate.value = rate;
      const wobble = ctx.createOscillator();
      wobble.frequency.value = 0.35;
      const depth = ctx.createGain();
      depth.gain.value = 22; // cents
      wobble.connect(depth).connect(src.detune);
      src.connect(whisper ? whisperChain() : radioChain());
      const bed = staticBed(buf.duration / rate + 0.4);
      me.stop = () => { try { src.stop(); bed.stop(); wobble.stop(); } catch { /* already stopped */ } };
      src.onended = () => { me.stop(); if (current === me) { current = null; duck(false); } resolve(); };
      duck(true);
      wobble.start();
      src.start();
    })().catch(() => { if (current === me) fallback(text, resolve); else resolve(); });
  });
  // Never wait forever: a phone lock or the fallback voice can swallow the 'ended' event.
  const capped = Promise.race([p, new Promise((r) => setTimeout(r, 4000 + text.length * 95))]);
  speaking = capped;
  capped.then(() => { if (speaking === capped) speaking = null; });
  return capped;
}

export function hush() {
  window.speechSynthesis?.cancel();
  if (current) { current.stop?.(); current.resolve(); current = null; if (ctx) duck(false); }
}

// Every sound is synthesised, so there are no audio files to load. Silent until the
// visitor turns sound on (the browser only allows audio after a tap or key anyway).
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

export function setOn(next) {
  on = next;
  if (on) start();
  if (!ctx) return;
  if (on) ctx.resume();
  master.gain.cancelScheduledValues(ctx.currentTime);
  master.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.15);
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

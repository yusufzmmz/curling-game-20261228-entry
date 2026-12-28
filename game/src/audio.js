// Synthesised rink audio: granite rumble, stone clack, brush swish, and a
// soft chime when an end is scored. No audio files, no network. Created on
// first user gesture so browsers never block it.
let ctx = null;
let rumbleGain = null;

export function initAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const len = ctx.sampleRate * 1.2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0;
    src.connect(filter).connect(rumbleGain).connect(ctx.destination);
    src.start();
  } catch (err) {
    ctx = null; // Silent rink is still a rink.
  }
}

// Rolling granite loudness follows the fastest stone on the sheet.
export function setRumble(speed) {
  if (!ctx || !rumbleGain) return;
  const target = Math.min(0.16, speed / 2600);
  rumbleGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
}

function tone(freq, dur, type, gainPeak, slideTo) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  gain.gain.setValueAtTime(gainPeak, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

// Granite on granite: a short bright clack scaled by impact force.
export function clack(force) {
  tone(1180 + Math.min(700, force * 3), 0.09, 'triangle', Math.min(0.22, 0.05 + force / 900));
  tone(240, 0.07, 'sine', Math.min(0.14, force / 1400));
}

export function swish() {
  tone(520, 0.16, 'sawtooth', 0.018, 240);
}

export function deliverThud() {
  tone(150, 0.18, 'sine', 0.12, 82);
}

export function scoreChime(points) {
  const base = [523, 659, 784, 1046];
  for (let i = 0; i < Math.min(4, points + 1); i++) {
    setTimeout(() => tone(base[i], 0.34, 'sine', 0.07), i * 110);
  }
}

export function uiClick() {
  tone(740, 0.05, 'square', 0.025);
}

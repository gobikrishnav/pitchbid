// Lightweight Web Audio API sound effects (zero external assets required)
let ctx = null;
let enabled = true;

function getCtx() {
  if (!enabled || typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, duration = 0.12, type = 'sine', gainVal = 0.08, delay = 0) {
  const c = getCtx();
  if (!c) return;
  const now = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function setSoundEnabled(val) {
  enabled = Boolean(val);
}

export function isSoundEnabled() {
  return enabled;
}

export const sfx = {
  bid: () => {
    tone(520, 0.09, 'triangle', 0.09);
    tone(740, 0.11, 'triangle', 0.06, 0.05);
  },
  tick: (urgent = false) => {
    tone(urgent ? 880 : 620, 0.05, 'sine', urgent ? 0.07 : 0.04);
  },
  sold: () => {
    // Gavel thud + golden chord
    tone(140, 0.14, 'square', 0.08);
    tone(523.25, 0.28, 'triangle', 0.07, 0.08);
    tone(659.25, 0.28, 'triangle', 0.07, 0.14);
    tone(783.99, 0.36, 'triangle', 0.08, 0.20);
  },
  goal: () => {
    tone(392, 0.15, 'sawtooth', 0.05);
    tone(523.25, 0.18, 'triangle', 0.08, 0.1);
    tone(659.25, 0.28, 'triangle', 0.09, 0.22);
    tone(783.99, 0.45, 'triangle', 0.09, 0.34);
  },
  click: () => tone(420, 0.045, 'sine', 0.04),
  whistle: () => {
    tone(2400, 0.12, 'sine', 0.04);
    tone(2200, 0.18, 'sine', 0.035, 0.15);
  }
};

// Lightweight Web Audio synthesis. No external audio files, no autoplay.
// Music is OFF by default and only starts on user interaction after enabling.
let ctx = null;
let master = null;
let musicTimer = null;
let musicStep = 0;
const settings = { music: false, sfx: true, volume: 0.6 };

function ensureContext() {
  if (!ctx) {
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = settings.volume;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function setMasterVolume() {
  if (master) master.gain.value = settings.volume;
}

function tone(freq, duration = 0.12, type = 'sine', gain = 0.18, when = 0) {
  const c = ensureContext();
  if (!c) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(g);
  g.connect(master);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

function sequence(notes, type = 'triangle', gain = 0.14) {
  notes.forEach(([freq, when, dur]) => tone(freq, dur || 0.12, type, gain, when));
}

const SFX = {
  click: () => tone(520, 0.06, 'square', 0.08),
  hover: () => tone(360, 0.04, 'sine', 0.04),
  correct: () => sequence([[659, 0, 0.1], [880, 0.08, 0.16]], 'triangle', 0.16),
  wrong: () => sequence([[220, 0, 0.14], [165, 0.1, 0.2]], 'sawtooth', 0.12),
  coin: () => sequence([[988, 0, 0.06], [1319, 0.06, 0.12]], 'square', 0.1),
  achievement: () => sequence([[523, 0, 0.1], [659, 0.1, 0.1], [784, 0.2, 0.1], [1047, 0.3, 0.25]], 'triangle', 0.15),
  levelup: () => sequence([[392, 0, 0.12], [523, 0.1, 0.12], [659, 0.2, 0.12], [784, 0.3, 0.3]], 'sine', 0.16),
  complete: () => sequence([[523, 0, 0.12], [784, 0.12, 0.12], [1047, 0.24, 0.3]], 'triangle', 0.16),
  boss: () => sequence([[110, 0, 0.3], [104, 0.2, 0.3], [98, 0.4, 0.4]], 'sawtooth', 0.12),
  flip: () => tone(700, 0.05, 'triangle', 0.07),
  error: () => sequence([[300, 0, 0.1], [240, 0.08, 0.16]], 'square', 0.1),
};

export function configureAudio(next = {}) {
  if (typeof next.music === 'boolean') settings.music = next.music;
  if (typeof next.sfx === 'boolean') settings.sfx = next.sfx;
  if (typeof next.volume === 'number') settings.volume = Math.max(0, Math.min(1, next.volume));
  setMasterVolume();
  if (settings.music) startMusic();
  else stopMusic();
}

export function playSfx(name) {
  if (!settings.sfx) return;
  const fn = SFX[name];
  if (fn) {
    try {
      fn();
    } catch (err) {
      /* audio not available */
    }
  }
}

const MUSIC_NOTES = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 349.23, 440.0, 349.23, 293.66, 261.63];

export function startMusic() {
  if (!settings.music) return;
  const c = ensureContext();
  if (!c || musicTimer) return;
  const tick = () => {
    if (!settings.music) return;
    const note = MUSIC_NOTES[musicStep % MUSIC_NOTES.length];
    tone(note, 0.5, 'sine', 0.05);
    if (musicStep % 4 === 0) tone(note / 2, 0.7, 'triangle', 0.04);
    musicStep += 1;
    musicTimer = setTimeout(tick, 620);
  };
  tick();
}

export function stopMusic() {
  if (musicTimer) {
    clearTimeout(musicTimer);
    musicTimer = null;
  }
}

function unlockMusic() {
  if (!settings.music || musicTimer) return;
  if (ensureContext()) startMusic();
}

document.addEventListener('pointerdown', unlockMusic, { once: true, capture: true });
document.addEventListener('keydown', unlockMusic, { once: true, capture: true });

export function getAudioSettings() {
  return { ...settings };
}

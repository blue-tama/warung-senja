// audio.js — every sound in Warung Senja is synthesised with WebAudio, so the game
// ships no audio files at all. Short effects (click, pickup, meow, pour, win) plus a
// soft slendro-ish melody that the old radio plays. Audio starts only after the
// player's first click, as browsers require, and M or the speaker button mutes it.

let context = null;
let muted = false;
let musicTimer = null;
let musicOn = false;

/** Slendro-ish pentatonic row the radio melody walks on (Hz). */
const MELODY = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 440.0, 369.99];
let melodyStep = 0;

function ensureContext() {
  if (context === null) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    context = new AudioContextClass();
  }
  if (context.state === 'suspended') void context.resume();
  return context;
}

/** One soft note: oscillator + gain envelope, no files involved. */
function note(freq, startAt, seconds, type, volume) {
  const audio = ensureContext();
  if (audio === null || muted) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(volume, startAt + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + seconds);
  osc.connect(gain).connect(audio.destination);
  osc.start(startAt);
  osc.stop(startAt + seconds + 0.05);
}

/** A short UI click when a hotspot is pressed. */
export function playClick() {
  const audio = ensureContext();
  if (audio === null) return;
  note(660, audio.currentTime, 0.08, 'triangle', 0.12);
}

/** A two-note chime when an item lands in the inventory. */
export function playPickup() {
  const audio = ensureContext();
  if (audio === null) return;
  const now = audio.currentTime;
  note(523.25, now, 0.16, 'triangle', 0.14);
  note(783.99, now + 0.09, 0.22, 'triangle', 0.14);
}

/** Si Oren's meow: a sawtooth that slides down, then a soft purr note. */
export function playMeow() {
  const audio = ensureContext();
  if (audio === null || muted) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  osc.type = 'sawtooth';
  const now = audio.currentTime;
  osc.frequency.setValueAtTime(740, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.28);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.32);
  osc.connect(gain).connect(audio.destination);
  osc.start(now);
  osc.stop(now + 0.36);
  note(196, now + 0.34, 0.3, 'sine', 0.1);
}

/** Water pouring into the kettle: three quick descending blips. */
export function playPour() {
  const audio = ensureContext();
  if (audio === null) return;
  const now = audio.currentTime;
  note(392, now, 0.12, 'sine', 0.12);
  note(330, now + 0.1, 0.12, 'sine', 0.12);
  note(262, now + 0.2, 0.18, 'sine', 0.12);
}

/** The win jingle: a rising pentatonic run with a low gong underneath. */
export function playWin() {
  const audio = ensureContext();
  if (audio === null) return;
  const now = audio.currentTime;
  [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((freq, index) => {
    note(freq, now + index * 0.13, 0.3, 'triangle', 0.15);
  });
  note(98, now, 1.4, 'sine', 0.16);
}

/** Start or stop the radio's melody; the radio hotspot toggles it. */
export function setMusic(on) {
  musicOn = on;
  if (musicTimer !== null) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
  if (!on) return;
  ensureContext();
  musicTimer = setInterval(() => {
    if (muted || !musicOn) return;
    const audio = ensureContext();
    if (audio === null) return;
    note(MELODY[melodyStep % MELODY.length], audio.currentTime, 0.9, 'triangle', 0.05);
    melodyStep += 1;
    if (melodyStep % 8 === 0) note(98, audio.currentTime, 1.2, 'sine', 0.05);
  }, 420);
}

/** True while the radio melody is playing. */
export function isMusicOn() {
  return musicOn;
}

/** Mute or unmute every sound; returns the new muted state. */
export function toggleMute() {
  muted = !muted;
  return muted;
}

/** True when sounds are muted. */
export function isMuted() {
  return muted;
}

/** Unlock audio on the first pointer press (browsers block sound before it). */
export function unlockAudio() {
  ensureContext();
}

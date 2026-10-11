/**
 * Audio Synthesis & Soundscape Effects
 * Web Audio API synthesizer for page turns and sanctuary reveal chime.
 */
import { state } from '../state.js';

let audioCtx = null;

export function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) audioCtx = new AudioContextClass();
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playPaperTurnSound(durationSec = 0.22) {
  if (state.readerSettings.sound !== 'on') return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const sampleRate = ctx.sampleRate;
    const frameCount = Math.floor(sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);

    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < frameCount; i++) {
      const t = i / frameCount;
      const env = Math.sin(Math.PI * Math.pow(t, 0.75)) * (1 - 0.35 * t);
      const white = Math.random() * 2 - 1;
      b0 = 0.99 * b0 + white * 0.08;
      b1 = 0.96 * b1 + white * 0.12;
      b2 = 0.85 * b2 + white * 0.22;
      data[i] = (b0 + b1 + b2) * env * 0.14;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1350, ctx.currentTime);
    bandpass.frequency.exponentialRampToValueAtTime(780, ctx.currentTime + durationSec);
    bandpass.Q.setValueAtTime(1.1, ctx.currentTime);

    const gainNode = ctx.createGain();
    gainNode.gain.setValueAtTime(0.01, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.16, ctx.currentTime + durationSec * 0.28);
    gainNode.gain.exponentialRampToValueAtTime(0.002, ctx.currentTime + durationSec);

    noiseSource.connect(bandpass);
    bandpass.connect(gainNode);
    gainNode.connect(ctx.destination);
    noiseSource.start();
  } catch (e) {}
}

export function playSanctuaryRevealSound() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [220, 440, 554.37, 659.25];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      const peakGain = 0.08 / (idx + 1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(peakGain, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 2.5);
    });
  } catch (e) {}
}

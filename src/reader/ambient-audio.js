/**
 * Liréa Ambient Soundscapes Engine
 * Procedurally synthesizes soothing background soundscapes using the Web Audio API.
 * Requires 0kb of audio downloads and works 100% offline.
 */

export class LireaAmbientAudio {
  constructor() {
    this.audioCtx = null;
    this.currentTrack = null; // 'rain' | 'fireplace' | 'silence' | 'coffeehouse' | null
    this.masterGain = null;
    this.volume = 0.45; // Default 45%
    this.activeNodes = [];
    this.isPlaying = false;
  }

  initContext() {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtxClass) return null;
      this.audioCtx = new AudioCtxClass();
      this.masterGain = this.audioCtx.createGain();
      this.masterGain.gain.setValueAtTime(this.volume, this.audioCtx.currentTime);
      this.masterGain.connect(this.audioCtx.destination);
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, parseFloat(val) || 0));
    if (this.masterGain && this.audioCtx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.audioCtx.currentTime, 0.05);
    }
  }

  stop() {
    if (!this.isPlaying) return;
    try {
      this.activeNodes.forEach(node => {
        try {
          if (node.stop) node.stop();
          if (node.disconnect) node.disconnect();
        } catch (_) {}
      });
      this.activeNodes = [];
    } catch (_) {}
    this.isPlaying = false;
    this.currentTrack = null;
    this.emitChange();
  }

  play(trackId) {
    const ctx = this.initContext();
    if (!ctx) return;

    if (this.currentTrack === trackId && this.isPlaying) {
      this.stop();
      return;
    }

    this.stop();
    this.currentTrack = trackId;
    this.isPlaying = true;

    switch (trackId) {
      case 'rain':
        this.startRain(ctx);
        break;
      case 'fireplace':
        this.startFireplace(ctx);
        break;
      case 'silence':
        this.startObsidianBrownNoise(ctx);
        break;
      case 'coffeehouse':
        this.startWarmCafe(ctx);
        break;
      default:
        this.stop();
        break;
    }
    this.emitChange();
  }

  // 1. 🌧️ Procedural Gentle Rain
  startRain(ctx) {
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1000, ctx.currentTime);

    const rainGain = ctx.createGain();
    rainGain.gain.setValueAtTime(0.7, ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(this.masterGain);
    whiteNoise.start();
    this.activeNodes.push(whiteNoise, filter, rainGain);

    // Random raindrops
    const dropInterval = setInterval(() => {
      if (!this.isPlaying || this.currentTrack !== 'rain') {
        clearInterval(dropInterval);
        return;
      }
      try {
        const osc = ctx.createOscillator();
        const dropGain = ctx.createGain();
        osc.type = 'sine';
        const startFreq = 1200 + Math.random() * 800;
        osc.frequency.setValueAtTime(startFreq, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, ctx.currentTime + 0.08);

        dropGain.gain.setValueAtTime(0.04 * Math.random(), ctx.currentTime);
        dropGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);

        osc.connect(dropGain);
        dropGain.connect(this.masterGain);
        osc.start();
        osc.stop(ctx.currentTime + 0.09);
      } catch (_) {}
    }, 140);
  }

  // 2. 🔥 Procedural Fireplace & Hearth
  startFireplace(ctx) {
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = output[i];
      output[i] *= 3.5;
    }

    const brownSource = ctx.createBufferSource();
    brownSource.buffer = noiseBuffer;
    brownSource.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.setValueAtTime(450, ctx.currentTime);

    const fireGain = ctx.createGain();
    fireGain.gain.setValueAtTime(0.8, ctx.currentTime);

    brownSource.connect(lowpass);
    lowpass.connect(fireGain);
    fireGain.connect(this.masterGain);
    brownSource.start();
    this.activeNodes.push(brownSource, lowpass, fireGain);

    // Crackle generator
    const crackleInterval = setInterval(() => {
      if (!this.isPlaying || this.currentTrack !== 'fireplace') {
        clearInterval(crackleInterval);
        return;
      }
      if (Math.random() < 0.45) {
        try {
          const crackleOsc = ctx.createOscillator();
          const crackleGain = ctx.createGain();
          crackleOsc.type = 'triangle';
          crackleOsc.frequency.setValueAtTime(150 + Math.random() * 600, ctx.currentTime);
          const peak = 0.03 + Math.random() * 0.08;
          crackleGain.gain.setValueAtTime(peak, ctx.currentTime);
          crackleGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.03 + Math.random() * 0.04);

          crackleOsc.connect(crackleGain);
          crackleGain.connect(this.masterGain);
          crackleOsc.start();
          crackleOsc.stop(ctx.currentTime + 0.08);
        } catch (_) {}
      }
    }, 90);
  }

  // 3. 🏛️ Obsidian Brownian Focus
  startObsidianBrownNoise(ctx) {
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + (0.015 * white)) / 1.015;
      lastOut = output[i];
      output[i] *= 2.8;
    }

    const brownSource = ctx.createBufferSource();
    brownSource.buffer = noiseBuffer;
    brownSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.9, ctx.currentTime);

    brownSource.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    brownSource.start();
    this.activeNodes.push(brownSource, filter, gain);
  }

  // 4. ☕ Warm Coffeehouse
  startWarmCafe(ctx) {
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      output[i] = (Math.random() * 2 - 1) * 0.15;
    }

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    source.loop = true;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(600, ctx.currentTime);
    bandpass.Q.setValueAtTime(0.8, ctx.currentTime);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.4, ctx.currentTime);

    source.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.masterGain);
    source.start();
    this.activeNodes.push(source, bandpass, gain);
  }

  emitChange() {
    window.dispatchEvent(new CustomEvent('lirea:ambient-changed', {
      detail: {
        isPlaying: this.isPlaying,
        currentTrack: this.currentTrack,
        volume: this.volume
      }
    }));
  }
}

// Global instance
export const ambientAudio = new LireaAmbientAudio();
if (typeof window !== 'undefined') {
  window.__lireaAmbientAudio = ambientAudio;
}

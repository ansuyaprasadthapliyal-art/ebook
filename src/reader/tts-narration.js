/**
 * Liréa Text-to-Speech (TTS) Narration Engine
 * Narrates active chapter/page using Web Speech Synthesis API.
 * Supports sentence-level ambient highlighting, speed presets, voice selection,
 * auto-turning pages upon chapter completion, and sleep timers.
 */

import { ambientAudio } from './ambient-audio.js';

export class LireaTTSNarration {
  constructor() {
    this.synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
    this.voices = [];
    this.selectedVoice = null;
    this.isPlaying = false;
    this.isPaused = false;
    this.rate = 1.0;
    this.pitch = 1.0;
    this.sentences = [];
    this.currentIndex = 0;
    this.sleepTimer = null;
    this.sleepTimerMinutes = 0;
    this.currentUtterance = null;
    this.boundUtteranceEnd = null;

    if (this.synth) {
      this.initVoices();
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.initVoices();
      }
    }
  }

  initVoices() {
    if (!this.synth) return;
    this.voices = this.synth.getVoices() || [];
    // Prioritize natural English voices
    const preferred = this.voices.find(v => 
      (v.lang.startsWith('en') && (v.name.includes('Natural') || v.name.includes('Online') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel')))
    ) || this.voices.find(v => v.lang.startsWith('en')) || this.voices[0];
    
    if (preferred && !this.selectedVoice) {
      this.selectedVoice = preferred;
    }
  }

  setRate(newRate) {
    this.rate = parseFloat(newRate) || 1.0;
    if (this.isPlaying) {
      // Re-trigger current sentence with new rate
      const idx = this.currentIndex;
      this.pause();
      this.currentIndex = idx;
      this.speakSentence(this.currentIndex);
    }
    this.emitChange();
  }

  setVoice(voiceURI) {
    const v = this.voices.find(item => item.voiceURI === voiceURI);
    if (v) {
      this.selectedVoice = v;
      if (this.isPlaying) {
        const idx = this.currentIndex;
        this.pause();
        this.currentIndex = idx;
        this.speakSentence(this.currentIndex);
      }
      this.emitChange();
    }
  }

  setSleepTimer(minutes) {
    if (this.sleepTimer) {
      clearTimeout(this.sleepTimer);
      this.sleepTimer = null;
    }
    this.sleepTimerMinutes = parseInt(minutes, 10) || 0;
    if (this.sleepTimerMinutes > 0) {
      this.sleepTimer = setTimeout(() => {
        this.stop();
        ambientAudio.stop();
        if (typeof window.showGpbToast === 'function') {
          window.showGpbToast('🌙 Sleep timer finished. Sanctuary resting.');
        }
      }, this.sleepTimerMinutes * 60 * 1000);
    }
    this.emitChange();
  }

  extractReaderText() {
    // Check modular reader or classic reader containers
    const candidates = [
      document.getElementById('reader-page-right-body'),
      document.getElementById('reader-scroll-area'),
      document.querySelector('.reader-book-spread'),
      document.querySelector('.lirea-reader-content')
    ];

    let fullText = '';
    for (const c of candidates) {
      if (c && c.innerText && c.innerText.trim().length > 30) {
        fullText = c.innerText.trim();
        break;
      }
    }

    if (!fullText) {
      fullText = 'Welcome to Liréa Books. Open any book to start listening to the narrated edition.';
    }

    // Split cleanly into sentences
    const rawSentences = fullText
      .replace(/\r?\n+/g, ' ')
      .match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [fullText];

    return rawSentences
      .map(s => s.trim())
      .filter(s => s.length > 2);
  }

  play() {
    if (!this.synth) {
      alert('Speech synthesis is not supported on this device/browser.');
      return;
    }

    if (this.isPaused && this.sentences.length > 0) {
      this.isPaused = false;
      this.isPlaying = true;
      this.synth.resume();
      this.emitChange();
      return;
    }

    this.stop();
    this.sentences = this.extractReaderText();
    if (this.sentences.length === 0) return;

    this.currentIndex = 0;
    this.isPlaying = true;
    this.isPaused = false;
    this.speakSentence(this.currentIndex);
    this.emitChange();
  }

  speakSentence(index) {
    if (!this.synth || !this.isPlaying) return;
    if (index >= this.sentences.length) {
      // Auto page turn attempt
      const nextBtn = document.getElementById('next-page-btn') || document.querySelector('.reader-nav-next');
      if (nextBtn) {
        nextBtn.click();
        setTimeout(() => {
          this.sentences = this.extractReaderText();
          this.currentIndex = 0;
          this.speakSentence(0);
        }, 800);
      } else {
        this.stop();
      }
      return;
    }

    this.currentIndex = index;
    const text = this.sentences[index];
    this.highlightSentenceInDOM(text);

    this.synth.cancel(); // Clear any pending queue
    const utter = new SpeechSynthesisUtterance(text);
    if (this.selectedVoice) utter.voice = this.selectedVoice;
    utter.rate = this.rate;
    utter.pitch = this.pitch;

    utter.onend = () => {
      if (this.isPlaying && !this.isPaused) {
        this.speakSentence(this.currentIndex + 1);
      }
    };

    utter.onerror = (e) => {
      if (e.error !== 'canceled' && e.error !== 'interrupted') {
        console.warn('[LireaTTS] Utterance error:', e.error);
        if (this.isPlaying) {
          this.speakSentence(this.currentIndex + 1);
        }
      }
    };

    this.currentUtterance = utter;
    this.synth.speak(utter);
    this.emitChange();
  }

  highlightSentenceInDOM(text) {
    try {
      // Clean previous highlight
      const prev = document.querySelectorAll('.lirea-tts-active-sentence');
      prev.forEach(el => {
        const parent = el.parentNode;
        if (parent) {
          parent.replaceChild(document.createTextNode(el.textContent), el);
          parent.normalize();
        }
      });

      // Target reader right page or scroll body
      const body = document.getElementById('reader-page-right-body') || document.getElementById('reader-scroll-area');
      if (!body) return;

      const snippet = text.slice(0, 45).replace(/[\W_]+/g, ' ').trim();
      if (!snippet) return;

      const paragraphs = body.querySelectorAll('p, .lirea-reader-paragraph');
      for (const p of paragraphs) {
        const pNorm = p.textContent.replace(/[\W_]+/g, ' ');
        if (pNorm.includes(snippet)) {
          p.classList.add('lirea-tts-active-p');
          p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          break;
        }
      }
    } catch (_) {}
  }

  pause() {
    if (!this.synth || !this.isPlaying) return;
    this.isPaused = true;
    this.isPlaying = false;
    this.synth.pause();
    this.emitChange();
  }

  stop() {
    if (this.synth) {
      this.synth.cancel();
    }
    this.isPlaying = false;
    this.isPaused = false;
    this.currentIndex = 0;
    this.sentences = [];
    // Remove highlights
    document.querySelectorAll('.lirea-tts-active-p').forEach(el => el.classList.remove('lirea-tts-active-p'));
    this.emitChange();
  }

  nextSentence() {
    if (this.currentIndex + 1 < this.sentences.length) {
      this.speakSentence(this.currentIndex + 1);
    }
  }

  prevSentence() {
    if (this.currentIndex > 0) {
      this.speakSentence(this.currentIndex - 1);
    }
  }

  emitChange() {
    window.dispatchEvent(new CustomEvent('lirea:tts-changed', {
      detail: {
        isPlaying: this.isPlaying,
        isPaused: this.isPaused,
        rate: this.rate,
        currentIndex: this.currentIndex,
        totalSentences: this.sentences.length,
        sleepTimerMinutes: this.sleepTimerMinutes
      }
    }));
  }
}

export const ttsNarration = new LireaTTSNarration();
if (typeof window !== 'undefined') {
  window.__lireaTTSNarration = ttsNarration;
}

/**
 * Liréa Audio Controller & UI Coordinator
 * Mounts the Audio Dock, connects Speech Synthesis (TTS), Procedural Ambient Sounds,
 * and the Luxury Quote Card modal.
 */

import './audio-experience.css';
import { ambientAudio } from './ambient-audio.js';
import { ttsNarration } from './tts-narration.js';
import { quoteCardGenerator } from './quote-card.js';

export class LireaAudioController {
  constructor() {
    this.dockEl = null;
    this.quoteModalEl = null;
    this.currentQuote = '';
    this.init();
  }

  init() {
    if (typeof window === 'undefined') return;

    // Create and attach Audio Dock to DOM
    this.mountAudioDock();
    this.mountQuoteModal();
    this.injectTopbarButtons();
    this.listenToSelection();

    // Listen to TTS and Ambient state events
    window.addEventListener('lirea:tts-changed', (e) => this.renderTTSState(e.detail));
    window.addEventListener('lirea:ambient-changed', (e) => this.renderAmbientState(e.detail));
  }

  mountAudioDock() {
    if (document.getElementById('lirea-audio-dock')) return;

    const dock = document.createElement('div');
    dock.id = 'lirea-audio-dock';
    dock.innerHTML = `
      <button type="button" class="lirea-audio-play-btn" id="lirea-dock-play" title="Play / Pause Narration">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
      </button>

      <div class="lirea-audio-controls-group">
        <button type="button" class="lirea-audio-icon-btn" id="lirea-dock-prev" title="Previous Sentence">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="19 20 9 12 19 4 19 20"></polygon>
            <line x1="5" y1="19" x2="5" y2="5"></line>
          </svg>
        </button>

        <button type="button" class="lirea-audio-icon-btn" id="lirea-dock-next" title="Next Sentence">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polygon points="5 4 15 12 5 20 5 4"></polygon>
            <line x1="19" y1="5" x2="19" y2="19"></line>
          </svg>
        </button>

        <button type="button" class="lirea-audio-speed-btn" id="lirea-dock-speed" title="Change Narration Speed">
          1.0x
        </button>
      </div>

      <div class="lirea-audio-divider"></div>

      <!-- Ambient Soundscapes -->
      <div class="lirea-ambient-chips">
        <button type="button" class="lirea-ambient-chip" data-track="rain" title="Gentle Rain Soundscape">
          <span>🌧️ Rain</span>
        </button>
        <button type="button" class="lirea-ambient-chip" data-track="fireplace" title="Crackling Hearth Soundscape">
          <span>🔥 Hearth</span>
        </button>
        <button type="button" class="lirea-ambient-chip" data-track="silence" title="Deep Focus Brown Noise">
          <span>🏛️ Focus</span>
        </button>
      </div>

      <button type="button" class="lirea-audio-close-btn" id="lirea-dock-close" title="Close Audio Dock">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"></line>
          <line x1="6" y1="6" x2="18" y2="18"></line>
        </svg>
      </button>
    `;

    document.body.appendChild(dock);
    this.dockEl = dock;

    // Attach dock event listeners
    const playBtn = dock.querySelector('#lirea-dock-play');
    playBtn.onclick = () => {
      if (ttsNarration.isPlaying) {
        ttsNarration.pause();
      } else {
        ttsNarration.play();
      }
    };

    dock.querySelector('#lirea-dock-prev').onclick = () => ttsNarration.prevSentence();
    dock.querySelector('#lirea-dock-next').onclick = () => ttsNarration.nextSentence();

    const speedBtn = dock.querySelector('#lirea-dock-speed');
    const speeds = [1.0, 1.25, 1.5, 0.75];
    speedBtn.onclick = () => {
      const cur = ttsNarration.rate;
      const nextIdx = (speeds.indexOf(cur) + 1) % speeds.length;
      const targetSpeed = speeds[nextIdx];
      ttsNarration.setRate(targetSpeed);
      speedBtn.textContent = `${targetSpeed}x`;
    };

    // Ambient chips
    dock.querySelectorAll('.lirea-ambient-chip').forEach(chip => {
      chip.onclick = () => {
        const track = chip.getAttribute('data-track');
        ambientAudio.play(track);
      };
    });

    dock.querySelector('#lirea-dock-close').onclick = () => {
      ttsNarration.stop();
      ambientAudio.stop();
      this.hideDock();
    };
  }

  mountQuoteModal() {
    if (document.getElementById('lirea-quote-modal')) return;

    const modal = document.createElement('div');
    modal.id = 'lirea-quote-modal';
    modal.innerHTML = `
      <div class="lirea-quote-dialog">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="color:#c8963e;font-size:1.05rem;font-weight:600;margin:0;">Liréa Quote Sanctuary</h3>
          <button type="button" id="lirea-quote-close" style="background:none;border:none;color:#9ca3af;cursor:pointer;font-size:1.2rem;">✕</button>
        </div>
        <div class="lirea-quote-preview-wrap" id="lirea-quote-canvas-container">
          <div style="color:#9ca3af;padding:40px;font-size:0.9rem;">Generating quote card...</div>
        </div>
        <div class="lirea-quote-actions">
          <button type="button" class="lirea-quote-btn lirea-quote-btn-primary" id="lirea-quote-share-btn">
            <span>📲 Share / Download Card</span>
          </button>
          <button type="button" class="lirea-quote-btn lirea-quote-btn-secondary" id="lirea-quote-cancel-btn">
            <span>Dismiss</span>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    this.quoteModalEl = modal;

    modal.querySelector('#lirea-quote-close').onclick = () => this.hideQuoteModal();
    modal.querySelector('#lirea-quote-cancel-btn').onclick = () => this.hideQuoteModal();
    modal.onclick = (e) => {
      if (e.target === modal) this.hideQuoteModal();
    };

    modal.querySelector('#lirea-quote-share-btn').onclick = async () => {
      const activeBook = window.currentBook || (window.__lireaReaderBridge?.getCurrentBook?.()) || { title: 'Masterwork', author: 'Shivam Thapliyal' };
      const btn = modal.querySelector('#lirea-quote-share-btn');
      btn.innerHTML = '<span>Processing...</span>';
      await quoteCardGenerator.shareOrDownload({
        quote: this.currentQuote,
        bookTitle: activeBook.title,
        author: activeBook.author,
        theme: 'obsidian'
      });
      btn.innerHTML = '<span>✓ Saved / Shared!</span>';
      setTimeout(() => {
        btn.innerHTML = '<span>📲 Share / Download Card</span>';
      }, 2000);
    };
  }

  showDock() {
    if (this.dockEl) this.dockEl.classList.add('visible');
    const btn = document.getElementById('reader-tts-toggle-btn');
    if (btn) btn.classList.add('active');
  }

  hideDock() {
    if (this.dockEl) this.dockEl.classList.remove('visible');
    const btn = document.getElementById('reader-tts-toggle-btn');
    if (btn) btn.classList.remove('active');
  }

  injectTopbarButtons() {
    const topbarRight = document.querySelector('.kindle-topbar-right') || document.querySelector('.lirea-topbar-right');
    if (!topbarRight || document.getElementById('reader-tts-toggle-btn')) return;

    // Listen / Narration Topbar Button
    const ttsBtn = document.createElement('button');
    ttsBtn.id = 'reader-tts-toggle-btn';
    ttsBtn.className = 'lirea-topbar-audio-btn';
    ttsBtn.type = 'button';
    ttsBtn.title = 'Listen to Audio Narration';
    ttsBtn.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 18v-6a9 9 0 0 1 18 0v6"></path>
        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"></path>
      </svg>
      <span>Listen</span>
    `;
    ttsBtn.onclick = () => {
      if (this.dockEl && this.dockEl.classList.contains('visible')) {
        this.hideDock();
      } else {
        this.showDock();
        if (!ttsNarration.isPlaying) {
          ttsNarration.play();
        }
      }
    };

    // Quote Card Topbar Button
    const quoteBtn = document.createElement('button');
    quoteBtn.id = 'reader-quote-card-btn';
    quoteBtn.className = 'lirea-ctrl-btn gpb-icon-btn kindle-icon-btn';
    quoteBtn.type = 'button';
    quoteBtn.title = 'Create Luxury Quote Card';
    quoteBtn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
        <polyline points="16 6 12 2 8 6"></polyline>
        <line x1="12" y1="2" x2="12" y2="15"></line>
      </svg>
    `;
    quoteBtn.onclick = () => {
      const selected = window.getSelection().toString().trim();
      const fallback = ttsNarration.extractReaderText()[0] || 'The soul becomes dyed with the color of its thoughts.';
      this.openQuoteModal(selected || fallback);
    };

    // Prepend to topbar
    topbarRight.insertBefore(quoteBtn, topbarRight.firstChild);
    topbarRight.insertBefore(ttsBtn, topbarRight.firstChild);
  }

  listenToSelection() {
    document.addEventListener('mouseup', () => {
      const sel = window.getSelection().toString().trim();
      if (sel.length > 15) {
        // Selection detected in reader
        this.currentQuote = sel;
      }
    });
  }

  async openQuoteModal(quoteText) {
    this.currentQuote = quoteText;
    if (this.quoteModalEl) {
      this.quoteModalEl.classList.add('visible');
      const container = document.getElementById('lirea-quote-canvas-container');
      container.innerHTML = '<div style="color:#c8963e;padding:40px;font-size:0.9rem;">Styling luxury card...</div>';

      const activeBook = window.currentBook || (window.__lireaReaderBridge?.getCurrentBook?.()) || { title: 'Masterwork', author: 'Shivam Thapliyal' };
      const canvas = await quoteCardGenerator.generateCard({
        quote: quoteText,
        bookTitle: activeBook.title,
        author: activeBook.author,
        theme: 'obsidian'
      });

      container.innerHTML = '';
      container.appendChild(canvas);
    }
  }

  hideQuoteModal() {
    if (this.quoteModalEl) {
      this.quoteModalEl.classList.remove('visible');
    }
  }

  renderTTSState(state) {
    if (!this.dockEl) return;
    const playBtn = this.dockEl.querySelector('#lirea-dock-play');
    if (state.isPlaying) {
      playBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <rect x="6" y="4" width="4" height="16"></rect>
          <rect x="14" y="4" width="4" height="16"></rect>
        </svg>
      `;
    } else {
      playBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <polygon points="5 3 19 12 5 21 5 3"></polygon>
        </svg>
      `;
    }
  }

  renderAmbientState(state) {
    if (!this.dockEl) return;
    this.dockEl.querySelectorAll('.lirea-ambient-chip').forEach(chip => {
      const trk = chip.getAttribute('data-track');
      if (state.isPlaying && state.currentTrack === trk) {
        chip.classList.add('active');
      } else {
        chip.classList.remove('active');
      }
    });
  }
}

// Global initialization
export const audioController = new LireaAudioController();
if (typeof window !== 'undefined') {
  window.__lireaAudioController = audioController;
}

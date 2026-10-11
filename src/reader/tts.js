/**
 * Read Aloud (Text-to-Speech) Engine
 * Synthesizes voice playback with live word-boundary highlighting.
 */
import { state } from '../state.js';
import { escapeHTML } from '../ui/helpers.js';

let ttsOriginalHtml = null;
let ttsActiveElement = null;

export function stopTextToSpeech() {
  state.isSpeaking = false;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  if (ttsActiveElement && ttsOriginalHtml !== null) {
    ttsActiveElement.innerHTML = ttsOriginalHtml;
    ttsActiveElement.classList.remove('tts-speaking');
  }
  ttsActiveElement = null;
  ttsOriginalHtml = null;
  const ttsBtn = document.getElementById('tts-toggle-btn');
  const ttsLabel = document.getElementById('tts-btn-label');
  if (ttsBtn) ttsBtn.classList.remove('active');
  if (ttsLabel) ttsLabel.textContent = 'Listen';
  if (typeof document !== 'undefined') {
    document.querySelectorAll('.tts-speaking').forEach(p => p.classList.remove('tts-speaking'));
  }
}

export function toggleTextToSpeech(onNextPage) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !state.currentBook) return;

  if (state.isSpeaking) {
    stopTextToSpeech();
    return;
  }

  const activeSheets = [
    document.getElementById('reader-page-left-body'),
    document.getElementById('reader-page-right-body')
  ].filter(Boolean);

  let paragraphs = [];
  activeSheets.forEach(sheet => {
    paragraphs = paragraphs.concat(Array.from(sheet.querySelectorAll('p, h1, h2, h3, blockquote, li')));
  });

  const readerContent = document.getElementById('reader-content');
  if (paragraphs.length === 0 && readerContent) {
    paragraphs = Array.from(readerContent.querySelectorAll('p, h1, h2, blockquote'));
  }
  if (paragraphs.length === 0) return;

  state.isSpeaking = true;
  const ttsBtn = document.getElementById('tts-toggle-btn');
  const ttsLabel = document.getElementById('tts-btn-label');
  if (ttsBtn) ttsBtn.classList.add('active');
  if (ttsLabel) ttsLabel.textContent = 'Stop';

  let idx = 0;
  function speakNext() {
    if (!state.isSpeaking || idx >= paragraphs.length) {
      stopTextToSpeech();
      return;
    }
    if (ttsActiveElement && ttsOriginalHtml !== null) {
      ttsActiveElement.innerHTML = ttsOriginalHtml;
      ttsActiveElement.classList.remove('tts-speaking');
    }

    const activeP = paragraphs[idx];
    ttsActiveElement = activeP;
    ttsOriginalHtml = activeP.innerHTML;
    activeP.classList.add('tts-speaking');

    const rawText = activeP.textContent || '';
    const utter = new SpeechSynthesisUtterance(rawText);
    utter.rate = 1.0;
    utter.pitch = 1.0;

    utter.onboundary = (event) => {
      if (event.name === 'word' && state.isSpeaking) {
        const charIdx = event.charIndex;
        const charLength = event.charLength || 5;
        try {
          const before = rawText.slice(0, charIdx);
          const word = rawText.slice(charIdx, charIdx + charLength);
          const after = rawText.slice(charIdx + charLength);
          activeP.innerHTML = `${escapeHTML(before)}<span class="tts-word-highlight">${escapeHTML(word)}</span>${escapeHTML(after)}`;
        } catch (e) {}
      }
    };

    utter.onend = () => {
      if (ttsActiveElement && ttsOriginalHtml !== null) {
        ttsActiveElement.innerHTML = ttsOriginalHtml;
        ttsActiveElement.classList.remove('tts-speaking');
      }
      idx++;
      if (idx < paragraphs.length) {
        speakNext();
      } else {
        if (typeof onNextPage === 'function') {
          onNextPage();
        } else {
          stopTextToSpeech();
        }
      }
    };

    utter.onerror = () => stopTextToSpeech();
    window.speechSynthesis.speak(utter);
  }

  window.speechSynthesis.cancel();
  speakNext();
}

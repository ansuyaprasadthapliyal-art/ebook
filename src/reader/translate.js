/**
 * Bilingual & Multilingual Real-Time Reader Translation Engine
 * Translates book text using Google Translate API with in-memory caching.
 */
import { showGpbToast } from '../ui/toast.js';

export let currentReadingLanguage = 'en';
export const pageTranslationCache = new Map();

export const SUPPORTED_LANG_NAMES = {
  'en': 'English',
  'es': 'Spanish',
  'fr': 'French',
  'de': 'German',
  'hi': 'Hindi',
  'zh-CN': 'Chinese (Simplified)',
  'zh-TW': 'Chinese (Traditional)',
  'ja': 'Japanese',
  'ar': 'Arabic',
  'ru': 'Russian',
  'pt': 'Portuguese',
  'it': 'Italian',
  'nl': 'Dutch',
  'ko': 'Korean',
  'tr': 'Turkish',
  'pl': 'Polish',
  'sv': 'Swedish',
  'bn': 'Bengali',
  'mr': 'Marathi',
  'ta': 'Tamil',
  'te': 'Telugu',
  'gu': 'Gujarati',
  'kn': 'Kannada',
  'ml': 'Malayalam',
  'pa': 'Punjabi',
  'ur': 'Urdu',
  'id': 'Indonesian',
  'vi': 'Vietnamese',
  'th': 'Thai',
  'el': 'Greek',
  'he': 'Hebrew',
  'uk': 'Ukrainian',
  'cs': 'Czech',
  'ro': 'Romanian',
  'hu': 'Hungarian'
};

export async function translateTextWithGoogle(text, targetLang) {
  if (!text || !text.trim() || targetLang === 'en') return text;
  const cleanTrimmed = text.trim();
  const cacheKey = `${targetLang}::${cleanTrimmed}`;
  if (pageTranslationCache.has(cacheKey)) {
    return pageTranslationCache.get(cacheKey);
  }
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(cleanTrimmed)}`;
    const resp = await fetch(url);
    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data) && Array.isArray(data[0])) {
        const translated = data[0].map(item => item[0]).join('');
        if (translated) {
          pageTranslationCache.set(cacheKey, translated);
          return translated;
        }
      }
    }
  } catch (err) {
    console.warn('Translate fetch notice:', err);
  }
  return text;
}

const originalTextByNode = new WeakMap();

export async function translateSheetElement(bodyEl, targetLang) {
  if (!bodyEl || targetLang === 'en') return 0;
  const textNodes = [];
  const walker = document.createTreeWalker(bodyEl, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      const excluded = parent && parent.closest('script, style, button, [aria-hidden="true"]');
      return node.nodeValue && node.nodeValue.trim() && !excluded
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    }
  });
  let textNode;
  while ((textNode = walker.nextNode())) {
    textNodes.push(textNode);
  }
  let translatedCount = 0;
  await Promise.all(textNodes.map(async node => {
    if (!node.parentElement) return;
    if (!originalTextByNode.has(node)) originalTextByNode.set(node, node.nodeValue);
    const original = originalTextByNode.get(node);
    const translated = await translateTextWithGoogle(original, targetLang);
    if (translated && currentReadingLanguage === targetLang && node.parentElement) {
      node.nodeValue = translated;
      if (translated !== original) translatedCount += 1;
    }
  }));
  return translatedCount;
}

export async function translateVisibleReaderPage() {
  if (currentReadingLanguage === 'en') return;
  const leftBody = document.getElementById('reader-page-left-body');
  const rightBody = document.getElementById('reader-page-right-body');
  return Promise.all([
    translateSheetElement(leftBody, currentReadingLanguage),
    translateSheetElement(rightBody, currentReadingLanguage)
  ]);
}

if (typeof window !== 'undefined') {
  window.translateSheetElement = translateSheetElement;
  window.translateVisibleReaderPage = translateVisibleReaderPage;
}

export async function setReadingLanguage(targetLang, renderFn) {
  currentReadingLanguage = targetLang || 'en';

  const sel1 = document.getElementById('lirea-language-select');
  const sel2 = document.getElementById('gpb-aa-language-select');
  if (sel1) sel1.value = currentReadingLanguage;
  if (sel2) sel2.value = currentReadingLanguage;

  if (currentReadingLanguage === 'en') {
    if (typeof renderFn === 'function') renderFn();
    showGpbToast('Original English restored.');
    return;
  }

  const langName = SUPPORTED_LANG_NAMES[currentReadingLanguage] || currentReadingLanguage;
  showGpbToast(`Translating book to ${langName}...`);
  if (typeof renderFn === 'function') renderFn();
  const counts = await (window.readerTranslationPromise || translateVisibleReaderPage());
  const translatedCount = Array.isArray(counts) ? counts.reduce((sum, value) => sum + (Number(value) || 0), 0) : 0;
  showGpbToast(translatedCount > 0
    ? `Book translated to ${langName}.`
    : 'Translation service did not return translated text. Please try again.');
}

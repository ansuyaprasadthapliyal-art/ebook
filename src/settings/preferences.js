/**
 * Reader Preferences & Persistent Settings for Liréa Books
 * Manages typography, view modes, line spacing, margins, and night light.
 */
import { STORAGE_KEYS } from '../constants.js';
import { state } from '../state.js';
import { saveJSON, loadJSON } from '../storage/local.js';

export function loadReaderSettings() {
  const defaults = {
    theme: 'eyecare',
    paperStock: 'day',
    viewMode: 'flowing',
    font: 'literata',
    size: 16,
    line: '1.65',
    textAlign: 'justify',
    nightLight: 'off',
    spreadMode: 'auto',
    width: '95%',
    lighting: 'daylight',
    brightness: 100
  };
  state.readerSettings = loadJSON(STORAGE_KEYS.settings, defaults);
  return state.readerSettings;
}

export function saveReaderSettings() {
  saveJSON(STORAGE_KEYS.settings, state.readerSettings);
}

export function updateReaderSetting(key, val) {
  state.readerSettings[key] = val;
  saveReaderSettings();
}

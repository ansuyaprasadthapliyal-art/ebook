/**
 * Reader Highlights, Annotations & Quote Studio
 */
import { STORAGE_KEYS } from '../constants.js';
import { state } from '../state.js';
import { saveJSON } from '../storage/local.js';
import { escapeHTML } from '../ui/helpers.js';

export function saveHighlightsAndNotes() {
  saveJSON(STORAGE_KEYS.notes, state.highlightsAndNotes);
}

export function addHighlight(quote, color = 'gold', note = '', pageNumber = 1) {
  if (!state.currentBook || !quote) return;
  const newHighlight = {
    id: `note-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
    bookId: state.currentBook.id,
    bookTitle: state.currentBook.title,
    quote: String(quote).trim(),
    color,
    note: String(note).trim(),
    pageNumber,
    createdAt: new Date().toISOString()
  };
  state.highlightsAndNotes.unshift(newHighlight);
  saveHighlightsAndNotes();
  return newHighlight;
}

export function deleteHighlight(id) {
  state.highlightsAndNotes = state.highlightsAndNotes.filter(h => h.id !== id);
  saveHighlightsAndNotes();
}

export function exportNotebookText(bookId) {
  const notes = state.highlightsAndNotes.filter(n => n.bookId === bookId);
  return notes.map(n => `[Page ${n.pageNumber || 1} - ${n.color || 'gold'}]\n"${n.quote}"\n${n.note ? 'Note: ' + n.note : ''}\n`).join('\n---\n\n');
}

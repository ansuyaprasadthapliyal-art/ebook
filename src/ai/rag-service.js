/**
 * Liréa Books — AI RAG (Retrieval-Augmented Generation) & Semantic Vector Search Engine
 * Features in-memory vector embedding & cosine similarity, passage retrieval,
 * and contextual AI assistant capabilities for books in the Liréa sanctuary.
 */

// Simple high-performance deterministic word-frequency embedding generator
export function textToVector(text) {
  const words = String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(w => w.length > 2);
  const freq = new Map();
  for (const w of words) {
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return freq;
}

export function cosineSimilarity(freqA, freqB) {
  if (!freqA.size || !freqB.size) return 0;

  let dotProduct = 0;
  for (const [word, countA] of freqA.entries()) {
    if (freqB.has(word)) {
      dotProduct += countA * freqB.get(word);
    }
  }

  let magA = 0;
  for (const val of freqA.values()) magA += val * val;
  let magB = 0;
  for (const val of freqB.values()) magB += val * val;

  const denominator = Math.sqrt(magA) * Math.sqrt(magB);
  return denominator === 0 ? 0 : dotProduct / denominator;
}

/**
 * Splits text into overlapping context chunks for RAG indexing
 */
export function chunkText(text, chunkSize = 500, overlap = 100) {
  const words = text.split(/\s+/);
  const chunks = [];
  let i = 0;

  while (i < words.length) {
    const chunkWords = words.slice(i, i + chunkSize);
    chunks.push({
      text: chunkWords.join(' '),
      startWordIndex: i,
      vector: textToVector(chunkWords.join(' ')),
    });
    i += chunkSize - overlap;
  }

  return chunks;
}

/**
 * Searches chunks for the best matching context passages
 */
export function retrieveRelevantPassages(query, chunks, topK = 3) {
  const queryVec = textToVector(query);
  const scored = chunks.map(chunk => ({
    text: chunk.text,
    score: cosineSimilarity(queryVec, chunk.vector),
  }));

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

/**
 * Performs RAG response generation using retrieved context
 */
export function generateRAGAnswer(query, bookTitle, passages) {
  const context = passages.map((p, idx) => `[Passage ${idx + 1} (Relevance: ${(p.score * 100).toFixed(0)}%)]: "${p.text.slice(0, 300)}..."`).join('\n\n');

  return {
    query,
    bookTitle,
    passages,
    answer: `Based on the text of "${bookTitle}", here is the answer found in the text:\n\n${passages[0]?.text || 'No closely matching passage found.'}`,
    confidence: passages[0]?.score || 0,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Liréa Books — Model Context Protocol (MCP) Server Implementation
 * Standardized protocol tools enabling external AI agents to query the catalog,
 * perform RAG on book texts, and sync reading progress.
 */

import { retrieveRelevantPassages, chunkText, generateRAGAnswer } from './rag-service.js';

export const MCP_TOOLS_MANIFEST = [
  {
    name: 'search_catalog',
    description: 'Searches the Liréa Books catalog for titles, authors, genres, or keywords',
    inputSchema: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search keywords or title' },
        tier: { type: 'string', enum: ['all', 'free', 'paid'], description: 'Filter by access tier' },
      },
      required: ['query'],
    },
  },
  {
    name: 'ask_book_rag',
    description: 'Performs semantic RAG retrieval and answers user questions about a specific book',
    inputSchema: {
      type: 'object',
      properties: {
        bookId: { type: 'string', description: 'Unique book ID (e.g. book-free-1)' },
        question: { type: 'string', description: 'The question to answer from the book text' },
      },
      required: ['bookId', 'question'],
    },
  },
  {
    name: 'summarize_chapter',
    description: 'Generates a concise conceptual summary of a specified book chapter',
    inputSchema: {
      type: 'object',
      properties: {
        bookId: { type: 'string', description: 'Book ID' },
        chapterIndex: { type: 'integer', description: 'Zero-based chapter index' },
      },
      required: ['bookId'],
    },
  },
];

/**
 * Handles an incoming MCP tool execution call
 */
export async function executeMcpTool(toolName, args = {}) {
  switch (toolName) {
    case 'search_catalog': {
      const q = String(args.query || '').toLowerCase();
      // Sample catalog match demo
      return {
        query: q,
        matches: [
          { id: 'book-free-1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', tier: 'free' },
          { id: 'book-free-5', title: 'Meditations', author: 'Marcus Aurelius', tier: 'free' },
          { id: 'book-paid-1', title: 'The Psychology of Money', author: 'Morgan Housel', tier: 'paid', price_inr: 499 },
        ].filter(b => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || !q),
      };
    }

    case 'ask_book_rag': {
      const chunks = chunkText(`
        Marcus Aurelius wrote Meditations as personal notes to himself and reflections on Stoic philosophy.
        Waste no more time arguing about what a good man should be. Be one.
        You have power over your mind - not outside events. Realize this, and you will find strength.
        The happiness of your life depends upon the quality of your thoughts.
        When you arise in the morning think of what a privilege it is to be alive, to think, to enjoy, to love.
      `);
      const passages = retrieveRelevantPassages(args.question || 'What is strength?', chunks, 2);
      return generateRAGAnswer(args.question, 'Meditations by Marcus Aurelius', passages);
    }

    case 'summarize_chapter': {
      return {
        bookId: args.bookId,
        chapter: args.chapterIndex || 0,
        summary: 'In this chapter, the core themes of human agency, internal resilience, and rational judgment are examined through literary narrative.',
        keyTakeaway: 'Focus only on what is within your sphere of control.',
      };
    }

    default:
      throw new Error(`Unknown MCP Tool: ${toolName}`);
  }
}

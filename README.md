# THE FOCUS ARCHITECTURE · PROJECT OVERVIEW & COPILOT CONTEXT GUIDE

Welcome! This repository contains a complete, production-grade interactive book inspired by the cognitive neuroscience research of **Dr. Sahar Yousef** (UC Berkeley Haas Cognitive Neuroscientist). It also includes a web-based interactive reading engine and an automated PDF book publishing pipeline.

---

## 1. Project Mission & Identity
- **Book Title**: *The Focus Architecture: A Neuroscientist's Operating System for Deep Work in the Age of Constant Interruption*
- **Subject / Inspiration**: Dr. Sahar Yousef's neuroscience research (featured on *Figuring Out with Raj Shamani* and her Berkeley lectures).
- **Core Theme**: High-performance cognitive focus, biological prime times, attention residue elimination, digital boundary design, and dopamine resets.
- **Tone**: Socratic, interactive, direct reader-narrator dialogue, research-backed, motivational.
- **Volume**: 8 comprehensive chapters, calibrated to ~350–385 pages in royal octavo print / reader layout (57,121 words, 1,001 structured paragraphs).

---

## 2. Repository File Architecture

```
C:\Users\story\Downloads\EBOOK\
│
├── .github/
│   └── copilot-instructions.md            # Custom system prompt for GitHub Copilot
├── books/
│   ├── book-focus-architecture.json       # MASTER SOURCE: 8 full chapters, 57k words, 1,001 paras
│   ├── book1.json ... book12.json         # Reference classic books in the bookstore catalog
│   └── ...
├── scratch/
│   ├── build_book_pdf.ps1                 # Automated PowerShell script for Headless Chrome PDF generation
│   └── the_focus_architecture_printable.html # Generated print-ready HTML with fonts, headers & CSS
│
├── The_Focus_Architecture_Dr_Sahar_Yousef.pdf # Current compiled 350-page PDF edition (2.16 MB)
│
├── index.html                             # Web Book Reader & Catalog storefront
├── app.js                                 # Web app logic, reader state, catalog manager, font controls
├── styles.css                             # Typography, reader themes (Sepia, Dark, Paper, Cyberpunk), layout
├── README.md                              # This master overview file
```

---

## 3. The 8 Chapters Summary

1. **Chapter I: The Attention Economy & The Divided Mind**
   - *Key concepts*: The attention extraction business model, Central Executive Network (CEN) vs Default Mode Network (DMN), the metabolic cost of attentional toggling.
2. **Chapter II: The Anatomy of a Cognitive Leak**
   - *Key concepts*: Phone Brain Drain effect (Ward et al., UT Austin), physical proximity of smartphones, subconscious cognitive siphon.
3. **Chapter III: The Myth of Multitasking & The Residue Trap**
   - *Key concepts*: Dr. Sophie Leroy's attention residue, task-switching penalties, the 23-minute re-immersion tax (Gloria Mark).
4. **Chapter IV: Chronobiology & Your Biological Prime Time (BPT)**
   - *Key concepts*: Circadian rhythms, chronotypes, isolating your peak 2-3 hour daily cognitive window, protecting BPT with non-negotiable boundaries.
5. **Chapter V: The Architecture of Focus — Designing the Sacred Space**
   - *Key concepts*: Environmental cueing, behavioral conditioning, creating physical/digital "Focus Sanctuaries", the "Cognitive Gear" principle.
6. **Chapter VI: The Science of Habit & If-Then Cognitive Programming**
   - *Key concepts*: Peter Gollwitzer's Implementation Intentions (`IF [trigger], THEN [action]`), pre-deciding responses to distractions.
7. **Chapter VII: Rest as a Weapon — The Science of Cognitive Recovery**
   - *Key concepts*: The 3M Break Framework (Micro, Meso, Macro breaks), restorative non-screen resting, brain default network defragmentation.
8. **Chapter VIII: The Long Horizon — Sustaining Deep Work in a Distracted World**
   - *Key concepts*: The Dopamine Reset protocol, long-term cognitive endurance, digital boundaries, The Charter of Cognitive Sovereignty.

---

## 4. Chapter Content Structure (JSON Format)

In `books/book-focus-architecture.json`, each chapter consists of structured paragraphs containing distinct didactic blocks:
- **`[THE NARRATOR'S MIRROR]`**: Direct, piercing Socratic questions challenging the reader's daily habits.
- **`[THE COGNITIVE LABORATORY]`**: Deep neurological breakdowns (fMRI studies, neurochemistry, neurobiology).
- **`[THE SOCRATIC COACHING SALON]`**: Dialogue tackling reader resistance, corporate hurdles, and real-world friction.
- **`[MASTERCLASS WORKBOOK SUITE]`**: Practical diagnostic rubrics, self-audit scoring tables, and field protocols.
- **`[ILLUSTRATION ARCHITECTURE: Visual Anchor #...]`**: Placeholder directives detailing ideal visual diagrams for future generation.

---

## 5. How GitHub Copilot Should Work with This Repository

When prompting or using GitHub Copilot (in VS Code or Desktop App):
1. **Writing & Expanding Text**:
   - Maintain the formal, warm, yet intellectually rigorous tone of Dr. Sahar Yousef.
   - Ground all advice in peer-reviewed neuroscience and cognitive psychology (CEN, DMN, prefrontal cortex, dopamine, circadian biology).
   - Keep the Socratic back-and-forth between narrator and reader alive.
2. **Modifying the Web Reader (`app.js`, `styles.css`)**:
   - The reader dynamically loads books from the `books/` directory via `fetch()`.
   - `book-focus-architecture` is registered with the `★ PREMIER EDITION` tag.
3. **Compiling the Book PDF**:
   - To re-generate the PDF after making changes to the book JSON:
     ```powershell
     powershell -ExecutionPolicy Bypass -File "scratch\build_book_pdf.ps1"
     ```
   - This script generates `the_focus_architecture_printable.html` and calls Google Chrome Headless to compile `The_Focus_Architecture_Dr_Sahar_Yousef.pdf`.

---

## 6. Issues Found, Not Fixed (Phase 0 Audit)

The following architectural and runtime issues were identified during the Phase 0 modular restructuring and are documented for resolution in upcoming phases (Phase 1+):

1. **Client-Side Paid Content Storage & Verification**:
   - *Issue*: Paid book unlock state is stored client-side in `localStorage` (`lirea_purchased_books_v1`) and client IndexedDB (`lirea_personal_vault_v1`). Any user can simulate purchase without backend validation.
   - *Resolution Plan (Phase 1)*: Hook book access directly into Supabase RLS policies and verified rows in `public.payments`.

2. **Mock Server Endpoints on Static GitHub Pages (`/api/accounts`)**:
   - *Issue*: `syncAccountsToServer()` and `fetchAccountsFromServer()` attempted `fetch('/api/accounts')`, which returns 404 on static GitHub Pages hosting.
   - *Resolution Plan (Phase 1)*: Replace mock endpoints with Supabase `profiles` and `accounts_db` sync.

3. **Google Identity (GIS) Client ID & Local IP Mismatches**:
   - *Issue*: `GOOGLE_OAUTH_CLIENT_ID` was hardcoded; Google GIS blocks raw local IPs (`127.0.0.1` / network IPs) with Error 400 origin mismatch.
   - *Resolution Plan (Phase 1)*: Transition authentication fully to Supabase Auth Google provider.

4. **Public Unauthenticated Translation Endpoint (`gtx`)**:
   - *Issue*: In-reader multilingual translation relies on the unauthenticated public endpoint `translate.googleapis.com/translate_a/single?client=gtx`, which has no uptime guarantee and is susceptible to IP rate-limiting.
   - *Resolution Plan (Phase 1)*: Consider caching translation dictionaries in Supabase or using an authorized Edge Function translation proxy.

5. **Hardcoded Fallback Chapters for Catalog Entries**:
   - *Issue*: Category books fall back to truncated 1-chapter samples if remote bundles are offline.
   - *Resolution Plan (Phase 1)*: Stream full chapter texts from Supabase storage / database tables.

6. **Paid Book JSON Files Publicly Downloadable (`public/books/`)**:
   - *Issue*: Paid book JSON payloads (e.g. `book-paid-1.json` through `book-paid-55.json`) reside in `public/books/` and are copied directly into `dist/books/`, making the full text of paid collector books publicly downloadable over HTTP (`https://lireabooks.me/books/book-paid-*.json`) by anyone without authentication or purchase validation.
   - *Resolution Plan (Phase 1)*: Relocate paid book contents out of the public static folder into authenticated Supabase Storage buckets or protected database tables with strict RLS policies, only accessible via signed URLs or an Edge Function after verifying payment records in `public.payments`.

7. **Quote-Based Highlight Matching Across Dynamic Page Boundaries**:
   - *Issue*: Highlights and notes are matched against page HTML by literal substring replacement of quote text (`quote: cleanQ`). When dynamic responsive reflow or font size scaling places a sentence or paragraph break across two distinct rendered pages, a highlight that spans that page boundary may not match on either individual page sheet, and identical/duplicate text phrases within the same page will mark multiple times.
   - *Resolution Plan (Phase 2)*: Implement Range / Node offset anchoring tied to persistent DOM element identifiers or paragraph index + character offset ranges rather than pure raw substring searching.

8. **No Visible File Upload Button on Mobile Viewports (390x844)**:
   - *Issue*: On the live production site (`https://lireabooks.me`), there is no visible file input, upload button, or import menu in either the topbar or sidebar drawer. The only import path is desktop window drag-and-drop (`window.addEventListener('drop')`). Consequently, users on mobile devices (e.g. 390x844 viewport) where desktop drag-and-drop does not exist have no way to upload personal PDF or EPUB files into the vault.
   - *Resolution Plan (Phase 2)*: Surface an explicit, accessible "Import Book" button inside the personal vault section and mobile drawer that programmatically triggers `#file-import-input` across all screen sizes.

---

## 7. Reading Telemetry & Analytics Event Schema (Phase 1)

In Phase 1, telemetry is managed by `ReaderTrackingEmitter` (`src/tracking/index.js`), mounted globally on `window.__lireaTracking`. All telemetry acts as a pure in-memory event bus with zero network requests or third-party tracking calls.

### Emitted Events and Payloads

#### 1. `reader:page_view`
Emitted when a book is initially opened (`openBook`) or when an explicit chapter/page jump occurs (`goToPage`).

```typescript
{
  event: "reader:page_view",
  bookId: string,                  // Active book ID (e.g. "book-free-1", "book-free-5")
  chapterIndex: number,            // 0-indexed active chapter number
  offset: {
    paragraphIndex: number,        // 0-indexed paragraph anchor in current chapter
    charOffset: number             // Character offset within paragraph (0 if paragraph start)
  },
  wordsVisible: number,            // Word count of visible spread content via [\p{L}\p{N}]+
  timestamp: number,               // Unix epoch milliseconds (Date.now())
  metadata: Record<string, any>    // Extension metadata map (default: {})
}
```

#### 2. `reader:page_turn`
Emitted on each next or previous page turn navigation (`turnNext`, `turnPrev`).

```typescript
{
  event: "reader:page_turn",
  bookId: string,                  // Active book ID
  chapterIndex: number,            // 0-indexed chapter number of new current anchor
  offset: {
    paragraphIndex: number,        // 0-indexed paragraph anchor of first visible paragraph
    charOffset: number             // Character offset within paragraph (default: 0)
  },
  wordsVisible: number,            // Word count of visible spread content on new sheet
  timestamp: number,               // Unix epoch milliseconds (Date.now())
  metadata: Record<string, any>    // Extension metadata map (default: {})
}
```

### Telemetry Normalization Rules
Every emitted event is normalized by `ReaderTrackingEmitter.prototype.emit(event, payload)`:
- `event`: Required event name string (`reader:page_view`, `reader:page_turn`).
- `bookId`: Fallback to `'unknown'` if undefined.
- `chapterIndex`: Strictly cast to a number, fallback `0`.
- `offset`: Object guaranteed to have numeric `paragraphIndex` and `charOffset`.
- `wordsVisible`: Calculated using `countWords(text)` with Unicode property character matching `[\p{L}\p{N}]+`.
- `timestamp`: Defaults to `Date.now()`.
- `metadata`: Guaranteed to be an object (`payload.metadata || {}`).
- An in-memory ring buffer of the last 100 events is retained (`this.history`) accessible via `getRecentEvents(limit)`.



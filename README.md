# Liréa Books

Liréa Books is a static bookstore and reading site. Pages are plain HTML built with Vite. Books are JSON files in `books/`. Covers live in `covers/`. Payment goes through Razorpay. User data and login use Supabase.

The repo also holds one full manuscript, `books/book-focus-architecture.json`. Its title field reads "The Attention Advantage" and its author field reads "Shivam Thapliyal". The file has 16 chapter entries and 1,078 blocks. Each block is one string of text in `chapters[].paragraphs[]`.

## Run it

```
npm ci
npm run dev      serves the Vite app on port 3000
npm run build    copies books/ and covers/ into public/, then builds into dist/
npm run preview  serves the built site
node server.js   runs the local Node server
```

There is no `test` script in `package.json`. Run the four suites in `test/` one file at a time with `node test/<name>.cjs`. Two suites pass on `main` today, `admin_auth_test.cjs` and `admin_catalog_test.cjs`. The other two fail on `main`, and a separate PR fixes them.

## How a page loads

`index.html` fetches `/app-shell.html` and mounts the shop markup from it. `src/boot.js` then decides what loads next. Signed-out visitors get the intro video and the auth gate first. Signed-in visitors get `src/main.js`, which loads `app.js`, the reader, search, billing, and the home controllers. Book text and covers come from the `public/` mirror, not from `books/` at runtime.

```mermaid
flowchart TD
    V([Visitor browser]) -->|loads| P[HTML pages and public/app-shell.html]
    P -->|module script| B[src/boot.js]
    B -->|signed out| G[Intro video and auth gate]
    B -->|signed in| M[src/main.js and app.js]
    M -->|fetch JSON| BK[(public/books mirror)]
    M -->|fetch images| CV[(public/covers mirror)]
    M -->|login and data| SB[(Supabase)]
    M -->|checkout| RZ{{Razorpay api/}}
    G -.->|catalog script never loads| BK
```

One line summary: the browser loads the page shell, `boot.js` splits signed-out from signed-in visitors, and signed-in code fetches book files, covers, Supabase data, and Razorpay checkout.

The dashed arrow is the current failure path. Signed-out visitors do not load the catalog script, so the book list stays hidden behind the gate even though the book files are deployed.

## Folder map

Counts come from `git ls-files` on `main`, 11,830 tracked files in total. One folder holds one kind of thing. When two folders hold the same thing, the copy is listed here so the duplication is visible.

| Folder | Holds | Note |
|---|---|---|
| `books/` | 645 book JSON files | Source of truth for book text |
| `covers/` | 1,619 cover images | Source of truth for covers |
| `public/` | 2,605 files | Static mirror, plus hand-written `app-shell.html`, manifest, and service worker. `scripts/sync_assets.cjs` copies `books/` and `covers/` here at build time |
| `dist/` | 2,627 files | Vite build output, currently tracked in git |
| `src/` | 81 files | `boot.js` entry point, then `reader/`, `auth/`, `billing/`, `search/`, `tracking/`, `carousel/`, and other feature folders |
| `scripts/` | 134 files | Build, sync, audit, and deploy helpers, many written for one-off runs |
| `api/` | 4 files | Razorpay order and payment verification endpoints |
| `server.js` | 1 file | Local Node server |
| `supabase/` | Migrations and config | Database schema and server functions |
| `test/` | 4 files | The suites described under Run it |
| `tests/` | Older suites and recorded results | Not wired into any script |
| `videos/`, `assets/`, `fonts/` | Intro media, images, fonts | Loaded by the pages |
| root HTML files | `index.html`, `book.html`, `categories.html`, `profile.html`, `about.html`, `contact.html`, `verify-otp.html`, `admin.html`, `privacy.html`, `terms.html` | The Vite page inputs listed in `vite.config.js` |
| `app.js`, `style.css` | Legacy monoliths | Still loaded by the pages. Split only the part being changed |

## Target structure

The current tree works, but book files live in two places, build output is tracked, and `scripts/` holds one-off helpers next to build-critical ones. The target below keeps the same stack and changes only where files live. This follows the folder rules in the ICM harness the owner keeps locally: one home per fact, links instead of copies, factory files apart from run output, and a check at the end of every step.

```
AGENTS.md                 short catalog, routes each kind of task to its folder
README.md                 this file, setup and map
src/                      app code, one folder per job (reader, auth, billing, search, tracking)
books/                    book JSON shelf, the only copy
covers/                   cover shelf, the only copy
public/                   hand-written static files only (app-shell, manifest, service worker)
api/                      Razorpay endpoints
supabase/                 migrations and config
scripts/                  build factory only (sync checks, link check, size check)
test/                     suites, run from one npm script
dist/                     build output, not tracked
_archive/                 dead scripts and old results, moved here after a link check
```

Routing, in short form. Reader work goes to `src/reader/`. Login work goes to `src/auth/`. Payment work goes to `api/` and `src/billing/`. Book text changes go to one file in `books/`. Cover changes go to one file in `covers/`. Build changes go to `vite.config.js` and `scripts/`. Anything with no home yet gets a note in the README first, then a folder when the work repeats.

## Reading telemetry

`src/tracking/index.js` defines `ReaderTrackingEmitter`, mounted on `window.__lireaTracking`. It keeps events in memory only. No network call ships them.

Two events exist today. `reader:page_view` fires when a book opens or jumps to a chapter. `reader:page_turn` fires on next and previous page turns. Both carry `bookId`, `chapterIndex`, an `offset` with `paragraphIndex` and `charOffset`, `wordsVisible`, `timestamp`, and a `metadata` object. Missing fields fall back to `unknown`, `0`, or an empty object inside `emit`. The emitter keeps a capped history and exposes it through `getRecentEvents(limit)`.

## Known problems

Verified in code during the audit for this README. Kept short on purpose, each item names the file that proves it.

1. Paid unlock state sits in `localStorage` under `lirea_purchased_books_v1` in `app.js`. Anyone can set that key by hand.
2. `app.js` fetches `/api/accounts` in two places. Static GitHub Pages hosting has no such route, so those calls return 404 there.
3. The Google client ID is a constant in `app.js` (`GOOGLE_OAUTH_CLIENT_ID`). Local IPs fail GIS origin checks, so local sign-in needs a matching origin or the Supabase provider.
4. In-reader translation calls `translate.googleapis.com` with `client=gtx` in `app.js`. That endpoint has no uptime promise and rate limits by IP.
5. Paid book JSON sits in `public/books/`. `git ls-files` counts 54 `book-paid` files there, and the build copies them into `dist/books/`. Anyone can download a paid book over HTTP today.

## Cleanup order

Each step is its own PR, with the tests in `test/` run before and after.

1. Books first. Signed-out visitors can browse and open free books. Keep the purchase gate on paid books only.
2. Stop tracking `dist/`. Build it in CI. `.github/workflows/deploy.yml` already runs `npm run build`.
3. Serve `books/` and `covers/` once. Remove the build-time copy into `public/` in `scripts/sync_assets.cjs` after checking every reference.
4. Add one test script for `test/` and run it in CI before deploy.
5. Split `app.js` and `style.css` only in the module being changed.
6. Fix the known problems above, starting with paid JSON in `public/books/`.

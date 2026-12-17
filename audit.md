# Audit of pull requests by shiwang

This file lists the changes made through pull requests #2 to #5. It was written after #2, #3 and #4 merged. #5 was open when this file was written. Commit hashes and full diffs live in each pull request.

## PR #2 Chunk load recovery

Merged. Restored the ChunkLoadError listener in index.html after a redesign removed it. Aligned book.html on the same retry key and error patterns. Updated the catalog link test to read app-shell.html, where the catalog load had moved. Files changed: index.html, book.html, test/catalog_link_integrity_test.cjs.

## PR #3 README folder map

Merged. Documentation only. Replaced the stale Windows tree in README section 2 with measured counts from git ls-files, 11,830 tracked files at the time. Added a load order note and a cleanup proposal in order. No files were moved.

## PR #4 Browse first home page

Merged. This was the large change. It contains these parts:

- Signed-out visitors can browse. The home page no longer locks behind sign-in. Free books open without an account. Paid books keep the purchase check.
- Gooey pill navigation in the header, centered, with logo mark only at top left. Topbar search removed.
- Dark shot hero replaced the old hero and its 3D carousel stage. Giant BOOK wordmark with book spines, three category cards, manifesto, four featured books, category rows, and an authors block.
- Search chips, hero panel, shop sections, and trust strip removed from the home page. Footer columns removed on the categories page.
- Real covers wired through catalog data and renderers. Penguin editions verified by edition record for Pride and Prejudice, Sense and Sensibility, The Great Gatsby, The Time Machine, and Meditations. Gutenberg covers for Ulysses, Madame Bovary, and Les Misérables. Open Library covers for the Wealth pack titles and other named books.
- Bundle section cleaned. SF Pro stack for the section title and subtitle. Pack names in Plus Jakarta Sans at 24px and weight 800, same as the Top Free Books heading. Badge, tag labels, and descriptions removed. Cards centered. Price white. Button white with dark text, label Unlock Bundle.
- Book cards cleaned. Star ratings, FREE badges, category labels, author lines, price rows, and save pills removed in static markup and in the dynamic template. Titles centered under covers. One Read free button in white.
- Named books removed from the Top Free grid: Art of War, Meditations, The Time Machine, and Benjamin Franklin.
- Franklin cover misuse fixed. Richest Man in Babylon and Dr Jekyll no longer use the Franklin cover file.
- Cart close fixed. The cart modal markup shipped with the inert attribute and the open code never removed it, so buttons looked clickable and did nothing.
- Carousel autoplay drift turned off. Intro video source deferred to browser idle time.
- Lenis smooth scrolling added on the home app path. Off for reduced motion. Stopped while the auth lock is on.
- Sticker slap footer ported to vanilla JS. Script wordmark draws on scroll, stickers slap in as the pen passes, click the wordmark to replay. No React or GSAP added to the repo.
- Whole site theme set to black. Default theme is obsidian-slate in index.html, in app.js forced defaults, and on all root pages. Dark variables live in style.css. Surface overrides live in gooey-nav.css. Fable category variables flipped in src/styles/fable-books-categories.css. Body and main measure rgb(17, 17, 17).

## PR #5 Jekyll removal

Open when this audit was written. Removes the Dr Jekyll and Mr Hyde static card and excludes it from dynamic Top Free rendering. The page then runs from Top Free Books straight to the footer.

## Checks

Build: `npm run build` passes.

Tests: all four suites in test/ pass on main after PR #2 and #4 merged: admin_auth_test.cjs, admin_catalog_test.cjs, catalog_link_integrity_test.cjs, checkout_resilience_test.cjs. Before PR #2, the last two suites failed on main. Verified by running the suites in a clean worktree of origin/main.

Preview: desktop and 390px checks were run in a local preview during development. Header centering, removed element counts, card button colors, footer draw-in, and cart open and close were checked in the browser.

## Known remaining issues

- Paid book JSON still sits in public/books and copies into dist at build time. Anyone can download it over HTTP. The fix needs signed URLs or protected storage.
- Purchase state still lives in browser storage. A server check is the real fix.
- app.js still calls /api/accounts, which returns 404 on static hosting.
- The in-reader translator still calls the public gtx endpoint.
- The Google client id is still a constant in app.js.
- Book detail panels still use light surfaces in places. Reader themes stay a user choice.
- Sticker dragging from the source component was not ported. Stickers stay put, wordmark replay works.

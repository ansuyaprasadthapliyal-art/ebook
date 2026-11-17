const fs = require('fs');

let css = fs.readFileSync('style.css', 'utf8');

const marker = '/* ========================================================\n   LIRÉA GALLERY PEDESTAL ARCHITECTURE & 2-COLUMN MOBILE\n   ======================================================== */';

if (css.includes(marker)) {
  console.log('Styles already exist in style.css');
  process.exit(0);
}

const newStyles = `\n${marker}
.lirea-ecom-cover-container {
  background: #f4f5f7 !important;
  border-radius: 14px !important;
  padding: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  aspect-ratio: 4 / 5 !important;
  height: auto !important;
  margin-bottom: 0.75rem !important;
  position: relative !important;
  overflow: hidden !important;
  border: 1px solid rgba(226, 232, 240, 0.6) !important;
}

[data-app-theme="midnight-nebula"] .lirea-ecom-cover-container,
[data-app-theme="obsidian-slate"] .lirea-ecom-cover-container {
  background: #111827 !important;
  border-color: rgba(255, 255, 255, 0.08) !important;
}

.lirea-ecom-cover-img {
  max-height: 82% !important;
  max-width: 80% !important;
  width: auto !important;
  height: auto !important;
  object-fit: contain !important;
  border-radius: 3px 6px 6px 3px !important;
  box-shadow: 6px 10px 20px -2px rgba(15, 23, 42, 0.25), 2px 4px 8px -2px rgba(15, 23, 42, 0.15) !important;
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1) !important;
}

.lirea-ecom-card:hover .lirea-ecom-cover-img {
  transform: scale(1.05) translateY(-3px) rotate(0.5deg) !important;
}

/* Crimson Ribbon Accent */
.lirea-ecom-cover-container::after {
  content: '';
  position: absolute;
  top: 0;
  right: 14px;
  width: 14px;
  height: 24px;
  background: #dc2626;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25));
  z-index: 4;
}

/* Mobile 2-Column Balanced Alignment (max-width: 768px) */
@media (max-width: 768px) {
  .lirea-ecom-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
    gap: 14px 10px !important;
  }
  .lirea-ecom-card {
    padding: 8px 8px 12px 8px !important;
    border-radius: 14px !important;
  }
  .lirea-ecom-book-title {
    font-size: 0.88rem !important;
    min-height: 2.5em !important;
    line-height: 1.3 !important;
  }
  .lirea-ecom-author-name {
    font-size: 0.78rem !important;
  }
  .lirea-ecom-card-badge {
    top: 8px !important;
    right: 8px !important;
    font-size: 0.65rem !important;
    padding: 2px 6px !important;
  }
  .lirea-ecom-cat-strip {
    padding: 6px 0 !important;
  }
  .lirea-ecom-pill {
    padding: 6px 12px !important;
    font-size: 0.78rem !important;
    border-radius: 9999px !important;
  }
  .lirea-ecom-pill.active {
    background: #0f172a !important;
    color: #ffffff !important;
  }
}
`;

css += newStyles;
fs.writeFileSync('style.css', css, 'utf8');
console.log('✅ Successfully added Gallery Pedestal & 2-Column Mobile styles to style.css');

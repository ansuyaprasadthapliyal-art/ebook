const fs = require('fs');

let html = fs.readFileSync('browse.html', 'utf8');

const marker = '/* ========================================================\n   BROWSE GALLERY PEDESTAL & 2-COLUMN MOBILE ENHANCEMENT\n   ======================================================== */';

if (html.includes(marker)) {
  console.log('Browse pedestal already present');
  process.exit(0);
}

const browsePedestalStyles = `
    ${marker}
    .browse-card {
      border-radius: 16px !important;
      border: 1px solid rgba(226, 232, 240, 0.7) !important;
      overflow: hidden !important;
    }
    .browse-card:hover {
      transform: translateY(-5px) !important;
      box-shadow: 0 14px 28px rgba(15, 23, 42, 0.08) !important;
      border-color: rgba(180, 83, 9, 0.3) !important;
    }
    .browse-card-cover-wrap {
      background: #f4f5f7 !important;
      aspect-ratio: 4 / 5 !important;
      height: auto !important;
      padding: 0 !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      position: relative !important;
    }
    .browse-card-cover-wrap::after {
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
    .browse-card-cover {
      max-height: 82% !important;
      max-width: 80% !important;
      width: auto !important;
      height: auto !important;
      object-fit: contain !important;
      border-radius: 3px 6px 6px 3px !important;
      box-shadow: 6px 10px 20px -2px rgba(15, 23, 42, 0.25), 2px 4px 8px -2px rgba(15, 23, 42, 0.15) !important;
      transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1) !important;
    }
    .browse-card:hover .browse-card-cover {
      transform: scale(1.05) translateY(-3px) rotate(0.5deg) !important;
    }
    .browse-card-title {
      min-height: 2.6em;
      line-height: 1.35;
    }
    @media (max-width: 768px) {
      .browse-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
        gap: 14px 10px !important;
      }
      .browse-card {
        border-radius: 14px !important;
      }
      .browse-card-body {
        padding: 10px 8px !important;
      }
      .browse-card-title {
        font-size: 0.88rem !important;
      }
      .browse-card-author {
        font-size: 0.78rem !important;
      }
      .browse-card-actions {
        margin-top: 6px !important;
      }
    }
`;

html = html.replace('  </style>', browsePedestalStyles + '\n  </style>');
fs.writeFileSync('browse.html', html, 'utf8');
console.log('✅ Successfully enhanced browse.html with Gallery Pedestal & 2-Column Mobile alignment');

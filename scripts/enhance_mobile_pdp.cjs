const fs = require('fs');

let html = fs.readFileSync('book.html', 'utf8');

const marker = '/* ========================================================\n   MOBILE PDP GALLERY PEDESTAL (REFERENCE THEME)\n   ======================================================== */';

if (html.includes(marker)) {
  console.log('Mobile PDP pedestal already present in book.html');
  process.exit(0);
}

const mobilePdpStyles = `
    ${marker}
    @media (max-width: 860px) {
      .pdp-cover-col {
        width: 100%;
      }
      .pdp-cover-wrapper {
        background: #f4f5f7 !important;
        border-radius: 20px !important;
        padding: 24px 16px !important;
        max-width: 280px !important;
        aspect-ratio: 4 / 5 !important;
        margin: 0 auto !important;
        position: relative !important;
        overflow: hidden !important;
        border: 1px solid rgba(226, 232, 240, 0.7) !important;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05) !important;
      }
      .pdp-cover-wrapper::after {
        content: '';
        position: absolute;
        top: 0;
        right: 18px;
        width: 16px;
        height: 28px;
        background: #dc2626;
        clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 80%, 0 100%);
        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.25));
        z-index: 5;
      }
      .pdp-cover-img {
        max-height: 85% !important;
        max-width: 82% !important;
        width: auto !important;
        height: auto !important;
        object-fit: contain !important;
        border-radius: 4px 8px 8px 4px !important;
        box-shadow: 8px 14px 28px -4px rgba(15, 23, 42, 0.32), 2px 6px 12px -2px rgba(15, 23, 42, 0.16) !important;
      }
      .pdp-title {
        font-size: 1.65rem !important;
        text-align: left;
        margin-top: 8px;
      }
      .pdp-chips-row {
        justify-content: flex-start;
      }
    }
`;

// Insert before </style>
html = html.replace('  </style>', mobilePdpStyles + '\n  </style>');
fs.writeFileSync('book.html', html, 'utf8');
console.log('✅ Successfully enhanced mobile PDP pedestal in book.html');

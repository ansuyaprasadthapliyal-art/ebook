const fs = require('fs');

const figmaTokensCss = `
  /* ========================================================
     FIGMA DESIGN SYSTEM: OCCASION THEME TOKENS
     ======================================================== */
  :root {
    /* 🏛️ Default Sanctuary Haven (Emerald & Slate) */
    --theme-primary: #01875f;
    --theme-primary-hover: #016b4b;
    --theme-accent: #0071e3;
    --theme-gold: #f59e0b;
    --theme-bg-body: #ffffff;
    --theme-bg-subtle: #f8f9fa;
    --theme-banner-gradient: linear-gradient(135deg, #01875f 0%, #0d9488 100%);
    --theme-badge-bg: #dcfce7;
    --theme-badge-text: #15803d;
  }

  /* 🪔 1. Diwali & Festive Lights Theme */
  [data-theme="diwali"] {
    --theme-primary: #d97706 !important;
    --theme-primary-hover: #b45309 !important;
    --theme-accent: #dc2626 !important;
    --theme-gold: #fbbf24 !important;
    --theme-bg-subtle: #fffbeb !important;
    --theme-banner-gradient: linear-gradient(135deg, #78350f 0%, #b45309 50%, #d97706 100%) !important;
    --theme-badge-bg: #fef3c7 !important;
    --theme-badge-text: #92400e !important;
  }

  /* ❄️ 2. New Year & Winter Solstice Theme */
  [data-theme="new-year"] {
    --theme-primary: #2563eb !important;
    --theme-primary-hover: #1d4ed8 !important;
    --theme-accent: #7c3aed !important;
    --theme-gold: #38bdf8 !important;
    --theme-bg-subtle: #f0f9ff !important;
    --theme-banner-gradient: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%) !important;
    --theme-badge-bg: #e0f2fe !important;
    --theme-badge-text: #0369a1 !important;
  }

  /* 🎨 3. Spring Blossom & Holi Theme */
  [data-theme="spring-holi"] {
    --theme-primary: #ec4899 !important;
    --theme-primary-hover: #db2777 !important;
    --theme-accent: #8b5cf6 !important;
    --theme-gold: #f59e0b !important;
    --theme-bg-subtle: #fdf2f8 !important;
    --theme-banner-gradient: linear-gradient(135deg, #db2777 0%, #7c3aed 100%) !important;
    --theme-badge-bg: #fce7f3 !important;
    --theme-badge-text: #9d174d !important;
  }

  /* 🌙 4. Midnight Luxury Sanctuary Theme */
  [data-theme="midnight-sanctuary"] {
    --theme-primary: #10b981 !important;
    --theme-primary-hover: #059669 !important;
    --theme-accent: #6366f1 !important;
    --theme-gold: #eab308 !important;
    --theme-bg-subtle: #111827 !important;
    --theme-banner-gradient: linear-gradient(135deg, #022c22 0%, #064e3b 100%) !important;
    --theme-badge-bg: #064e3b !important;
    --theme-badge-text: #a7f3d0 !important;
  }

  /* Rebind core buttons to theme variables */
  .pdp-btn-primary, .lirea-ecom-btn-bag, .admin-btn-action {
    background-color: var(--theme-primary) !important;
  }
  .pdp-btn-primary:hover, .lirea-ecom-btn-bag:hover {
    background-color: var(--theme-primary-hover) !important;
  }
`;

const themeListenerScript = `
  <script>
    // Global Figma Occasion Theme Listener
    (function() {
      try {
        var activeTheme = localStorage.getItem('lirea_active_theme') || 'default';
        if (activeTheme !== 'default') {
          document.documentElement.setAttribute('data-theme', activeTheme);
        }
      } catch(_) {}

      window.setLireaOccasionTheme = function(themeName) {
        if (!themeName || themeName === 'default') {
          document.documentElement.removeAttribute('data-theme');
          localStorage.removeItem('lirea_active_theme');
          console.log('[Theme Engine]: Reset to Default Sanctuary');
        } else {
          document.documentElement.setAttribute('data-theme', themeName);
          localStorage.setItem('lirea_active_theme', themeName);
          console.log('[Theme Engine]: Activated occasion theme ->', themeName);
        }
      };
    })();
  </script>
`;

function injectTokens(file) {
  if (!fs.existsSync(file)) return;
  let html = fs.readFileSync(file, 'utf8');
  if (html.includes('FIGMA DESIGN SYSTEM: OCCASION THEME TOKENS')) {
    console.log('Tokens already present in', file);
    return;
  }

  // Inject CSS inside first <style>
  if (html.includes('<style>')) {
    html = html.replace('<style>', '<style>' + figmaTokensCss);
  }

  // Inject Script inside <head>
  html = html.replace('</head>', themeListenerScript + '\n</head>');

  fs.writeFileSync(file, html, 'utf8');
  console.log('Injected Figma Theme Tokens into', file);
}

injectTokens('index.html');
injectTokens('book.html');
injectTokens('admin.html');

const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const indexPath = path.join(rootDir, 'index.html');
const stylePath = path.join(rootDir, 'style.css');

console.log('[Liréa Rollout]: Applying 100% Pure Google Sign-In & Figma Occasions...');

// 1. UPDATE index.html
let indexContent = fs.readFileSync(indexPath, 'utf8');

// Target the old auth form and replace with pure 1-click Google layout
const oldFormRegex = /<!-- Heading & Subtitle -->[\s\S]*?<!-- Footer: Toggle Mode & Terms -->[\s\S]*?<\/div>[\s\S]*?<\/div>\s*<!-- RIGHT COLUMN/;

const newGoogleColHtml = `<!-- Heading & Subtitle -->
        <div class="lirea-auth-header">
          <h2 id="lirea-auth-title" class="lirea-auth-title">Welcome to Liréa</h2>
          <p id="lirea-auth-subtitle" class="lirea-auth-subtitle">Sign in with Google for instant 1-tap access to your reading sanctuary</p>
        </div>

        <!-- Status / Error Banner -->
        <div id="google-auth-error" class="lirea-auth-feedback" hidden></div>

        <!-- Centralized 1-Click Google Login -->
        <div class="lirea-social-section lirea-google-hero-section">
          <button type="button" id="google-oauth-popup-btn" class="lirea-btn-google lirea-btn-google-primary">
            <svg class="google-g-icon" width="22" height="22" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            <span id="google-submit-btn-text">Continue with Google</span>
          </button>
          <div id="google-gsi-btn-container" class="google-gsi-btn-container" style="display:none;"></div>
        </div>

        <!-- Zero-Password Value Badges -->
        <div class="lirea-auth-value-props">
          <div class="lirea-auth-value-item">
            <span class="lirea-auth-value-icon">⚡</span>
            <span>Zero passwords to remember or reset &bull; Zero OTP wait</span>
          </div>
          <div class="lirea-auth-value-item">
            <span class="lirea-auth-value-icon">📖</span>
            <span>Whispersync reading progress across all your devices</span>
          </div>
          <div class="lirea-auth-value-item">
            <span class="lirea-auth-value-icon">🛡️</span>
            <span>Secured via Google Identity &amp; Supabase Auth</span>
          </div>
        </div>

        <!-- Footer: Terms -->
        <div class="lirea-auth-footer">
          <span class="lirea-terms-text">By continuing, you agree to Lir\u00e9a's Terms &amp; Conditions and Privacy Policy.</span>
        </div>
      </div>

      <!-- RIGHT COLUMN`;

if (oldFormRegex.test(indexContent)) {
  indexContent = indexContent.replace(oldFormRegex, newGoogleColHtml);
  fs.writeFileSync(indexPath, indexContent, 'utf8');
  console.log('✓ index.html successfully upgraded to Pure 1-Click Google Sign-In!');
} else {
  console.log('⚠️ Could not match oldFormRegex in index.html, checking manual anchor...');
  const startMarker = '<!-- Heading & Subtitle -->';
  const endMarker = '<!-- RIGHT COLUMN: USER UPLOADED LIBRARY SANCTUARY IMAGE -->';
  const startIdx = indexContent.indexOf(startMarker);
  const endIdx = indexContent.indexOf(endMarker);
  if (startIdx !== -1 && endIdx !== -1) {
    const before = indexContent.substring(0, startIdx);
    const after = indexContent.substring(endIdx);
    indexContent = before + newGoogleColHtml.replace('<!-- RIGHT COLUMN', '') + after;
    fs.writeFileSync(indexPath, indexContent, 'utf8');
    console.log('✓ index.html successfully upgraded via anchor indices!');
  } else {
    console.error('❌ Failed to locate auth section in index.html');
  }
}

// 2. UPDATE style.css with Pure Google styles & Figma Occasions tokens
let styleContent = fs.readFileSync(stylePath, 'utf8');

const occasionStyles = `
/* ========================================================
   LIRÉA PURE 1-CLICK GOOGLE SIGN-IN & FIGMA OCCASIONS THEMES
   ======================================================== */
.lirea-google-hero-section {
  margin: 20px 0 16px 0;
  width: 100%;
}

.lirea-btn-google-primary {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 15px 24px;
  border-radius: 999px;
  border: 1.5px solid #E2DED4;
  background: #FFFFFF;
  color: #1F2937;
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.06), 0 1px 3px rgba(0, 0, 0, 0.04);
  transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
}

.lirea-btn-google-primary:hover {
  background: #FDFBF8;
  border-color: var(--theme-accent, #C5A059);
  transform: translateY(-2px);
  box-shadow: 0 8px 24px var(--theme-glow, rgba(197, 160, 89, 0.2));
}

.lirea-auth-value-props {
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: rgba(245, 239, 230, 0.55);
  border: 1px solid rgba(226, 222, 212, 0.8);
  border-radius: 18px;
  padding: 16px 18px;
  margin-bottom: 20px;
}

.lirea-auth-value-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: 'Plus Jakarta Sans', system-ui, sans-serif;
  font-size: 0.86rem;
  color: #4B5563;
  font-weight: 500;
  line-height: 1.35;
}

.lirea-auth-value-icon {
  font-size: 1.15rem;
  flex-shrink: 0;
}

/* FIGMA OCCASION DESIGN TOKENS */
:root, [data-theme="default"] {
  --theme-accent: #C5A059;
  --theme-accent-hover: #DFB76C;
  --theme-glow: rgba(197, 160, 89, 0.25);
  --theme-tag-bg: rgba(197, 160, 89, 0.12);
  --theme-festival-badge: "Classic Sanctuary";
}

[data-theme="diwali"] {
  --theme-accent: #FF7700;
  --theme-accent-hover: #FFA040;
  --theme-glow: rgba(255, 119, 0, 0.35);
  --theme-tag-bg: rgba(255, 99, 71, 0.18);
  --theme-festival-badge: "✨ Diwali Festival of Lights";
}

[data-theme="christmas"] {
  --theme-accent: #1B8A4D;
  --theme-accent-hover: #29A863;
  --theme-glow: rgba(27, 138, 77, 0.32);
  --theme-tag-bg: rgba(219, 58, 58, 0.18);
  --theme-festival-badge: "🎄 Holiday Season";
}

[data-theme="halloween"] {
  --theme-accent: #FF6600;
  --theme-accent-hover: #FF8533;
  --theme-glow: rgba(138, 43, 226, 0.35);
  --theme-tag-bg: rgba(255, 102, 0, 0.18);
  --theme-festival-badge: "🎃 Midnight Mystery";
}
`;

if (!styleContent.includes('LIRÉA PURE 1-CLICK GOOGLE SIGN-IN')) {
  styleContent += occasionStyles;
  fs.writeFileSync(stylePath, styleContent, 'utf8');
  console.log('✓ style.css successfully updated with Google-Only Auth and Figma Occasions tokens!');
} else {
  console.log('ℹ️ style.css already contains occasionStyles.');
}

console.log('[Liréa Rollout Complete]: Frontend ready!');

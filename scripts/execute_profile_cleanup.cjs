const fs = require('fs');

let lines = fs.readFileSync('profile.html.bak', 'utf8').split('\r\n');
if (lines.length <= 1) {
  lines = fs.readFileSync('profile.html.bak', 'utf8').split('\n');
}

console.log('Total lines:', lines.length);

// 1. Locate and replace <form id="profile-settings-form" ...> ... </form>
let formStart = -1, formEnd = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('id="profile-settings-form"')) formStart = i;
  if (formStart !== -1 && lines[i].includes('</form>')) {
    formEnd = i;
    break;
  }
}
console.log('Form bounds:', formStart, formEnd);

const cleanFormLines = [
  '      <!-- Sleek 2-Field Profile Form -->',
  '      <form id="profile-settings-form" class="profile-form-grid" onsubmit="return false;">',
  '        <div class="profile-field-group">',
  '          <label for="profile-field-fullname" class="profile-field-label">Full Name</label>',
  '          <input type="text" id="profile-field-fullname" class="profile-field-input" placeholder="Your full name" value="Reader" disabled>',
  '        </div>',
  '        <div class="profile-field-group">',
  '          <label for="profile-field-nickname" class="profile-field-label">Reader Handle / Nickname</label>',
  '          <input type="text" id="profile-field-nickname" class="profile-field-input" placeholder="Choose a nickname" value="Reader" disabled>',
  '        </div>',
  '      </form>'
];

// 2. Locate and replace profile-emails-section
let emailStart = -1, emailEnd = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('class="profile-emails-section"')) emailStart = i;
  if (emailStart !== -1 && lines[i].includes('<!-- DPDP Act (2023)')) {
    emailEnd = i;
    break;
  }
}
console.log('Email bounds:', emailStart, emailEnd);

const cleanEmailLines = [
  '      <!-- Connected Account & Cloud Whispersync Status -->',
  '      <div class="profile-emails-section" style="margin-top: 20px;">',
  '        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">',
  '          <h3 class="profile-emails-title" style="margin: 0;">Connected Account &amp; Whispersync</h3>',
  '          <span style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.78rem; font-weight: 700; color: #059669; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 4px 10px; border-radius: 9999px;">',
  '            <span style="width: 7px; height: 7px; border-radius: 50%; background: #10b981; display: inline-block;"></span>',
  '            <span>Cloud Whispersync Active</span>',
  '          </span>',
  '        </div>',
  '        <div class="profile-emails-list" id="profile-emails-list">',
  '          <div class="profile-email-item">',
  '            <div class="profile-email-icon-circle">',
  '              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">',
  '                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>',
  '              </svg>',
  '            </div>',
  '            <div class="profile-email-info">',
  '              <div class="profile-email-text" id="profile-primary-email">reader@lireabooks.me</div>',
  '              <div class="profile-email-date" id="profile-primary-email-date">Verified Reader Account • Continuous Sync</div>',
  '            </div>',
  '          </div>',
  '        </div>',
  '      </div>',
  ''
];

// 3. Locate and replace purchases container
let purchStart = -1, purchEnd = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('id="profile-purchases-container"')) purchStart = i;
  if (purchStart !== -1 && lines[i].includes('<!-- Return Navigation Bar -->')) {
    purchEnd = i;
    break;
  }
}
console.log('Purchases bounds:', purchStart, purchEnd);

const cleanPurchasesLines = [
  '      <div class="profile-purchases-container" id="profile-purchases-container">',
  '        <div class="profile-purchases-header">',
  '          <div class="profile-purchases-title-row">',
  '            <span style="font-size: 22px;">📚</span>',
  '            <div>',
  '              <h2 class="profile-purchases-title">Your Reading Sanctuary</h2>',
  '              <p class="profile-purchases-sub">Active reading progress, bookmarks &amp; unlocked editions</p>',
  '            </div>',
  '          </div>',
  '          <span class="profile-purchases-badge">✓ Synced</span>',
  '        </div>',
  '',
  '        <!-- Segmented Tab Switcher (Focused 2 Tabs) -->',
  '        <div class="profile-purchases-tabs" role="tablist">',
  '          <button type="button" class="profile-p-tab active" data-ptab="recent">',
  '            <span>📖 Currently Reading</span>',
  '          </button>',
  '          <button type="button" class="profile-p-tab" data-ptab="purchased">',
  '            <span>💎 My Purchased Library</span>',
  '          </button>',
  '        </div>',
  '',
  '        <!-- Panel 1: Currently Reading Books with Continue button -->',
  '        <div class="profile-p-panel active" id="profile-p-panel-recent">',
  '          <div class="profile-book-list" id="profile-currently-reading-list">',
  '            <div class="profile-book-item">',
  '              <img src="covers/book-focus-architecture.jpg?v=prev2" alt="The Attention Advantage" class="profile-book-thumb" onerror="this.src=\'covers/cover-fallback.svg\'">',
  '              <div class="profile-book-details">',
  '                <div class="profile-badge-in-progress">📖 In Progress · 68%</div>',
  '                <h3 class="profile-book-title">The Attention Advantage</h3>',
  '                <div class="profile-book-author">Shivam Thapliyal &bull; Chapter 4</div>',
  '                <div class="profile-progress-bar"><div class="profile-progress-fill" style="width: 68%;"></div></div>',
  '                <div class="profile-progress-text">Page 42 of 175 · ~14 mins left</div>',
  '              </div>',
  '              <a href="/?read=book-focus-architecture&page=42" class="profile-btn-continue">',
  '                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
  '                <span>Continue</span>',
  '              </a>',
  '            </div>',
  '',
  '            <div class="profile-book-item">',
  '              <img src="covers/book-paid-15.jpg" alt="Meditations" class="profile-book-thumb" onerror="this.src=\'covers/cover-fallback.svg\'">',
  '              <div class="profile-book-details">',
  '                <div class="profile-badge-in-progress">📖 In Progress · 32%</div>',
  '                <h3 class="profile-book-title">Meditations</h3>',
  '                <div class="profile-book-author">Marcus Aurelius &bull; Book IV</div>',
  '                <div class="profile-progress-bar"><div class="profile-progress-fill" style="width: 32%;"></div></div>',
  '                <div class="profile-progress-text">Page 65 of 204 · ~25 mins left</div>',
  '              </div>',
  '              <a href="/?read=bestseller-76&page=65" class="profile-btn-continue">',
  '                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>',
  '                <span>Continue</span>',
  '              </a>',
  '            </div>',
  '          </div>',
  '        </div>',
  '',
  '        <!-- Panel 2: Purchased Books -->',
  '        <div class="profile-p-panel" id="profile-p-panel-purchased" style="display:none;">',
  '          <div class="profile-book-list" id="profile-purchased-library-list">',
  '            <div class="profile-book-item">',
  '              <img src="covers/book-focus-architecture.jpg?v=prev2" alt="The Attention Advantage" class="profile-book-thumb" onerror="this.src=\'covers/cover-fallback.svg\'">',
  '              <div class="profile-book-details">',
  '                <div class="profile-badge-purchased">✓ Lifetime Unlocked</div>',
  '                <h3 class="profile-book-title">The Attention Advantage</h3>',
  '                <div class="profile-book-author">Shivam Thapliyal &bull; 175 Pages</div>',
  '                <div class="profile-book-sub">Premier Master Edition &bull; Permanent License</div>',
  '              </div>',
  '              <a href="/?read=book-focus-architecture" class="profile-btn-read">',
  '                <span>Read Now</span>',
  '              </a>',
  '            </div>',
  '',
  '            <div class="profile-book-item">',
  '              <img src="covers/book-paid-2.jpg" alt="Think and Grow Rich" class="profile-book-thumb" onerror="this.src=\'covers/cover-fallback.svg\'">',
  '              <div class="profile-book-details">',
  '                <div class="profile-badge-purchased">✓ Purchased &amp; Owned</div>',
  '                <h3 class="profile-book-title">Think and Grow Rich</h3>',
  '                <div class="profile-book-author">Napoleon Hill &bull; 238 Pages</div>',
  '                <div class="profile-book-sub">Gold Collector Edition &bull; Permanent License</div>',
  '              </div>',
  '              <a href="/?read=bestseller-30" class="profile-btn-read">',
  '                <span>Read Now</span>',
  '              </a>',
  '            </div>',
  '          </div>',
  '        </div>',
  '      </div>'
];

// 4. Locate and replace footer nav
let navStart = -1, navEnd = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('class="profile-card-footer-nav"')) navStart = i;
  if (navStart !== -1 && lines[i].includes('<!-- Direct Avatar Selection Modal')) {
    navEnd = i;
    break;
  }
}
console.log('Nav bounds:', navStart, navEnd);

const cleanNavLines = [
  '      <div class="profile-card-footer-nav" style="margin-top: 24px; display: flex; justify-content: space-between; align-items: center;">',
  '        <a href="/" class="profile-back-store-btn" id="profile-return-library-btn" style="text-decoration:none;">',
  '          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 18 9 12 15 6"/></svg>',
  '          <span>Return to Library Sanctuary</span>',
  '        </a>',
  '        <button type="button" id="profile-quick-logout-btn" style="background: transparent; border: 1px solid #cbd5e1; color: #64748b; font-weight: 600; font-size: 0.82rem; padding: 8px 16px; border-radius: 8px; cursor: pointer; transition: all 0.2s;">',
  '          Sign Out',
  '        </button>',
  '      </div>',
  '    </div>',
  '  </div>',
  ''
];

// Construct new lines array from bottom to top to preserve indices
lines.splice(navStart, navEnd - navStart, ...cleanNavLines);
lines.splice(purchStart, purchEnd - purchStart, ...cleanPurchasesLines);
lines.splice(emailStart, emailEnd - emailStart, ...cleanEmailLines);
lines.splice(formStart, (formEnd - formStart) + 1, ...cleanFormLines);

let newHtml = lines.join('\n');

// Clean up JS functions inside newHtml
newHtml = newHtml.replace(`      if (user && user.gender) document.getElementById('profile-field-gender').value = user.gender;
      if (user && user.country) document.getElementById('profile-field-country').value = user.country;
      if (user && user.language) document.getElementById('profile-field-language').value = user.language;
      if (user && user.timezone) document.getElementById('profile-field-timezone').value = user.timezone;`, '');

newHtml = newHtml.replace(`        const gender = document.getElementById('profile-field-gender').value;
        const country = document.getElementById('profile-field-country').value;
        const language = document.getElementById('profile-field-language').value;
        const timezone = document.getElementById('profile-field-timezone').value;`, '');

newHtml = newHtml.replace(`        user.gender = gender;
        user.country = country;
        user.language = language;
        user.timezone = timezone;`, '');

// Add logout event handler
const logoutHandlerCode = `      // Quick Sign Out Handler
      const logoutBtn = document.getElementById('profile-quick-logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          if (confirm('Sign out of your Liréa Reader profile on this device?')) {
            localStorage.removeItem('lirea_active_google_account_v1');
            localStorage.removeItem('lirea_google_user_v1');
            localStorage.removeItem('lirea_user');
            window.location.replace('/');
          }
        });
      }
    });`;

newHtml = newHtml.replace('    });\n  </script>', logoutHandlerCode + '\n  </script>');

fs.writeFileSync('profile.html', newHtml, 'utf8');
console.log('Successfully re-wrote profile.html with clean layout!');

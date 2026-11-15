const fs = require('fs');

let html = fs.readFileSync('profile.html', 'utf8');

// 1. Replace Form with Clean 2-Field Name / Handle
const oldFormStr = `<form id="profile-settings-form" class="profile-form-grid" onsubmit="return false;">
        <!-- Row 1: Full Name & Nick Name -->
        <div class="profile-field-group">
          <label for="profile-field-fullname" class="profile-field-label">Full Name</label>
          <input type="text" id="profile-field-fullname" class="profile-field-input" placeholder="Enter your full name" value="Alexa Rawles" disabled>
        </div>

        <div class="profile-field-group">
          <label for="profile-field-nickname" class="profile-field-label">Nick Name</label>
          <input type="text" id="profile-field-nickname" class="profile-field-input" placeholder="Enter your nickname" value="Alexa" disabled>
        </div>

        <!-- Row 2: Gender & Country -->
        <div class="profile-field-group">
          <label for="profile-field-gender" class="profile-field-label">Gender</label>
          <div class="profile-select-wrap">
            <select id="profile-field-gender" class="profile-field-select" disabled>
              <option value="" disabled selected>Select Gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Non-binary">Non-binary</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
            <svg class="profile-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>

        <div class="profile-field-group">
          <label for="profile-field-country" class="profile-field-label">Country</label>
          <div class="profile-select-wrap">
            <select id="profile-field-country" class="profile-field-select" disabled>
              <option value="" disabled selected>Select Country</option>
              <option value="United States">United States</option>
              <option value="United Kingdom">United Kingdom</option>
              <option value="Canada">Canada</option>
              <option value="Australia">Australia</option>
              <option value="India">India</option>
              <option value="Germany">Germany</option>
              <option value="France">France</option>
              <option value="Japan">Japan</option>
              <option value="Other">Other</option>
            </select>
            <svg class="profile-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>

        <!-- Row 3: Language & Time Zone -->
        <div class="profile-field-group">
          <label for="profile-field-language" class="profile-field-label">Language</label>
          <div class="profile-select-wrap">
            <select id="profile-field-language" class="profile-field-select" disabled>
              <option value="" disabled selected>Select Language</option>
              <option value="English">English</option>
              <option value="Spanish">Spanish</option>
              <option value="French">French</option>
              <option value="German">German</option>
              <option value="Japanese">Japanese</option>
              <option value="Hindi">Hindi</option>
            </select>
            <svg class="profile-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>

        <div class="profile-field-group">
          <label for="profile-field-timezone" class="profile-field-label">Time Zone</label>
          <div class="profile-select-wrap">
            <select id="profile-field-timezone" class="profile-field-select" disabled>
              <option value="" disabled selected>Select Time Zone</option>
              <option value="GMT-05:00 Eastern Time">(GMT-05:00) Eastern Time</option>
              <option value="GMT-08:00 Pacific Time">(GMT-08:00) Pacific Time</option>
              <option value="GMT+00:00 UTC">(GMT+00:00) UTC</option>
              <option value="GMT+01:00 Central European Time">(GMT+01:00) Central European Time</option>
              <option value="GMT+05:30 IST">(GMT+05:30) India Standard Time</option>
              <option value="GMT+09:00 JST">(GMT+09:00) Japan Standard Time</option>
            </select>
            <svg class="profile-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>
      </form>`;

const newFormStr = `<form id="profile-settings-form" class="profile-form-grid" onsubmit="return false;">
        <div class="profile-field-group">
          <label for="profile-field-fullname" class="profile-field-label">Full Name</label>
          <input type="text" id="profile-field-fullname" class="profile-field-input" placeholder="Your full name" value="Reader" disabled>
        </div>

        <div class="profile-field-group">
          <label for="profile-field-nickname" class="profile-field-label">Reader Handle</label>
          <input type="text" id="profile-field-nickname" class="profile-field-input" placeholder="Choose a nickname" value="Reader" disabled>
        </div>
      </form>`;

if (html.includes(oldFormStr)) {
  html = html.replace(oldFormStr, newFormStr);
  console.log('1. Form fields cleaned successfully.');
} else {
  console.error('Failed to locate oldFormStr');
}

// 2. Replace Email Section with Whispersync Status Card
const oldEmailStr = `<div class="profile-emails-section">
        <h3 class="profile-emails-title">My email Address</h3>
        
        <div class="profile-emails-list" id="profile-emails-list">
          <div class="profile-email-item">
            <div class="profile-email-icon-circle">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
              </svg>
            </div>
            <div class="profile-email-info">
              <div class="profile-email-text" id="profile-primary-email">alexarawles@gmail.com</div>
              <div class="profile-email-date" id="profile-primary-email-date">1 month ago</div>
            </div>
          </div>
        </div>

        <button type="button" class="profile-add-email-btn" id="profile-add-email-btn">
          +Add Email Address
        </button>
      </div>`;

const newEmailStr = `<div class="profile-emails-section" style="margin-top: 20px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
          <h3 class="profile-emails-title" style="margin: 0;">Connected Account &amp; Whispersync</h3>
          <span style="display: inline-flex; align-items: center; gap: 6px; font-size: 0.78rem; font-weight: 700; color: #059669; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 4px 10px; border-radius: 9999px;">
            <span style="width: 7px; height: 7px; border-radius: 50%; background: #10b981; display: inline-block;"></span>
            <span>Cloud Whispersync Active</span>
          </span>
        </div>
        
        <div class="profile-emails-list" id="profile-emails-list">
          <div class="profile-email-item">
            <div class="profile-email-icon-circle">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
              </svg>
            </div>
            <div class="profile-email-info">
              <div class="profile-email-text" id="profile-primary-email">reader@lireabooks.me</div>
              <div class="profile-email-date" id="profile-primary-email-date">Verified Reader Account • Continuous Sync</div>
            </div>
          </div>
        </div>
      </div>`;

if (html.includes(oldEmailStr)) {
  html = html.replace(oldEmailStr, newEmailStr);
  console.log('2. Email section replaced with Whispersync card.');
} else {
  console.error('Failed to locate oldEmailStr');
}

// 3. Replace Purchases with 2 Clean Tabs (Currently Reading & Purchased Library)
const purchasesStartTag = '<div class="profile-purchases-container" id="profile-purchases-container">';
const returnNavTag = '<!-- Return Navigation Bar -->';
const pStartIdx = html.indexOf(purchasesStartTag);
const rNavIdx = html.indexOf(returnNavTag);

if (pStartIdx !== -1 && rNavIdx !== -1) {
  const oldPurchasesFull = html.slice(pStartIdx, rNavIdx);
  const newPurchasesFull = `<div class="profile-purchases-container" id="profile-purchases-container">
        <div class="profile-purchases-header">
          <div class="profile-purchases-title-row">
            <span style="font-size: 22px;">📚</span>
            <div>
              <h2 class="profile-purchases-title">Your Reading Sanctuary</h2>
              <p class="profile-purchases-sub">Active reading progress, bookmarks &amp; unlocked editions</p>
            </div>
          </div>
          <span class="profile-purchases-badge">✓ Synced</span>
        </div>

        <!-- Segmented Tab Switcher (Focused 2 Tabs) -->
        <div class="profile-purchases-tabs" role="tablist">
          <button type="button" class="profile-p-tab active" data-ptab="recent">
            <span>📖 Currently Reading</span>
          </button>
          <button type="button" class="profile-p-tab" data-ptab="purchased">
            <span>💎 My Purchased Library</span>
          </button>
        </div>

        <!-- Panel 1: Currently Reading Books with Continue button -->
        <div class="profile-p-panel active" id="profile-p-panel-recent">
          <div class="profile-book-list" id="profile-currently-reading-list">
            <div class="profile-book-item">
              <img src="covers/book-focus-architecture.jpg?v=prev2" alt="The Attention Advantage" class="profile-book-thumb" onerror="this.src='covers/cover-fallback.svg'">
              <div class="profile-book-details">
                <div class="profile-badge-in-progress">📖 In Progress · 68%</div>
                <h3 class="profile-book-title">The Attention Advantage</h3>
                <div class="profile-book-author">Shivam Thapliyal &bull; Chapter 4</div>
                <div class="profile-progress-bar"><div class="profile-progress-fill" style="width: 68%;"></div></div>
                <div class="profile-progress-text">Page 42 of 175 · ~14 mins left</div>
              </div>
              <a href="/?read=book-focus-architecture&page=42" class="profile-btn-continue">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                <span>Continue</span>
              </a>
            </div>

            <div class="profile-book-item">
              <img src="covers/book-paid-15.jpg" alt="Meditations" class="profile-book-thumb" onerror="this.src='covers/cover-fallback.svg'">
              <div class="profile-book-details">
                <div class="profile-badge-in-progress">📖 In Progress · 32%</div>
                <h3 class="profile-book-title">Meditations</h3>
                <div class="profile-book-author">Marcus Aurelius &bull; Book IV</div>
                <div class="profile-progress-bar"><div class="profile-progress-fill" style="width: 32%;"></div></div>
                <div class="profile-progress-text">Page 65 of 204 · ~25 mins left</div>
              </div>
              <a href="/?read=bestseller-76&page=65" class="profile-btn-continue">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                <span>Continue</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Panel 2: Purchased Books -->
        <div class="profile-p-panel" id="profile-p-panel-purchased" style="display:none;">
          <div class="profile-book-list" id="profile-purchased-library-list">
            <div class="profile-book-item">
              <img src="covers/book-focus-architecture.jpg?v=prev2" alt="The Attention Advantage" class="profile-book-thumb" onerror="this.src='covers/cover-fallback.svg'">
              <div class="profile-book-details">
                <div class="profile-badge-purchased">✓ Lifetime Unlocked</div>
                <h3 class="profile-book-title">The Attention Advantage</h3>
                <div class="profile-book-author">Shivam Thapliyal &bull; 175 Pages</div>
                <div class="profile-book-sub">Premier Master Edition &bull; Permanent License</div>
              </div>
              <a href="/?read=book-focus-architecture" class="profile-btn-read">
                <span>Read Now</span>
              </a>
            </div>

            <div class="profile-book-item">
              <img src="covers/book-paid-2.jpg" alt="Think and Grow Rich" class="profile-book-thumb" onerror="this.src='covers/cover-fallback.svg'">
              <div class="profile-book-details">
                <div class="profile-badge-purchased">✓ Purchased &amp; Owned</div>
                <h3 class="profile-book-title">Think and Grow Rich</h3>
                <div class="profile-book-author">Napoleon Hill &bull; 238 Pages</div>
                <div class="profile-book-sub">Gold Collector Edition &bull; Permanent License</div>
              </div>
              <a href="/?read=bestseller-30" class="profile-btn-read">
                <span>Read Now</span>
              </a>
            </div>
          </div>
        </div>
      </div>
      `;
  html = html.replace(oldPurchasesFull, newPurchasesFull);
  console.log('3. Purchases section cleaned and streamlined.');
} else {
  console.error('Failed to locate purchases section slice indices');
}

// 4. Update the bottom footer with Return & Sign Out button
const oldNavStr = `<div class="profile-card-footer-nav">
        <a href="/" class="profile-back-store-btn" id="profile-return-library-btn" style="text-decoration:none;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 18 9 12 15 6"/></svg>
          <span>Return to Library Sanctuary</span>
        </a>
      </div>`;

const newNavStr = `<div class="profile-card-footer-nav" style="display: flex; justify-content: space-between; align-items: center;">
        <a href="/" class="profile-back-store-btn" id="profile-return-library-btn" style="text-decoration:none;">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="15 18 9 12 15 6"/></svg>
          <span>Return to Book Sanctuary</span>
        </a>
        <button type="button" id="profile-quick-logout-btn" style="background: transparent; border: 1px solid #cbd5e1; color: #64748b; font-weight: 600; font-size: 0.82rem; padding: 8px 16px; border-radius: 8px; cursor: pointer; transition: all 0.2s;">
          Sign Out
        </button>
      </div>`;

if (html.includes(oldNavStr)) {
  html = html.replace(oldNavStr, newNavStr);
  console.log('4. Footer navigation and sign out button wired.');
} else {
  console.error('Failed to locate oldNavStr');
}

// 5. Clean JS handlers
const oldJsHydrate = `      const fnInp = document.getElementById('profile-field-fullname');
      const nnInp = document.getElementById('profile-field-nickname');
      if (fnInp) fnInp.value = name;
      if (nnInp) nnInp.value = (user && user.nickname) || firstName;
      if (user && user.gender) document.getElementById('profile-field-gender').value = user.gender;
      if (user && user.country) document.getElementById('profile-field-country').value = user.country;
      if (user && user.language) document.getElementById('profile-field-language').value = user.language;
      if (user && user.timezone) document.getElementById('profile-field-timezone').value = user.timezone;`;

const newJsHydrate = `      const fnInp = document.getElementById('profile-field-fullname');
      const nnInp = document.getElementById('profile-field-nickname');
      if (fnInp) fnInp.value = name;
      if (nnInp) nnInp.value = (user && user.nickname) || firstName;`;

if (html.includes(oldJsHydrate)) {
  html = html.replace(oldJsHydrate, newJsHydrate);
  console.log('5. JS Hydration cleaned.');
}

const oldJsSave = `        const fn = document.getElementById('profile-field-fullname').value.trim() || 'Alexa Rawles';
        const nn = document.getElementById('profile-field-nickname').value.trim();
        const gender = document.getElementById('profile-field-gender').value;
        const country = document.getElementById('profile-field-country').value;
        const language = document.getElementById('profile-field-language').value;
        const timezone = document.getElementById('profile-field-timezone').value;

        let user = {};
        try {
          const stored = localStorage.getItem('lirea_active_google_account_v1') || localStorage.getItem('lirea_google_user_v1');
          if (stored) user = JSON.parse(stored);
        } catch(e) {}

        user.name = fn;
        user.nickname = nn;
        user.gender = gender;
        user.country = country;
        user.language = language;
        user.timezone = timezone;`;

const newJsSave = `        const fn = document.getElementById('profile-field-fullname').value.trim() || 'Reader';
        const nn = document.getElementById('profile-field-nickname').value.trim() || fn;

        let user = {};
        try {
          const stored = localStorage.getItem('lirea_active_google_account_v1') || localStorage.getItem('lirea_google_user_v1');
          if (stored) user = JSON.parse(stored);
        } catch(e) {}

        user.name = fn;
        user.nickname = nn;`;

if (html.includes(oldJsSave)) {
  html = html.replace(oldJsSave, newJsSave);
  console.log('6. JS Save handler cleaned.');
}

// Add logout event listener before ending script
const logoutListener = `      // Quick Sign Out Handler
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
    });
  </script>`;

html = html.replace('    });\n  </script>', logoutListener);

fs.writeFileSync('profile.html', html, 'utf8');
console.log('--- profile.html successfully updated! ---');

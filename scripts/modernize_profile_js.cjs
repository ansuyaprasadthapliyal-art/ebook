const fs = require('fs');

let html = fs.readFileSync('profile.html', 'utf8');

// Update JS loadProfile and event listeners
const oldJsBlock = `      const fnInp = document.getElementById('profile-field-fullname');
      const nnInp = document.getElementById('profile-field-nickname');
      if (fnInp) fnInp.value = name;
      if (nnInp) nnInp.value = (user && user.nickname) || firstName;
      if (user && user.gender) document.getElementById('profile-field-gender').value = user.gender;
      if (user && user.country) document.getElementById('profile-field-country').value = user.country;
      if (user && user.language) document.getElementById('profile-field-language').value = user.language;
      if (user && user.timezone) document.getElementById('profile-field-timezone').value = user.timezone;`;

const newJsBlock = `      const fnInp = document.getElementById('profile-field-fullname');
      const nnInp = document.getElementById('profile-field-nickname');
      if (fnInp) fnInp.value = name;
      if (nnInp) nnInp.value = (user && user.nickname) || firstName;`;

html = html.replace(oldJsBlock, newJsBlock);

// Update saveBtn click handler to not look for gender, country, etc.
const oldSaveBlock = `      saveBtn.addEventListener('click', () => {
        const fn = document.getElementById('profile-field-fullname').value.trim() || 'Alexa Rawles';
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

const newSaveBlock = `      saveBtn.addEventListener('click', () => {
        const fn = document.getElementById('profile-field-fullname').value.trim() || 'Reader';
        const nn = document.getElementById('profile-field-nickname').value.trim() || fn;

        let user = {};
        try {
          const stored = localStorage.getItem('lirea_active_google_account_v1') || localStorage.getItem('lirea_google_user_v1');
          if (stored) user = JSON.parse(stored);
        } catch(e) {}

        user.name = fn;
        user.nickname = nn;`;

html = html.replace(oldSaveBlock, newSaveBlock);

// Wire quick logout button
if (!html.includes('profile-quick-logout-btn')) {
  console.log('Notice: profile-quick-logout-btn not found');
} else {
  const logoutCode = `      // Quick Sign Out Button
      const logoutBtn = document.getElementById('profile-quick-logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
          if (confirm('Sign out of your Liréa Reader profile?')) {
            localStorage.removeItem('lirea_active_google_account_v1');
            localStorage.removeItem('lirea_google_user_v1');
            localStorage.removeItem('lirea_user');
            window.location.replace('/');
          }
        });
      }
    });`;
  html = html.replace("    });\n  </script>", logoutCode + "\n  </script>");
}

fs.writeFileSync('profile.html', html, 'utf8');
console.log('Successfully updated profile.html JS handlers');

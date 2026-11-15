const fs = require('fs');

let html = fs.readFileSync('profile.html', 'utf8');

// Find line numbers for form
const lines = html.split('\n');
console.log('Total lines in profile.html:', lines.length);

let formStart = -1, formEnd = -1;
let emailStart = -1, emailEnd = -1;
let purchasesStart = -1, purchasesEnd = -1;

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('id="profile-settings-form"')) formStart = i;
  if (formStart !== -1 && formEnd === -1 && lines[i].includes('</form>')) formEnd = i;
  
  if (lines[i].includes('class="profile-emails-section"')) emailStart = i;
  if (emailStart !== -1 && emailEnd === -1 && lines[i].includes('<!-- DPDP Act (2023)')) emailEnd = i;
  
  if (lines[i].includes('id="profile-purchases-container"')) purchasesStart = i;
  if (purchasesStart !== -1 && purchasesEnd === -1 && lines[i].includes('<!-- Choose Your Avatar Modal -->')) purchasesEnd = i;
}

console.log('form:', formStart, formEnd);
console.log('email:', emailStart, emailEnd);
console.log('purchases:', purchasesStart, purchasesEnd);

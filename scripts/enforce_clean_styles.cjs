const fs = require('fs');
const path = require('path');

const stylePath = path.resolve(__dirname, '../style.css');
let styleContent = fs.readFileSync(stylePath, 'utf8');

const forceHideCss = `
/* ========================================================
   STRICT PERMANENT ERADICATION OF EMAIL/PASSWORD INPUTS
   ======================================================== */
#lirea-email-auth-form,
.lirea-auth-form,
.lirea-password-label-row,
.lirea-password-wrap,
#lirea-field-name-group,
#lirea-field-email-group,
#lirea-field-password-group,
#lirea-field-otp-group,
#lirea-field-confirm-password-group,
#lirea-auth-submit-btn,
.lirea-btn-submit,
.lirea-auth-toggle-wrap,
#lirea-forgot-password-btn,
#lirea-resend-otp-btn {
  display: none !important;
  visibility: hidden !important;
  height: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  pointer-events: none !important;
}
`;

if (!styleContent.includes('STRICT PERMANENT ERADICATION OF EMAIL/PASSWORD INPUTS')) {
  styleContent += forceHideCss;
  fs.writeFileSync(stylePath, styleContent, 'utf8');
  console.log('✅ style.css updated with strict permanent eradication of email/password inputs!');
} else {
  console.log('ℹ️ style.css already contains eradication CSS.');
}

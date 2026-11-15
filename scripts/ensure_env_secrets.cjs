const fs = require('fs');

let env = fs.existsSync('.env') ? fs.readFileSync('.env', 'utf8') : '';

const requiredVars = [
  'ADMIN_MASTER_KEY=meenakshiji@shivam75051864191355141111989109',
  'ADMIN_IDENTIFIER=shivam@meenakshi1355141111989109',
  'JWT_SECRET=lirea_super_secure_vault_secret_998244353',
  'VIP_VERIFIED_SIGNATURE=lirea_vip_crypto_auth_sig_8892341'
];

let added = 0;
requiredVars.forEach(v => {
  const key = v.split('=')[0];
  if (!env.includes(key + '=')) {
    env += '\n' + v;
    added++;
  }
});

fs.writeFileSync('.env', env.trim() + '\n', 'utf8');
console.log(`Updated .env with ${added} security environment variables.`);

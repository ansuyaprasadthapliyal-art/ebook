const fs = require('fs');

function checkFile(f) {
  if (!fs.existsSync(f)) return;
  const content = fs.readFileSync(f, 'utf8');
  console.log(`\n=== Supabase analysis in ${f} ===`);
  
  // Find table queries like .from('...')
  const tableMatches = content.match(/\.from\(['"]([^'"]+)['"]\)/g) || [];
  const uniqueTables = Array.from(new Set(tableMatches.map(m => m.replace(/\.from\(['"]|['"]\)/g, ''))));
  console.log('Tables queried:', uniqueTables);
  
  // Check for URL/Key references
  const hasUrl = /supabaseUrl|SUPABASE_URL/i.test(content);
  const hasKey = /supabaseKey|SUPABASE_ANON_KEY|SUPABASE_SERVICE_ROLE_KEY/i.test(content);
  console.log('Has Supabase Config:', { hasUrl, hasKey });
}

checkFile('src/supabase.js');
checkFile('app.js');
checkFile('server.js');

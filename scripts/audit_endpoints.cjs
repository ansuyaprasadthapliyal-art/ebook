const fs = require('fs');

const serverCode = fs.readFileSync('server.js', 'utf8');

console.log('--- Express Endpoints in server.js ---');
const regex = /app\.(get|post|put|delete|patch|use)\s*\(\s*['"\`](\/[^'"`\s]+)['"\`]/g;
let match;
while ((match = regex.exec(serverCode)) !== null) {
  console.log(`${match[1].toUpperCase()} ${match[2]}`);
}

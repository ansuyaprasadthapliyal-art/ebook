const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1\\.system_generated\\logs\\transcript.jsonl', 'utf8');
const lines = content.trim().split('\n');
for (let i = Math.max(0, lines.length - 10); i < lines.length; i++) {
  const p = JSON.parse(lines[i]);
  console.log(i, p.step_index, p.source, p.type, (p.content || '').substring(0, 100));
}

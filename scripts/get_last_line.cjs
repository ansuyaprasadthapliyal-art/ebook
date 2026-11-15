const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1\\.system_generated\\logs\\transcript.jsonl', 'utf8');
const lines = content.trim().split('\n');
const lastLine = lines[lines.length - 1];
const parsed = JSON.parse(lastLine);
console.log('Source:', parsed.source, 'Type:', parsed.type);
console.log('Content preview:', (parsed.content || '').substring(0, 300));
if (parsed.media) console.log('Media:', parsed.media);

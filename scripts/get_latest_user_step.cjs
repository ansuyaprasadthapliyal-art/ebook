const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1\\.system_generated\\logs\\transcript.jsonl', 'utf8');
const lines = content.trim().split('\n');
for (let i = lines.length - 1; i >= 0; i--) {
  const p = JSON.parse(lines[i]);
  if (p.source === 'USER_EXPLICIT') {
    console.log('Found user step at index:', i, 'step_index:', p.step_index);
    console.log('Content:', p.content);
    if (p.media) console.log('Media:', JSON.stringify(p.media));
    break;
  }
}

const fs = require('fs');
const readline = require('readline');

async function getLastUserInputs() {
  const fileStream = fs.createReadStream('C:\\Users\\story\\.gemini\\antigravity\\brain\\613c9464-e45f-467f-b55c-d2778675bbd1\\.system_generated\\logs\\transcript.jsonl');
  const rl = readline.createInterface({ input: fileStream, crlfDelay: Infinity });

  const inputs = [];
  for await (const line of rl) {
    if (line.includes('"type":"USER_INPUT"')) {
      inputs.push(JSON.parse(line));
    }
  }

  const lastFew = inputs.slice(-3);
  console.log(JSON.stringify(lastFew, null, 2));
}

getLastUserInputs();

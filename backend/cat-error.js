const fs = require('fs');
const buffer = fs.readFileSync('error.log');
const text = buffer.toString('utf16le');
const lines = text.split(/\r?\n/);
lines.forEach((line, i) => {
  if (line.trim().length > 0) {
    console.log(`[L${i}] ${line.slice(0, 150)}`);
  }
});

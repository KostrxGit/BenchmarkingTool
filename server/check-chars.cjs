const fs = require('fs');
const text = fs.readFileSync('competitor_full_text.txt', 'utf8');
console.log('Length:', text.length);
console.log('Character codes:');
for (let i = 0; i < text.length; i++) {
  const char = text[i];
  const code = char.charCodeAt(0);
  const display = code === 10 ? '\\n' : code === 13 ? '\\r' : code === 32 ? 'space' : char;
  console.log(`[${i}]: '${display}' (code ${code})`);
}

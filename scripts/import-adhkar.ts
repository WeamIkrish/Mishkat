// Usage: npm run import:adhkar -- <reviewed.json>
// Each item: { "category": "morning|evening|prayer|sleep|waking", "text": "...", "repeat": 3, "reference": "..." }
import { readFileSync, writeFileSync } from 'node:fs';
const path = process.argv[2];
if (!path) { console.error('Usage: npm run import:adhkar -- <file.json>'); process.exit(1); }
const items = JSON.parse(readFileSync(path, 'utf8'));
const cats = ['morning', 'evening', 'prayer', 'sleep', 'waking'];
items.forEach((x: any, i: number) => {
  if (!cats.includes(x.category) || !x.text?.trim() || !x.reference?.trim() || !(Number.isInteger(x.repeat) && x.repeat > 0))
    throw new Error(`Item ${i + 1}: needs category, text, repeat and reference`);
});
writeFileSync('src/data/adhkar.json', JSON.stringify(items, null, 1));
console.log(`Imported ${items.length} items`);

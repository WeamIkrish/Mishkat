// Usage: npm run import:quran -- "<KFGQPC Qalun .docx>" "<KFGQPC Qalun .ttf>"
import { createHash } from 'node:crypto';
import { copyFileSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { inflateRawSync } from 'node:zlib';
import { documentLines, parseQuran, validate } from '../src/lib/quran.ts';

function zipEntry(zip: Buffer, name: string): Buffer {
  let end = zip.length - 22;
  while (end >= 0 && zip.readUInt32LE(end) !== 0x06054b50) end--;
  if (end < 0) throw new Error('Not a .docx file');
  let at = zip.readUInt32LE(end + 16);
  for (let i = 0; i < zip.readUInt16LE(end + 10); i++) {
    const method = zip.readUInt16LE(at + 10), size = zip.readUInt32LE(at + 20), nameLen = zip.readUInt16LE(at + 28), local = zip.readUInt32LE(at + 42);
    if (zip.toString('utf8', at + 46, at + 46 + nameLen) === name) {
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28);
      const data = zip.subarray(start, start + size);
      return method === 8 ? inflateRawSync(data) : data;
    }
    at += 46 + nameLen + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32);
  }
  throw new Error(`${name} not found in .docx`);
}

const [docPath, fontPath] = process.argv.slice(2);
if (!docPath || !fontPath) { console.error('Usage: npm run import:quran -- <file.docx> <font.ttf>'); process.exit(1); }
const names = `${basename(docPath)} ${basename(fontPath)}`;
if (/hafs|warsh/i.test(names) || !/qal[ou]+n/i.test(names)) {
  console.error('Refused: file names must be those of the official Qalun package.'); process.exit(1);
}
const doc = readFileSync(docPath), font = readFileSync(fontPath);
const quran = parseQuran(documentLines(zipEntry(doc, 'word/document.xml').toString('utf8')));
const errors = validate(quran);
const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex');
const counts = quran.surahs.map(s => `${s.id}. ${s.name}: ${quran.verses.filter(v => v.surah === s.id).length}`);
writeFileSync('docs/VALIDATION_REPORT.md', [
  '# Quran import validation report', '',
  `- Date: ${new Date().toISOString()}`,
  `- Text: ${basename(docPath)} (sha256 ${sha(doc)})`,
  `- Font: ${basename(fontPath)} (sha256 ${sha(font)})`,
  `- Surahs ${quran.surahs.length}; verses ${quran.verses.length}; pages ${quran.pages.length}`,
  '- Checks: verse numbers in the document run 1..n in every surah; 15 lines per page (8 on pages 1 and 2)',
  `- Result: ${errors.length ? 'FAILED' : 'PASSED'}`, '',
  '## Errors', ...(errors.length ? errors.map(x => `- ${x}`) : ['- none']), '',
  '## Surahs and verse counts (read from the document)', ...counts, '',
  '## Limits',
  '- These are structural checks. The document does not mark juz or hizb starts, so none are imported.',
  "- The font's signature was not verified. Compare sample pages with the printed Qalun mushaf.",
].join('\n') + '\n');
if (errors.length) { console.error('Validation failed; nothing imported.\n' + errors.join('\n')); process.exit(1); }
writeFileSync('assets/quran/quran.json', JSON.stringify({ sha256: sha(doc), surahs: quran.surahs, verses: quran.verses, pages: quran.pages }));
copyFileSync(fontPath, 'assets/fonts/qalun.ttf');
writeFileSync('src/generated/font.ts', "// Written by scripts/import-quran.ts\nexport const quranFont: number | null = require('../../assets/fonts/qalun.ttf');\n");
console.log('Imported. Review docs/VALIDATION_REPORT.md');

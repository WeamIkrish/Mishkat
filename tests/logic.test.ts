import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hijri } from '../src/lib/hijri.ts';
import { plan, daysBetween } from '../src/lib/khatmah.ts';
import { documentLines, normalizeArabic, parseQuran, validate } from '../src/lib/quran.ts';

// Synthetic placeholder words only; no Quranic text is used in tests.
const xml = '<w:p><w:r><w:t>سُورَةُ اختبار</w:t><w:br/><w:t xml:space="preserve">كلمة\u00a0\u06dd١ ثم </w:t><w:br/><w:t>بعد\u00a0\u06dd٢</w:t><w:br w:type="page"/></w:r></w:p>';
test('reads lines, pages and verses from Word XML', () => {
  const q = parseQuran(documentLines(xml));
  assert.equal(q.pages.length, 2);
  assert.deepEqual(q.verses.map(v => v.text), ['كلمة\u00a0\u06dd١', 'ثم بعد\u00a0\u06dd٢']);
  assert.deepEqual(q.errors, []);
});
test('rejects a gap in verse numbers', () => assert.match(parseQuran(documentLines(xml.replace('٢', '٣'))).errors[0], /expected/));
test('rejects an incomplete document', () => assert.ok(validate(parseQuran(documentLines(xml))).length >= 3));
test('search key ignores marks and hamza forms', () => assert.equal(normalizeArabic('أَمْثِلَةٌ'), 'امثله'));
test('khatmah target', () => {
  assert.equal(daysBetween('2026-12-27', '2027-01-03'), 7);
  assert.deepEqual(plan(600, 30, '2026-12-01', 0, '2026-12-01'), { remaining: 600, daysLeft: 30, target: 20, percent: 0 });
  assert.equal(plan(600, 30, '2026-01-01', 590, '2026-12-01').target, 10);
});
test('tabular hijri', () => { const h = hijri(new Date(2026, 1, 18)); assert.equal(h.month, 9); assert.equal(h.year, 1447); });
test('search finds modern spelling of waw + dagger alef', () => assert.equal(normalizeArabic('صَلَو\u0670ة'), 'صلاه'));
test('every surah except At-Tawbah has a separate basmala', async () => {
  const { readFileSync } = await import('node:fs');
  const d = JSON.parse(readFileSync('assets/quran/quran.json', 'utf8'));
  assert.deepEqual(d.surahs.filter((s: { basmala: string | null }) => !s.basmala).map((s: { id: number }) => s.id), [9]);
});
test('search matches everyday spelling', () => {
  const same = (typed: string, mushaf: string) => assert.equal(normalizeArabic(typed), normalizeArabic(mushaf));
  same('ذلك', 'ذَ\u0670لِكَ');
  same('الليل', 'اليْلِ');
  same('يا أيها', 'يَ\u0670أَيُّهَا');
  same('شيئا', 'شَيْـ\u0654ا');
});

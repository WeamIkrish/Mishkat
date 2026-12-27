/** Parsing of the KFGQPC Qalun Word document, validation and search keys. Verse text is copied, never edited. */
export const EXPECTED_SURAHS = 114;
export const EXPECTED_VERSES = 6214;
export const EXPECTED_PAGES = 604;

export type Surah = { id: number; name: string; basmala: string | null };
export type Verse = { surah: number; ayah: number; page: number; text: string };
/** A mushaf line: surah heading, basmala, or text split by verse (verse ids start at 1). */
export type Line = { kind: 'surah' | 'basmala'; text: string } | { kind: 'text'; parts: [number, string][] };
export type Quran = { surahs: Surah[]; verses: Verse[]; pages: Line[][]; errors: string[] };

const unescapeXml = (s: string) => s.replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => ({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" })[e as 'amp']!);

/** document.xml -> pages of non-empty lines. Word line breaks and page breaks mirror the printed mushaf. */
export function documentLines(xml: string): string[][] {
  const pages: string[][] = [[]];
  let line = '';
  const flush = () => { const t = line.replace(/^[ \t]+|[ \t]+$/g, ''); if (t) pages[pages.length - 1].push(t); line = ''; };
  for (const m of xml.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:br(?: w:type="(\w+)")?\s*\/>|<w:tab\/>|<\/w:p>/g)) {
    if (m[1] !== undefined) line += unescapeXml(m[1]);
    else if (m[0] === '<w:tab/>') line += ' ';
    else { flush(); if (m[2] === 'page') pages.push([]); }
  }
  flush();
  return pages;
}

export function parseQuran(source: string[][]): Quran {
  const surahs: Surah[] = [], verses: Verse[] = [], pages: Line[][] = [], errors: string[] = [];
  let ayah = 0, parts: string[] = [], startPage = 0, afterHeader = false;
  source.forEach((lines, p) => {
    const out: Line[] = [];
    for (const text of lines) {
      const hasMark = text.includes('\u06dd');
      if (!hasMark && text.startsWith('سُورَةُ ') && text.length < 40) {
        if (parts.length) errors.push(`Unterminated verse before surah ${surahs.length + 1}`);
        surahs.push({ id: surahs.length + 1, name: text.slice('سُورَةُ '.length), basmala: null });
        ayah = 0; parts = []; afterHeader = true; out.push({ kind: 'surah', text }); continue;
      }
      const surah = surahs[surahs.length - 1];
      if (!surah) { errors.push('Text found before the first surah heading'); continue; }
      if (afterHeader && !hasMark && normalizeArabic(text.replace(/\u0670/g, '')) === 'بسم الله الرحمن الرحيم') {
        surah.basmala = text; afterHeader = false; out.push({ kind: 'basmala', text }); continue;
      }
      afterHeader = false;
      const row: [number, string][] = [];
      for (const piece of text.split(/(?<=\u06dd[٠-٩]+)(?![٠-٩])/)) {
        const t = piece.replace(/^ +| +$/g, '');
        if (!t) continue;
        if (!parts.length) startPage = p + 1;
        parts.push(t); row.push([verses.length + 1, t]);
        const mark = /\u06dd\s*([٠-٩]+)$/.exec(t);
        if (mark) {
          const n = Number(mark[1].replace(/./g, d => String(d.charCodeAt(0) - 0x660)));
          if (n !== ++ayah) errors.push(`Verse number ${n} where ${ayah} was expected in surah ${surah.id}`);
          verses.push({ surah: surah.id, ayah, page: startPage, text: parts.join(' ') });
          parts = [];
        }
      }
      out.push({ kind: 'text', parts: row });
    }
    pages.push(out);
  });
  if (parts.length) errors.push('Unterminated verse at end of document');
  return { surahs, verses, pages, errors };
}

export function validate(q: Quran): string[] {
  const e = [...q.errors];
  if (q.surahs.length !== EXPECTED_SURAHS) e.push(`Expected ${EXPECTED_SURAHS} surahs, found ${q.surahs.length}`);
  if (q.verses.length !== EXPECTED_VERSES) e.push(`Expected ${EXPECTED_VERSES} verses, found ${q.verses.length}`);
  if (q.pages.length !== EXPECTED_PAGES) e.push(`Expected ${EXPECTED_PAGES} pages, found ${q.pages.length}`);
  q.pages.forEach((lines, i) => { const n = i < 2 ? 8 : 15; if (lines.length !== n) e.push(`Page ${i + 1}: ${lines.length} lines, expected ${n}`); });
  q.surahs.forEach(x => { if (x.id !== 9 && !x.basmala) e.push(`Surah ${x.id}: basmala heading not found`); });
  q.verses.forEach(v => { if (/[\uFFFD<>A-Za-z]/.test(v.text)) e.push(`Corrupt characters at ${v.surah}:${v.ayah}`); });
  return e.slice(0, 50);
}

/** Search key only: strips marks and unifies letter forms, including the Extended-B alef forms this font uses. */
export function normalizeArabic(s: string): string {
  return s.replace(/شيئ/g, 'شي') // typed شيئا, written شيـٔا
    .replace(/[\u064B-\u065F\u06D6-\u06ED\u08D3-\u08FF]/g, '')
    .replace(/(صل|زك|حي)و\u0670(?=ة)/g, '$1ا') // الصلوٰة -> الصلاة
    // words that modern spelling writes without the alef
    .replace(/ذ\u0670(?=ل)|ه\u0670(?=ذ|ؤ)|ل\u0670(?=ك(?:ن|$| )|ئك)/g, m => m[0]) // ذلك هذا هؤلاء لكن أولئك
    .replace(/(إل)\u0670(?=ه)|(رحم)\u0670(?=ن)/g, '$1$2') // إله الرحمن
    .replace(/\u0670/g, 'ا')
    .replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED\u0883-\u089F\u08C9\u08D3-\u08FF\u0640\uE000-\uF8FF\u0660-\u06690-9]/g, '')
    .replace(/[أإآٱ\u0870-\u0882]/g, 'ا').replace(/[ىے]/g, 'ي').replace(/ة/g, 'ه').replace(/ءا/g, 'ا')
    .replace(/\s+/g, ' ').trim()
    .replace(/(^| )([وف]?)يا /g, '$1$2يا') // يا أيها is one word in the mushaf
    .replace(/لليل/g, 'ليل'); // الليل is written اليل
}

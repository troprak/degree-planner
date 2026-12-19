/* Transcript import: reads a digital (text-based) transcript PDF in the browser and turns it into
   semesters, course codes and grades. Nothing is uploaded; only codes, grades, credits and term
   names are kept. Works without any per-school setup when the transcript has:
   - term headings with a year and term, e.g. "2025-2026 Fall Semester" or "2024-2025 Yılı Güz Dönemi"
   - one course per line, starting with its code and followed by credits and the letter grade
   Layouts with two terms side by side are split into columns. */

const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@6.5.438/build/';

const TERM_WORDS = {fall: 'fall', autumn: 'fall', 'güz': 'fall', guz: 'fall', spring: 'spring', bahar: 'spring', summer: 'summer', yaz: 'summer'};
const W = '(fall|autumn|spring|summer|güz|guz|bahar|yaz)';
const HEAD = [
  new RegExp(`(\\d{4})\\s*[-–/]\\s*(\\d{4})(?:\\s+(?:yılı|yili|academic year))?\\s+${W}`, 'giu'),
  new RegExp(`${W}\\s+(?:semester|term|dönemi|yarıyılı)?\\s*,?\\s*(\\d{4})\\s*[-–/]\\s*(\\d{4})`, 'giu')
];
const CODE = /^\s*([A-ZÇĞİÖŞÜ]{2,6})\s?(\d{3}[A-ZÇĞİÖŞÜ]?)(?![\d])/u;
const NUM_PAIR = /(\d+(?:[.,]\d+)?)\s*\|\s*(\d+(?:[.,]\d+)?)/;
const NUM = /(?<![\w.,(])(\d{1,2}(?:[.,]\d+)?)(?![\w.,)])/;
const GPA = /(?<![\d.,])([0-4][.,]\d{1,2})(?![\d.,])/g;
const num = s => +String(s).replace(',', '.');

export async function readPdf(buffer) {
  const pdfjs = await import(PDFJS + 'pdf.min.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
  const doc = await pdfjs.getDocument({data: buffer}).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i), vp = page.getViewport({scale: 1}), tc = await page.getTextContent();
    pages.push({w: vp.width, items: tc.items.filter(it => it.str).map(it => ({
      s: it.str.normalize('NFC'), x: it.transform[4], y: vp.height - it.transform[5],
      w: it.width, h: Math.abs(it.transform[3]) || it.height || 8}))});
  }
  return pages;
}

/* Group a page's text pieces into lines (same height on the page), left to right */
function toLines(items) {
  const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x), lines = [];
  for (const it of sorted) {
    const l = lines[lines.length - 1];
    if (l && Math.abs(it.y - l.y) < Math.max(2, it.h * 0.45)) l.items.push(it);
    else lines.push({y: it.y, items: [it]});
  }
  lines.forEach(l => l.items.sort((a, b) => a.x - b.x));
  return lines;
}
function textOf(items) {
  let t = '', prev = null;
  for (const it of items) {
    if (prev && it.x - (prev.x + prev.w) > it.h * 0.12) t += ' ';
    t += it.s; prev = it;
  }
  return t.replace(/\s+/g, ' ').trim();
}
function headings(text) {
  const out = [];
  for (const re of HEAD) {
    re.lastIndex = 0; let m;
    while ((m = re.exec(text))) {
      const word = (re === HEAD[0] ? m[3] : m[1]).toLocaleLowerCase('tr');
      const y0 = re === HEAD[0] ? m[1] : m[2], y1 = re === HEAD[0] ? m[2] : m[3];
      if (+y1 === +y0 + 1) out.push({y: `${y0}-${y1}`, t: TERM_WORDS[word] || TERM_WORDS[word.replace('ı', 'i')], at: m.index});
    }
  }
  return out.filter(h => h.t).sort((a, b) => a.at - b.at);
}
/* x where a two-column page splits: the emptiest vertical strip near the middle */
function columnSplit(page) {
  const lo = page.w * 0.35, hi = page.w * 0.65; let best = page.w / 2, bestN = Infinity;
  for (let x = lo; x <= hi; x += 2) {
    const n = page.items.filter(it => it.s.trim() && it.x < x && it.x + it.w > x).length;
    if (n < bestN || (n === bestN && Math.abs(x - page.w / 2) < Math.abs(best - page.w / 2))) { bestN = n; best = x; }
  }
  return best;
}

/* Turn the PDF text into terms with rows. `grades` is the program's grade list. */
export function parseTranscript(pages, grades) {
  const opts = [...grades].filter(g => g && g !== 'P').sort((a, b) => b.length - a.length);
  const GRADE = new RegExp(`(?:^|[^A-Za-zÇĞİÖŞÜçğıöşü])(${opts.map(g => g.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?=$|[^A-Za-zÇĞİÖŞÜçğıöşü])`, 'u');
  const twoCol = pages.some(p => toLines(p.items).some(l => headings(textOf(l.items)).length >= 2));
  const terms = new Map(), headerGpas = [], headerLines = [], cur = [null, null], last = [null, null], course = [null, null];
  const BARE = /^[A-ZÇĞİÖŞÜ]{2,6}\s?\d{3}[A-ZÇĞİÖŞÜ]?$/u, REF = /:\s*([A-ZÇĞİÖŞÜ]{2,6}\s?\d{3}[A-ZÇĞİÖŞÜ]?)\b/u;
  const replaces = (row, code) => { code = code.replace(/\s/g, '').normalize('NFC'); if (code !== row.code) row.replaces = code; };
  const term = (y, t) => { const k = y + ' ' + t; if (!terms.has(k)) terms.set(k, {y, t, rows: [], gpas: []}); return terms.get(k); };

  function segment(text, col) {
    if (!text) return;
    const hs = headings(text);
    if (hs.length) { cur[col] = term(hs[0].y, hs[0].t); last[col] = course[col] = null; return; }
    // a note such as "2024 - Bahar : CS106" under a course: it replaced that earlier course
    if (course[col] && BARE.test(text)) { replaces(course[col], text); return; }
    const m = CODE.exec(text);
    if (m && cur[col]) {
      const rest = text.slice(m[0].length);
      const pair = NUM_PAIR.exec(rest), one = pair ? null : NUM.exec(rest);
      const numAt = pair ? pair.index : one ? one.index : -1;
      const after = numAt >= 0 ? rest.slice(numAt + (pair || one)[0].length) : rest;
      const g = GRADE.exec(after);
      if (numAt >= 0 || g) {
        const row = {code: (m[1] + m[2]).normalize('NFC'), g: g ? g[1] : '',
          name: (numAt >= 0 ? rest.slice(0, numAt) : rest).trim(),
          c: pair ? num(pair[1]) : null, e: pair ? num(pair[2]) : one ? num(one[1]) : null};
        const ref = REF.exec(after); if (ref) replaces(row, ref[1]);
        cur[col].rows.push(row); last[col] = course[col] = row; return;
      }
    }
    // a wrapped course name continues on the next line
    if (last[col] && !/[\d:]/.test(text) && /^[A-Za-zÇĞİÖŞÜçğıöşü&,.' -]+$/u.test(text)) { last[col].name += ' ' + text; return; }
    last[col] = null;
    const gp = [...text.matchAll(GPA)].map(x => num(x[1]));
    (cur[col] ? cur[col].gpas : headerGpas).push(...gp);
  }

  for (const page of pages) {
    const lines = toLines(page.items), split = twoCol ? columnSplit(page) : Infinity;
    for (const l of lines) {
      if (!terms.size && headerLines.length < 40) headerLines.push(textOf(l.items));
      segment(textOf(l.items.filter(it => it.x < split)), 0);
      if (twoCol) segment(textOf(l.items.filter(it => it.x >= split)), 1);
    }
  }
  const order = {fall: 0, spring: 1, summer: 2};
  return {
    terms: [...terms.values()].filter(t => t.rows.length).sort((a, b) => a.y.localeCompare(b.y) || order[a.t] - order[b.t]),
    headerGpas, twoCol, program: programName(headerLines)
  };
}

/* Readable course names from ALL-CAPS transcripts */
export function titleCase(s) {
  if (s !== s.toUpperCase()) return s;
  const tr = /[ÇĞİÖŞÜ]/.test(s) ? 'tr' : 'en';
  const small = new Set(['and', 'of', 'to', 'in', 'for', 'the', 'on', 've', 'ile', 'a', 'an']);
  return s.toLocaleLowerCase(tr).split(' ').map((w, i) => /^(i|ii|iii|iv|v|vi|ı|ıı|ııı)$/.test(w) ? w.replace(/ı/g, 'i').toUpperCase()
    : i && small.has(w) ? w : w.charAt(0).toLocaleUpperCase(tr) + w.slice(1)).join(' ');
}

/* The program's name from the header, e.g. "Program : Makina Mühendisliği" or "Department/Program : Business Administration" */
const LABEL = /(?:^|\s)(department\s*\/\s*program|programme|program|bölüm|department|major)\s*:\s*(.*?)(?=\s+\S+(?:\s+\S+){0,4}\s*:|$)/giu;
export function programName(lines) {
  const found = [];
  for (const line of lines) {
    LABEL.lastIndex = 0; let m;
    while ((m = LABEL.exec(line))) {
      const v = m[2].replace(/\s+\)/g, ')').replace(/\s+/g, ' ').trim();
      if (v && !/^\d/.test(v)) found.push({rank: /program/i.test(m[1]) ? 0 : 1, v});
    }
  }
  found.sort((a, b) => a.rank - b.rank);
  return found[0]?.v || '';
}

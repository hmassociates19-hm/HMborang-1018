/**
 * pdfBase.ts — shared PDF primitives for all Syariah court forms
 *
 * Page: A4 (210 × 297 mm)
 * Font: Helvetica (Arial) 12pt
 * Margins: Microsoft Word Normal = 25.4mm (1 inch) all sides
 * Line heights: LH=6.5 (normal), LP=7.0 (paragraph)
 */
import { jsPDF } from "jspdf";

export const PW = 210;     // page width mm
export const PH = 297;     // page height mm
export const ML = 25.4;    // margin left  (Word Normal = 1 inch)
export const MR = 25.4;    // margin right (Word Normal = 1 inch)
export const MT = 25.4;    // margin top   (Word Normal = 1 inch)
export const MB = 25.4;    // margin bottom
export const CW = PW - ML - MR;   // content width = 159.2mm
export const RX = PW - MR;        // right edge x

export const FS = 12;    // font size pt
export const LH = 6.5;   // base line height mm
export const LP = 7.0;   // paragraph line height mm

// ── Font helpers ─────────────────────────────────────────
export function setF(doc: jsPDF, bold = false, italic = false) {
  const style = bold && italic ? "bolditalic"
    : bold ? "bold"
    : italic ? "italic"
    : "normal";
  doc.setFont("helvetica", style);
  doc.setFontSize(FS);
}

export function tw(doc: jsPDF, text: string): number {
  return doc.getTextWidth(text);
}

// ── Text placement ───────────────────────────────────────
export function printC(doc: jsPDF, text: string, y: number, bold = false, italic = false) {
  setF(doc, bold, italic);
  doc.text(text, PW / 2, y, { align: "center" });
}

export function printL(doc: jsPDF, text: string, x: number, y: number, bold = false, italic = false) {
  setF(doc, bold, italic);
  doc.text(text, x, y);
}

export function printR(doc: jsPDF, text: string, y: number, bold = false, italic = false) {
  setF(doc, bold, italic);
  doc.text(text, RX, y, { align: "right" });
}

// ── Underline ────────────────────────────────────────────
export function ul(doc: jsPDF, text: string, x: number, y: number, align: "left" | "center" | "right" = "left") {
  const w = tw(doc, text);
  let sx = x;
  if (align === "center") sx = x - w / 2;
  if (align === "right") sx = x - w;
  doc.setLineWidth(0.3);
  doc.line(sx, y + 0.9, sx + w, y + 0.9);
}

// ── Justified line (word spacing) ────────────────────────
export function justifyLine(doc: jsPDF, line: string, x: number, y: number, endX: number) {
  const words = line.split(" ").filter(w => w.length > 0);
  if (words.length <= 1) { doc.text(line, x, y); return; }
  const totalW = endX - x;
  let textW = 0;
  for (const w of words) textW += tw(doc, w);
  const gap = (totalW - textW) / (words.length - 1);
  let cx = x;
  for (const w of words) {
    doc.text(w, cx, y);
    cx += tw(doc, w) + gap;
  }
}

// ── Justified paragraph (normal text, single style) ──────
// Returns new Y
export function paraJ(
  doc: jsPDF,
  text: string,
  y: number,
  x = ML,
  maxW = CW,
  bold = false,
  italic = false
): number {
  setF(doc, bold, italic);
  const lines: string[] = doc.splitTextToSize(text, maxW);
  for (let i = 0; i < lines.length; i++) {
    const last = i === lines.length - 1;
    if (last) {
      doc.text(lines[i], x, y);
    } else {
      justifyLine(doc, lines[i], x, y, x + maxW);
    }
    y += LP;
  }
  return y;
}

// ── Paragraph with leading bold/styled segment ───────────
// leadSegs: rendered at indentX, then rest is justified from remaining space.
// All continuation lines use full CW from ML.
export type LSeg = { t: string; b?: boolean; i?: boolean; ul?: boolean };

export function paraLead(
  doc: jsPDF,
  leadSegs: LSeg[],
  rest: string,
  y: number,
  indentX = ML
): number {
  // Measure lead width
  let leadW = 0;
  for (const s of leadSegs) {
    setF(doc, s.b, s.i);
    leadW += tw(doc, s.t);
  }

  const firstLineEndX = RX;
  const firstLineW = firstLineEndX - indentX - leadW;

  // Words for first line
  setF(doc, false, false);
  const words = rest.split(" ").filter(w => w.length > 0);
  const firstWords: string[] = [];
  let firstW = 0;
  let wi = 0;
  for (; wi < words.length; wi++) {
    const sp = firstWords.length > 0 ? tw(doc, " ") : 0;
    const ww = tw(doc, words[wi]);
    if (firstW + sp + ww > firstLineW + 0.5 && firstWords.length > 0) break;
    firstWords.push(words[wi]);
    firstW += sp + ww;
  }
  const remainWords = words.slice(wi);

  // Print lead segs
  let lx = indentX;
  for (const s of leadSegs) {
    setF(doc, s.b, s.i);
    doc.text(s.t, lx, y);
    if (s.ul) ul(doc, s.t, lx, y);
    lx += tw(doc, s.t);
  }

  // First line: justify if more lines follow, else leave as-is
  setF(doc, false, false);
  const hasMore = remainWords.length > 0;
  if (firstWords.length > 0) {
    if (hasMore) {
      justifyLine(doc, firstWords.join(" "), lx, y, RX);
    } else {
      doc.text(firstWords.join(" "), lx, y);
    }
  }
  y += LP;

  // Remaining lines — full width from ML
  if (remainWords.length > 0) {
    const remLines: string[] = doc.splitTextToSize(remainWords.join(" "), CW);
    for (let i = 0; i < remLines.length; i++) {
      const last = i === remLines.length - 1;
      if (last) {
        doc.text(remLines[i], ML, y);
      } else {
        justifyLine(doc, remLines[i], ML, y, RX);
      }
      y += LP;
    }
  }

  return y;
}

// ── Mixed-style segments (render in sequence) ────────────
export type MixSeg = { t: string; b?: boolean; i?: boolean; ul?: boolean };

export function printSegs(
  doc: jsPDF,
  segs: MixSeg[],
  x: number,
  y: number
): number {
  for (const s of segs) {
    setF(doc, s.b, s.i);
    doc.text(s.t, x, y);
    if (s.ul) ul(doc, s.t, x, y);
    x += tw(doc, s.t);
  }
  return x;
}

// ── Justified paragraph with mixed-style segments ────────
// Renders each line with correct word spacing; styled segments tracked per word.
// segments: array mapping each word to a style. Uses flat word list.
export function paraJMixed(
  doc: jsPDF,
  segs: MixSeg[],
  y: number,
  x = ML,
  maxW = CW
): number {
  // Build flat word list with styles
  type StyledWord = { word: string; b: boolean; i: boolean };
  const allWords: StyledWord[] = [];

  for (const seg of segs) {
    const ws = seg.t.split(" ").filter(w => w.length > 0);
    for (const w of ws) {
      allWords.push({ word: w, b: !!seg.b, i: !!seg.i });
    }
    // If segment ends with space and next segment exists, the space is implicit
  }

  if (allWords.length === 0) return y;

  // Group into lines based on maxW
  setF(doc, false, false);
  const lines: StyledWord[][] = [];
  let lineWords: StyledWord[] = [];
  let lineW = 0;

  for (const sw of allWords) {
    setF(doc, sw.b, sw.i);
    const ww = tw(doc, sw.word);
    const spW = lineWords.length > 0 ? tw(doc, " ") : 0;
    if (lineW + spW + ww > maxW + 0.5 && lineWords.length > 0) {
      lines.push(lineWords);
      lineWords = [sw];
      lineW = ww;
    } else {
      lineWords.push(sw);
      lineW += spW + ww;
    }
  }
  if (lineWords.length > 0) lines.push(lineWords);

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const last = li === lines.length - 1;

    if (last || line.length <= 1) {
      // Left-align last line
      let cx = x;
      for (let wi2 = 0; wi2 < line.length; wi2++) {
        const sw = line[wi2];
        setF(doc, sw.b, sw.i);
        doc.text(sw.word, cx, y);
        cx += tw(doc, sw.word);
        if (wi2 < line.length - 1) {
          setF(doc, false, false);
          cx += tw(doc, " ");
        }
      }
    } else {
      // Justified: calculate total text width, distribute gap evenly
      let textW = 0;
      for (const sw of line) {
        setF(doc, sw.b, sw.i);
        textW += tw(doc, sw.word);
      }
      const totalW = maxW;
      const gap = line.length > 1 ? (totalW - textW) / (line.length - 1) : 0;
      let cx = x;
      for (let wi2 = 0; wi2 < line.length; wi2++) {
        const sw = line[wi2];
        setF(doc, sw.b, sw.i);
        doc.text(sw.word, cx, y);
        cx += tw(doc, sw.word) + (wi2 < line.length - 1 ? gap : 0);
      }
    }
    y += LP;
  }

  return y;
}

// ── Centered signature block ──────────────────────────────
export function printSig(doc: jsPDF, label: string, y: number, italic = true): number {
  const dots = "....................................................";
  printC(doc, dots, y);
  y += LH * 0.9;
  setF(doc, false, italic);
  doc.text(label, PW / 2, y, { align: "center" });
  return y + LH * 0.6;
}

// ── Court header block ────────────────────────────────────
// Returns Y after header
export function printCourtHeader(
  doc: jsPDF,
  formName: string,
  subseksyen: string,
  kesNo: string,
  y: number,
  malItalic = true   // MS27 has no italic MAL
): number {
  // Form name — bold center
  printC(doc, formName, y, true);
  y += LH * 1.8;

  // ENAKMEN TATACARA [MAL italic?] MAHKAMAH SYARIAH
  if (malItalic) {
    const a = "ENAKMEN TATACARA ";
    const b = "MAL";
    const c = " MAHKAMAH SYARIAH";
    setF(doc, false, false);
    const totalW = tw(doc, a) + tw(doc, b) + tw(doc, c);
    let lx = PW / 2 - totalW / 2;
    doc.text(a, lx, y); lx += tw(doc, a);
    setF(doc, false, true); doc.text(b, lx, y); lx += tw(doc, b);
    setF(doc, false, false); doc.text(c, lx, y);
  } else {
    printC(doc, "ENAKMEN TATACARA MAL MAHKAMAH SYARIAH", y);
  }
  y += LH;

  printC(doc, "(KEDAH DARUL AMAN) 2014", y); y += LH;
  printC(doc, subseksyen, y); y += LH * 1.6;

  printC(doc, "DI DALAM MAHKAMAH RENDAH SYARIAH", y); y += LH;
  printC(doc, "DI DAERAH BALING", y); y += LH;
  printC(doc, "DI NEGERI KEDAH DARUL AMAN", y); y += LH * 2;

  const kesTeks = kesNo
    ? `KES MAL NO: ${kesNo}`
    : "KES MAL NO: ………………………………………";
  printC(doc, kesTeks, y); y += LH * 2;

  return y;
}

// ── Party block: ANTARA / DAN ────────────────────────────
export function printParties(
  doc: jsPDF,
  namaPemohon: string,
  kpPemohon: string,
  namaResponden: string,
  kpResponden: string,
  y: number
): number {
  setF(doc, false, false);
  printC(doc, "ANTARA", y); y += LH * 1.6;

  printL(doc, namaPemohon, ML, y);
  printR(doc, "PLAINTIF", y); y += LH;
  printL(doc, `(NO. K/P: ${kpPemohon})`, ML, y);
  printR(doc, "PEMOHON", y); y += LH * 1.6;

  printC(doc, "DAN", y); y += LH * 1.6;

  printL(doc, namaResponden, ML, y);
  printR(doc, "DEFENDAN", y); y += LH;
  printL(doc, `(NO. K/P: ${kpResponden})`, ML, y);
  printR(doc, "RESPONDEN", y); y += LH * 2;

  return y;
}

// ── Pemohon-only block (Ad Litem — no ANTARA/DAN) ────────
export function printPemohonOnly(
  doc: jsPDF,
  nama: string,
  kp: string,
  y: number
): number {
  setF(doc, false, false);
  printL(doc, nama, ML, y);
  printR(doc, "PEMOHON", y); y += LH;
  printL(doc, `(NO. K/P: ${kp})`, ML, y);
  y += LH * 2;
  return y;
}

// ── Centered paragraph block ─────────────────────────────
// Renders a mixed-style paragraph CENTERED on the page within content margins.
// - Uses CW (full content width) for line wrapping
// - All non-last lines: JUSTIFIED (ML → RX)
// - Last line: CENTERED on page
// Returns new Y.
export function printCenteredBlock(
  doc: jsPDF,
  segs: MixSeg[],
  y: number,
  _unused = 140   // kept for API compat, ignored — always uses CW
): number {
  type SW = { word: string; b: boolean; i: boolean };
  const allWords: SW[] = [];
  for (const seg of segs) {
    const ws = seg.t.split(" ").filter(w => w.length > 0);
    for (const w of ws) allWords.push({ word: w, b: !!seg.b, i: !!seg.i });
  }
  if (allWords.length === 0) return y;

  // Line-wrap to CW (full content width, same as all other paragraphs)
  const lines: SW[][] = [];
  let lineWords: SW[] = [];
  let lineW = 0;
  for (const sw of allWords) {
    setF(doc, sw.b, sw.i);
    const ww = tw(doc, sw.word);
    const spW = lineWords.length > 0 ? tw(doc, " ") : 0;
    if (lineW + spW + ww > CW + 0.5 && lineWords.length > 0) {
      lines.push(lineWords); lineWords = [sw]; lineW = ww;
    } else {
      lineWords.push(sw); lineW += spW + ww;
    }
  }
  if (lineWords.length > 0) lines.push(lineWords);

  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    const last = li === lines.length - 1;

    if (last || line.length <= 1) {
      // Last line: CENTER on page
      let totalW = 0;
      for (let wi = 0; wi < line.length; wi++) {
        setF(doc, line[wi].b, line[wi].i);
        totalW += tw(doc, line[wi].word);
        if (wi < line.length - 1) { setF(doc, false, false); totalW += tw(doc, " "); }
      }
      let cx = PW / 2 - totalW / 2;
      for (let wi = 0; wi < line.length; wi++) {
        const sw = line[wi];
        setF(doc, sw.b, sw.i);
        doc.text(sw.word, cx, y);
        cx += tw(doc, sw.word);
        if (wi < line.length - 1) { setF(doc, false, false); cx += tw(doc, " "); }
      }
    } else {
      // Non-last lines: JUSTIFY from ML to RX (same as all paragraphs)
      let textW = 0;
      for (const sw of line) { setF(doc, sw.b, sw.i); textW += tw(doc, sw.word); }
      const gap = line.length > 1 ? (CW - textW) / (line.length - 1) : 0;
      let cx = ML;
      for (let wi = 0; wi < line.length; wi++) {
        const sw = line[wi];
        setF(doc, sw.b, sw.i);
        doc.text(sw.word, cx, y);
        cx += tw(doc, sw.word) + (wi < line.length - 1 ? gap : 0);
      }
    }
    y += LP;
  }
  return y;
}

// ── New page ──────────────────────────────────────────────
export function newPage(doc: jsPDF): number {
  doc.addPage();
  return MT;
}

// ── Segment parser (for mixed bold/italic in plain text) ──
export type SegDef = { find: string; b?: boolean; i?: boolean };
export type RendSeg = { t: string; b: boolean; i: boolean };

export function parseSegs(line: string, marks: SegDef[]): RendSeg[] {
  const result: RendSeg[] = [];
  let rem = line;
  while (rem.length > 0) {
    let bestPos = rem.length;
    let bestMark: SegDef | null = null;
    for (const m of marks) {
      const pos = rem.indexOf(m.find);
      if (pos >= 0 && pos < bestPos) { bestPos = pos; bestMark = m; }
    }
    if (!bestMark) {
      result.push({ t: rem, b: false, i: false }); break;
    }
    if (bestPos > 0) result.push({ t: rem.slice(0, bestPos), b: false, i: false });
    result.push({ t: bestMark.find, b: !!bestMark.b, i: !!bestMark.i });
    rem = rem.slice(bestPos + bestMark.find.length);
  }
  return result;
}

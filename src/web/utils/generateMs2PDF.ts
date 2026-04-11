import { jsPDF } from "jspdf";

export interface Ms2Data {
  id?: number;
  kes_no?: string;
  nama_pemohon: string;
  kp_pemohon: string;
  nama_responden: string;
  kp_responden: string;
  alamat_responden: string;
  nama_pemohon_filing: string;
  alamat_pemohon_filing: string;
}

// ── Page setup ────────────────────────────────────────────
// Original PDF: US Letter (612×792pt) but content-wise similar to A4
// We'll use A4 to match standard court printing
const PW = 210;   // page width mm
const PH = 297;   // page height mm
const ML = 25;    // margin left
const MR = 20;    // margin right
const MT = 20;    // margin top
// const MB = 20; // margin bottom
const CW = PW - ML - MR; // content width = 165mm

// Font sizes
const FS = 11.5;  // base font size
const LH = 6.2;  // line height mm (tight like original)
const LH_PARA = 6.5; // paragraph line height

// ── Helper: measure text width at current font ─────────────
function tw(doc: jsPDF, text: string): number {
  return doc.getTextWidth(text);
}

// ── Draw underline under text at position ─────────────────
function underline(doc: jsPDF, text: string, x: number, y: number, align: "left" | "center" | "right" = "left") {
  const w = tw(doc, text);
  let startX = x;
  if (align === "center") startX = x - w / 2;
  if (align === "right") startX = x - w;
  doc.setLineWidth(0.35);
  doc.line(startX, y + 0.8, startX + w, y + 0.8);
}

// ── Print mixed-style line (segments array) ───────────────
// Each segment: { text, bold?, italic?, underline? }
type Seg = { text: string; bold?: boolean; italic?: boolean; underline?: boolean };

function printSegments(doc: jsPDF, segs: Seg[], startX: number, y: number): number {
  let x = startX;
  for (const s of segs) {
    const style = s.bold && s.italic ? "bolditalic" : s.bold ? "bold" : s.italic ? "italic" : "normal";
    doc.setFont("helvetica", style);
    doc.setFontSize(FS);
    doc.text(s.text, x, y);
    if (s.underline) underline(doc, s.text, x, y, "left");
    x += tw(doc, s.text);
  }
  return x;
}

// ── Print a justified paragraph with optional first-line segments ──
// For paragraphs that start with bold/underline phrase then continue normal
function printJustifiedPara(
  doc: jsPDF,
  leadSegs: Seg[],     // bold/underline opening (e.g. "ANDA DENGAN INI DISAMAN")
  rest: string,        // normal continuation text
  y: number,
  maxW: number = CW
): number {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(FS);

  // Measure lead width
  let leadW = 0;
  for (const s of leadSegs) {
    const style = s.bold && s.italic ? "bolditalic" : s.bold ? "bold" : s.italic ? "italic" : "normal";
    doc.setFont("helvetica", style);
    leadW += tw(doc, s.text);
  }

  // Split rest into words for manual justification
  doc.setFont("helvetica", "normal");
  const allText = rest;
  const firstLineMaxW = maxW - leadW;

  // Split full text to lines using jsPDF
  const allLines = doc.splitTextToSize(allText, maxW);
  // Recalculate first line considering lead width
  const firstLineWords: string[] = [];
  let firstLineW = 0;
  const words = allText.split(" ").filter(w => w.length > 0);
  let wordIdx = 0;

  // Fill first line
  for (; wordIdx < words.length; wordIdx++) {
    const word = words[wordIdx];
    const spaceW = firstLineWords.length > 0 ? tw(doc, " ") : 0;
    const wordW = tw(doc, word);
    if (firstLineW + spaceW + wordW > firstLineMaxW - 0.5 && firstLineWords.length > 0) break;
    firstLineWords.push(word);
    firstLineW += spaceW + wordW;
  }

  // Print lead segs
  let cx = ML;
  for (const s of leadSegs) {
    const style = s.bold && s.italic ? "bolditalic" : s.bold ? "bold" : s.italic ? "italic" : "normal";
    doc.setFont("helvetica", style);
    doc.text(s.text, cx, y);
    if (s.underline) underline(doc, s.text, cx, y, "left");
    cx += tw(doc, s.text);
  }

  // Print first line (justified if more lines follow)
  doc.setFont("helvetica", "normal");
  const remainingWords = words.slice(wordIdx);
  const hasMoreLines = remainingWords.length > 0;
  if (firstLineWords.length > 0) {
    if (hasMoreLines) {
      // Justify first line across remaining space
      printJustifiedWords(doc, firstLineWords, cx, y, PW - MR);
    } else {
      doc.text(firstLineWords.join(" "), cx, y);
    }
  }
  y += LH_PARA;

  // Remaining lines — collect all remaining words into lines
  if (remainingWords.length > 0) {
    const remainLines = doc.splitTextToSize(remainingWords.join(" "), maxW);
    for (let i = 0; i < remainLines.length; i++) {
      const isLast = i === remainLines.length - 1;
      if (!isLast) {
        const lineWords = remainLines[i].split(" ").filter((w: string) => w.length > 0);
        printJustifiedWords(doc, lineWords, ML, y, PW - MR);
      } else {
        doc.text(remainLines[i], ML, y);
      }
      y += LH_PARA;
    }
  }

  return y;
}

// Print words justified between startX and endX
function printJustifiedWords(doc: jsPDF, words: string[], startX: number, y: number, endX: number) {
  if (words.length === 1) {
    doc.text(words[0], startX, y);
    return;
  }
  const totalW = endX - startX;
  let textW = 0;
  for (const w of words) textW += tw(doc, w);
  const gap = (totalW - textW) / (words.length - 1);
  let x = startX;
  for (let i = 0; i < words.length; i++) {
    doc.text(words[i], x, y);
    x += tw(doc, words[i]) + gap;
  }
}

// Print normal justified paragraph
function printPara(doc: jsPDF, text: string, y: number, maxW: number = CW, font: string = "normal"): number {
  doc.setFont("helvetica", font);
  doc.setFontSize(FS);
  const lines = doc.splitTextToSize(text, maxW);
  for (let i = 0; i < lines.length; i++) {
    const isLast = i === lines.length - 1;
    if (!isLast) {
      const words = lines[i].split(" ").filter((w: string) => w.length > 0);
      printJustifiedWords(doc, words, ML, y, PW - MR);
    } else {
      doc.text(lines[i], ML, y);
    }
    y += LH_PARA;
  }
  return y;
}

// ── MAIN GENERATOR ────────────────────────────────────────
export function generateMs2PDF(data: Ms2Data): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(FS);

  let y = MT;
  const cx = PW / 2; // center x

  // ── BORANG MS 2 ── bold, center
  doc.setFont("helvetica", "bold");
  doc.setFontSize(FS);
  doc.text("BORANG MS 2", cx, y, { align: "center" });
  y += LH * 1.8;

  // ── ENAKMEN TATACARA MAL MAHKAMAH SYARIAH ──
  // "ENAKMEN TATACARA " normal + "MAL" italic + " MAHKAMAH SYARIAH" normal
  doc.setFont("helvetica", "normal");
  const line1a = "ENAKMEN TATACARA ";
  const line1b = "MAL";
  const line1c = " MAHKAMAH SYARIAH";
  const line1W = tw(doc, line1a) + tw(doc, line1b) + tw(doc, line1c);
  let lx = cx - line1W / 2;
  doc.text(line1a, lx, y);
  lx += tw(doc, line1a);
  doc.setFont("helvetica", "italic");
  doc.text(line1b, lx, y);
  lx += tw(doc, line1b);
  doc.setFont("helvetica", "normal");
  doc.text(line1c, lx, y);
  y += LH;

  doc.text("(KEDAH DARUL AMAN) 2014", cx, y, { align: "center" });
  y += LH;
  doc.text("(Subseksyen 8(a))", cx, y, { align: "center" });
  y += LH * 2;

  // ── SAMAN ── bold, center
  doc.setFont("helvetica", "bold");
  doc.text("SAMAN", cx, y, { align: "center" });
  y += LH * 1.8;

  // ── Court header ──
  doc.setFont("helvetica", "normal");
  doc.text("DI DALAM MAHKAMAH RENDAH SYARIAH", cx, y, { align: "center" });
  y += LH;
  doc.text("DI DAERAH BALING", cx, y, { align: "center" });
  y += LH;
  doc.text("DI NEGERI KEDAH DARUL AMAN", cx, y, { align: "center" });
  y += LH * 1.8;

  // ── Kes Mal No ── center, dots
  const kesTeks = data.kes_no
    ? `Kes Mal No.: ${data.kes_no}`
    : "Kes Mal No.: ................................................................";
  doc.text(kesTeks, cx, y, { align: "center" });
  y += LH * 1.8;

  // ── ANTARA ── center
  doc.text("ANTARA", cx, y, { align: "center" });
  y += LH * 1.4;

  // ── Plaintif row ── nama left, PLAINTIF right (NO underline)
  doc.setFont("helvetica", "normal");
  doc.text(data.nama_pemohon, ML, y);
  doc.text("PLAINTIF", PW - MR, y, { align: "right" });
  y += LH;

  doc.text(`(NO. K/P: ${data.kp_pemohon})`, ML, y);
  doc.text("PEMOHON", PW - MR, y, { align: "right" });
  y += LH * 1.4;

  // ── DAN ── center
  doc.text("DAN", cx, y, { align: "center" });
  y += LH * 1.4;

  // ── Defendan row ──
  doc.text(data.nama_responden, ML, y);
  doc.text("DEFENDAN", PW - MR, y, { align: "right" });
  y += LH;

  doc.text(`(NO. K/P: ${data.kp_responden})`, ML, y);
  doc.text("RESPONDEN", PW - MR, y, { align: "right" });
  y += LH * 2;

  // ── Kepada. paragraph ──
  // "Kepada. " normal + bold nama_responden + bold " : " + bold kp_responden + normal "(Responden..." italic + normal rest
  // Exact from original: "Kepada. {{NAMA RESPONDEN}} : {{NO_IC}})(Responden yang dinamakan di atas) yang beralamat di {{ALAMAT RESPONDEN}}"
  {
    // Build segments for first part (before address wraps)
    const kepStr = "Kepada. ";
    const namaStr = `${data.nama_responden}`;
    const kolStr = ` : ${data.kp_responden})`;
    const respStr = "(Responden yang dinamakan di atas)";
    const yangStr = ` yang beralamat di ${data.alamat_responden}`;

    // Calculate first line
    doc.setFont("helvetica", "normal");
    const kepW = tw(doc, kepStr);
    doc.setFont("helvetica", "bold");
    const namaW = tw(doc, namaStr);
    const kolW = tw(doc, kolStr);
    doc.setFont("helvetica", "italic");
    const respW = tw(doc, respStr);
    doc.setFont("helvetica", "normal");

    // Print "Kepada. "
    doc.setFont("helvetica", "normal");
    doc.text(kepStr, ML, y);
    let kx = ML + kepW;

    // Print bold nama
    doc.setFont("helvetica", "bold");
    doc.text(namaStr, kx, y);
    kx += namaW;

    // Print bold " : kp)"
    doc.text(kolStr, kx, y);
    kx += kolW;

    // Print italic "(Responden yang dinamakan di atas)"
    doc.setFont("helvetica", "italic");
    doc.text(respStr, kx, y);
    kx += respW;
    y += LH_PARA;

    // "yang beralamat di ALAMAT" — continue justified
    doc.setFont("helvetica", "normal");
    const yangLines = doc.splitTextToSize(`yang beralamat di ${data.alamat_responden}`, CW);
    for (let i = 0; i < yangLines.length; i++) {
      const isLast = i === yangLines.length - 1;
      if (!isLast) {
        printJustifiedWords(doc, yangLines[i].split(" ").filter((w: string) => w), ML, y, PW - MR);
      } else {
        doc.text(yangLines[i], ML, y);
      }
      y += LH_PARA;
    }
    y += LH * 0.4;
  }

  // ── ANDA DENGAN INI DISAMAN ── bold+underline then normal justified
  y = printJustifiedPara(
    doc,
    [{ text: "ANDA DENGAN INI DISAMAN", bold: true, underline: true }],
    ` supaya hadir sama ada sendiri atau diwakili oleh Peguam Syarie anda di hadapan Mahkamah Rendah Syariah di Baling pada hari_____________ pada__________haribulan _________, 20     pukul _________ pagi/petang untuk menjawab suatu tuntutan terhadap anda oleh Plaintif yang dinamakan di atas yang butir-butirnya ada dinyatakan dalam pernyataan tuntutan yang diendorskan di sini.`,
    y
  );
  y += LH * 0.6;

  // ── AMBIL PERHATIAN ── bold+underline then justified
  y = printJustifiedPara(
    doc,
    [{ text: "AMBIL PERHATIAN", bold: true, underline: true }],
    ` bahawa jika ingkar hadir di Mahkamah pada hari dan masa yang ditetapkan, Mahkamah boleh terus mendengar dan memutuskan kes tanpa kehadiran anda.`,
    y
  );
  y += LH * 0.6;

  // ── DAN AMBIL PERHATIAN ── bold+underline then justified
  y = printJustifiedPara(
    doc,
    [{ text: "DAN AMBIL PERHATIAN", bold: true, underline: true }],
    ` bahawa jika anda ingin membela diri terhadap tuntutan itu, anda hendaklah menfailkan di Mahkamah ini dan menyampaikan kepada plaintif suatu pembelaan dalam borang yang ditetapkan sebelum tarikh yang tersebut di atas atau hadir di Mahkamah pada tarikh itu.`,
    y
  );
  y += LH * 1.0;

  // ── Bertarikh ──
  doc.setFont("helvetica", "normal");
  doc.text("Bertarikh pada………. Haribulan……….20.........", ML, y);
  y += LH * 1.8;

  // ── (Meterai) ── indented
  doc.text("         (Meterai)", ML, y);
  y += LH * 2.2;

  // ── Signature line right ──
  const sigLine = "----------------------------";
  doc.text(sigLine, PW - MR, y, { align: "right" });
  y += LH;
  doc.text("Hakim/Pendaftar", PW - MR, y, { align: "right" });
  y += LH * 2.5;

  // ── Footer — italic bold "Saman" + rest italic justified ──
  // Original: "Saman ini difailkan oleh Pemohon {{NAMA}} yang beralamat di {{ALAMAT}}"
  // "Saman" = bold italic, rest = italic, whole thing justified
  {
    const footerText = `Saman ini difailkan oleh Pemohon ${data.nama_pemohon_filing} yang beralamat di ${data.alamat_pemohon_filing}`;

    // Split into lines
    doc.setFont("helvetica", "italic");
    const footerLines = doc.splitTextToSize(footerText, CW);

    for (let i = 0; i < footerLines.length; i++) {
      const line: string = footerLines[i];
      const isLast = i === footerLines.length - 1;

      if (i === 0) {
        // First line: "Saman" is bold-italic, rest is italic
        const samanStr = "Saman";
        const afterSaman = line.slice(samanStr.length);

        doc.setFont("helvetica", "bolditalic");
        doc.text(samanStr, ML, y);
        const samanW = tw(doc, samanStr);

        doc.setFont("helvetica", "italic");

        if (!isLast) {
          // Justify rest of first line
          const restWords = afterSaman.trim().split(" ").filter((w: string) => w);
          const fullLineWords = [samanStr, ...restWords];
          // Rebuild: measure saman placed, justify remaining words in remaining space
          const remainX = ML + samanW;
          const remainW = (PW - MR) - remainX;
          if (restWords.length > 1) {
            let textW2 = 0;
            for (const w of restWords) textW2 += tw(doc, w);
            const gap2 = (remainW - textW2 - tw(doc, " ") * (restWords.length > 0 ? 1 : 0)) / Math.max(restWords.length - 1, 1);
            // simpler: split afterSaman justified across remainW
            printJustifiedWords(doc, [" " + restWords[0], ...restWords.slice(1)], ML + samanW, y, PW - MR);
          } else {
            doc.text(afterSaman, remainX, y);
          }
        } else {
          doc.text(afterSaman, ML + samanW, y);
        }
      } else {
        doc.setFont("helvetica", "italic");
        if (!isLast) {
          const words = line.split(" ").filter((w: string) => w);
          printJustifiedWords(doc, words, ML, y, PW - MR);
        } else {
          doc.text(line, ML, y);
        }
      }
      y += LH_PARA;
    }
  }

  const filename = `BorangMS2_Saman_${data.nama_pemohon.replace(/\s+/g, "_")}_${Date.now()}.pdf`;
  doc.save(filename);
}

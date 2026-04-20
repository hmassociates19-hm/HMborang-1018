/**
 * generateAdlitemPDF.ts
 * BORANG MS 3 + MS 26 + MS 27 — Permohonan Ad Litem
 * Mahkamah Rendah Syariah Daerah Baling, Kedah
 */
import { jsPDF } from "jspdf";
import {
  PW, PH, ML, MR, MT, MB, CW, RX,
  FS, LH, LP,
  setF, tw, printC, printL, printR, ul,
  justifyLine, paraJ, paraLead, paraJMixed,
  printSig, printPemohonOnly, newPage,
  printCenteredBlock, parseSegs,
} from "./pdfBase";

export interface AnakItem { nama: string; no_sijil: string; }

export interface AdlitemData {
  id?: number;
  kes_no?: string;
  nama_pemohon: string;
  kp_pemohon: string;
  alamat_pemohon: string;
  bilangan_anak: string;
  senarai_anak: AnakItem[] | string;
  tarikh_nikah?: string;
  tarikh_cerai?: string;
  tempat_cerai?: string;
}

function getAnak(data: AdlitemData): AnakItem[] {
  if (typeof data.senarai_anak === "string") {
    try { return JSON.parse(data.senarai_anak); } catch { return []; }
  }
  return data.senarai_anak || [];
}

// ── PAGE 1: BORANG MS 3 (Ad Litem) ──────────────────────
function genMS3(doc: jsPDF, data: AdlitemData) {
  let y = MT;
  const anak = getAnak(data);

  // Header
  printC(doc, "BORANG MS 3", y, true); y += LH * 1.8;
  {
    const a = "ENAKMEN TATACARA "; const b = "MAL"; const c = " MAHKAMAH SYARIAH";
    setF(doc, false, false);
    const totalW = tw(doc, a) + tw(doc, b) + tw(doc, c);
    let lx = PW / 2 - totalW / 2;
    doc.text(a, lx, y); lx += tw(doc, a);
    setF(doc, false, true); doc.text(b, lx, y); lx += tw(doc, b);
    setF(doc, false, false); doc.text(c, lx, y);
  }
  y += LH;
  printC(doc, "(KEDAH DARUL AMAN) 2014", y); y += LH;
  printC(doc, "(Subseksyen 13(1))", y); y += LH * 1.6;
  setF(doc, false, false);
  printC(doc, "DI DALAM MAHKAMAH RENDAH SYARIAH", y); y += LH;
  printC(doc, "DI DAERAH BALING", y); y += LH;
  printC(doc, "DI NEGERI KEDAH DARUL AMAN", y); y += LH * 2;

  // Kes Mal No
  const kes3 = data.kes_no
    ? `Kes Mal No: ${data.kes_no}`
    : "Kes Mal No: ………………………………………………………";
  printC(doc, kes3, y); y += LH * 2;

  // Pemohon only
  y = printPemohonOnly(doc, data.nama_pemohon, data.kp_pemohon, y);

  // PERMOHONAN (AD LITEM) — bold center
  printC(doc, "PERMOHONAN", y, true); y += LH;
  printC(doc, "(AD LITEM)", y, true); y += LH * 1.8;

  // Kepada: Yang Arif Hakim
  {
    const labelStr = "Kepada:";
    const valStr = "  Yang Arif Hakim";
    const val2Str = "Mahkamah Rendah Syariah Baling";
    setF(doc, true, false);
    doc.text(labelStr, ML, y);
    setF(doc, false, false);
    doc.text(valStr, ML + tw(doc, labelStr), y);
    y += LH;
    // Second line — align value under "Yang Arif Hakim"
    const val2X = ML + tw(doc, labelStr) + tw(doc, "  ");
    doc.text(val2Str, val2X, y);
    y += LH * 1.6;
  }

  // "Ambil perhatian" bold + rest justified
  y = paraLead(
    doc,
    [{ t: "Ambil perhatian", b: true }],
    ` bahawa ${data.nama_pemohon} (NO. K/P: ${data.kp_pemohon}) Pemohon yang dinamakan di atas akan memohon kepada Mahkamah Rendah Syariah Baling pada hari ………… pada…………. haribulan ……… Tahun 2026, pukul ……….. pagi/petang untuk mendapatkan suatu perintah bahawa:-`,
    y
  );
  y += LH * 0.6;

  // Item i
  const itemIndX = ML + 10;
  const itemW = CW - 10;

  setF(doc, false, false);
  doc.text("i.", ML + 2, y);
  {
    const segs: { t: string; b?: boolean; i?: boolean }[] = [
      { t: "Mahkamah melantik Pemohon sebagai penjaga Ad Litem bagi " },
      { t: `${data.bilangan_anak} orang`, b: true },
      { t: " anak yang bernama seperti berikut:" },
    ];
    y = paraJMixed(doc, segs, y, itemIndX, itemW);
  }
  y += LH * 0.4;

  // Senarai anak — indented
  const anakIndX = ML + 18;
  for (let ai = 0; ai < anak.length; ai++) {
    setF(doc, false, false);
    const a = anak[ai];
    // Number + name left, sijil right-aligned within content
    doc.text(`${ai + 1}.  ${a.nama}`, anakIndX, y);
    if (a.no_sijil) {
      printR(doc, a.no_sijil, y);
    }
    y += LH;
  }
  y += LH * 0.8;

  // Item ii
  setF(doc, false, false);
  doc.text("ii.", ML + 2, y);
  {
    const segs: { t: string; b?: boolean; i?: boolean }[] = [
      { t: "Pemohon diberi kebenaran untuk bertindak bagi anak-anak tersebut dalam tuntutan nafkah anak menurut " },
      { t: "Seksyen 24", b: true },
      { t: " Enakmen Tatacara " },
      { t: "Mal", i: true },
      { t: " Mahkamah Syariah (Kedah Darul Aman) 2014." },
    ];
    y = paraJMixed(doc, segs, y, itemIndX, itemW);
  }
  y += LH * 1.2;

  // "atas alasan..."
  setF(doc, false, false);
  doc.text("atas alasan yang dinyatakan dalam afidavit yang dilampirkan.", ML, y);
  y += LH * 3;

  // Signature — centered
  y = printSig(doc, "Pemohon", y);
  y += LH * 2.5;

  // Footer — "PERMOHONAN" bolditalic, rest italic
  {
    const boldPart = "PERMOHONAN";
    const restPart = ` ini difailkan oleh Pemohon, ${data.nama_pemohon} yang beralamat di ${data.alamat_pemohon}`;
    const fullText = boldPart + restPart;
    setF(doc, false, true);
    const lines: string[] = doc.splitTextToSize(fullText, CW);
    for (let i = 0; i < lines.length; i++) {
      const line: string = lines[i];
      const last = i === lines.length - 1;
      if (i === 0) {
        let lx = ML;
        setF(doc, true, true);
        doc.text(boldPart, lx, y); lx += tw(doc, boldPart);
        setF(doc, false, true);
        const rest = line.slice(boldPart.length);
        if (!last) {
          const rWords = rest.trim().split(" ").filter(w => w.length > 0);
          if (rWords.length > 0) {
            const remW = RX - lx - tw(doc, " ");
            let textW = 0; for (const w of rWords) textW += tw(doc, w);
            const gap = rWords.length > 1 ? (remW - textW) / (rWords.length - 1) : 0;
            let wx = lx + tw(doc, " ");
            for (let wi = 0; wi < rWords.length; wi++) {
              doc.text(rWords[wi], wx, y);
              wx += tw(doc, rWords[wi]) + (wi < rWords.length - 1 ? gap : 0);
            }
          }
        } else {
          doc.text(rest, lx, y);
        }
      } else {
        if (last) doc.text(line, ML, y);
        else justifyLine(doc, line, ML, y, RX);
      }
      y += LP;
    }
  }
}

// ── PAGE 2-3: BORANG MS 26 (Ad Litem) ───────────────────
function genMS26(doc: jsPDF, data: AdlitemData) {
  doc.addPage();
  let y = MT;
  const anak = getAnak(data);
  const namaAnakStr = anak.map(a => a.nama).join(", ");

  // Header
  printC(doc, "BORANG MS 26", y, true); y += LH * 1.8;
  {
    const a = "ENAKMEN TATACARA "; const b = "MAL"; const c = " MAHKAMAH SYARIAH";
    setF(doc, false, false);
    const totalW = tw(doc, a) + tw(doc, b) + tw(doc, c);
    let lx = PW / 2 - totalW / 2;
    doc.text(a, lx, y); lx += tw(doc, a);
    setF(doc, false, true); doc.text(b, lx, y); lx += tw(doc, b);
    setF(doc, false, false); doc.text(c, lx, y);
  }
  y += LH;
  printC(doc, "(KEDAH DARUL AMAN) 2014", y); y += LH;
  printC(doc, "(Subseksyen 113(1))", y); y += LH * 1.6;
  setF(doc, false, false);
  printC(doc, "DI DALAM MAHKAMAH RENDAH SYARIAH", y); y += LH;
  printC(doc, "DI DAERAH BALING", y); y += LH;
  printC(doc, "DI NEGERI KEDAH DARUL AMAN", y); y += LH * 2;

  const kes26 = data.kes_no
    ? `KES MAL NO: ${data.kes_no}`
    : "KES MAL NO: ………………………………………………………";
  printC(doc, kes26, y); y += LH * 2;

  y = printPemohonOnly(doc, data.nama_pemohon, data.kp_pemohon, y);

  // AFIDAVIT PERMOHONAN — bold underline center
  setF(doc, true, false);
  doc.text("AFIDAVIT PERMOHONAN", PW / 2, y, { align: "center" });
  ul(doc, "AFIDAVIT PERMOHONAN", PW / 2, y, "center");
  y += LH * 1.8;

  // Opening para
  setF(doc, false, false);
  y = paraJ(
    doc,
    `Bahawa saya, ${data.nama_pemohon} (NO. K/P: ${data.kp_pemohon}) yang beralamat di ${data.alamat_pemohon} bersumpah dan menyatakan seperti yang berikut:`,
    y
  );
  y += LH * 0.6;

  const indentX = ML + 10;
  const indentW = CW - 10;

  // Item 1
  if (y > PH - MB - 45) { y = newPage(doc); }
  setF(doc, false, false);
  doc.text("1.", ML + 2, y);
  y = paraJ(
    doc,
    `Saya Pemohon dalam kes ini, ${data.nama_pemohon} (NO. K/P: ${data.kp_pemohon}) yang beralamat di ${data.alamat_pemohon}.`,
    y, indentX, indentW
  );
  setF(doc, false, true);
  doc.text("[Sesalinan Kad Pengenalan Pemohon ditandakan sebagai Ekshibit A-1]", indentX, y);
  y += LP + LH * 0.5;

  // Item 2
  if (y > PH - MB - 45) { y = newPage(doc); }
  setF(doc, false, false);
  doc.text("2.", ML + 2, y);
  y = paraJ(
    doc,
    `Saya telah berkahwin pada ${data.tarikh_nikah || "…………………"} dan telah bercerai pada ${data.tarikh_cerai || "…………………"} di dalam ${data.tempat_cerai || "…………………"}.`,
    y, indentX, indentW, false, true
  );
  setF(doc, false, true);
  doc.text("[Sesalinan Surat Perakuan Cerai Pemohon disertakan sebagai Ekshibit A-2]", indentX, y);
  y += LP + LH * 0.5;

  // Item 3
  if (y > PH - MB - 55) { y = newPage(doc); }
  setF(doc, false, false);
  doc.text("3.", ML + 2, y);
  {
    const segs: { t: string; b?: boolean; i?: boolean }[] = [
      { t: "Sepanjang tempoh perkahwinan, saya telah dikurniakan ", i: true },
      { t: `${data.bilangan_anak} orang anak`, b: true, i: true },
      { t: namaAnakStr
          ? ` yang bernama ${namaAnakStr}, (selepas ini disebut sebagai "anak tersebut").`
          : ` yang bernama ………………, (selepas ini disebut sebagai "anak tersebut").`,
        i: true },
    ];
    y = paraJMixed(doc, segs, y, indentX, indentW);
  }
  setF(doc, false, true);
  const p3note = "[Sesalinan sijil kelahiran anak disertakan (secara kolektif) & ditandakan sebagai Ekshibit A-3]";
  const p3Lines: string[] = doc.splitTextToSize(p3note, indentW);
  for (let i = 0; i < p3Lines.length; i++) {
    doc.text(p3Lines[i], indentX, y); y += LP;
  }
  y += LH * 0.5;

  // Item 4
  if (y > PH - MB - 60) { y = newPage(doc); }
  setF(doc, false, false);
  doc.text("4.", ML + 2, y);
  {
    const segs: { t: string; b?: boolean; i?: boolean }[] = [
      { t: "Oleh yang demikian, saya selaku ibu kandung memohon kepada Mahkamah Yang Mulia ini untuk meluluskan pelantikan saya sebagai Penjaga Ad Litem yang sah ke atas anak-anak tersebut bagi prosiding Tuntutan Nafkah Anak berdasarkan peruntukan " },
      { t: "Seksyen 24", b: true },
      { t: " Enakmen Tatacara " },
      { t: "Mal", b: true, i: true },
      { t: " Mahkamah Syariah (Kedah Darul Aman) 2014." },
    ];
    y = paraJMixed(doc, segs, y, indentX, indentW);
  }
  y += LH * 1.5;

  // Diangkat sumpah
  if (y > PH - MB - 65) { y = newPage(doc); }
  setF(doc, false, false);
  doc.text("Diangkat sumpah pada ……. haribulan ……. 2026", ML, y); y += LH;
  doc.text("Di Mahkamah Rendah Syariah Baling", ML, y); y += LH;
  doc.text("Oleh ", ML, y);
  setF(doc, false, true);
  doc.text(data.nama_pemohon, ML + tw(doc, "Oleh "), y);
  y += LH * 2.8;

  // Tandatangan — centered
  y = printSig(doc, "Tandatangan", y);
  y += LH * 2.5;

  // Di hadapan saya
  setF(doc, false, false);
  doc.text("Di hadapan saya,", ML, y);
  y += LH * 2.8;

  // Hakim/Pendaftar — centered
  y = printSig(doc, "Hakim / Pendaftar", y);
  y += LH * 2.5;

  // Footer — "AFIDAVIT" bolditalic, rest italic
  if (y > PH - MB - 20) { doc.addPage(); y = PH - MB - 14; }
  {
    const boldPart = "AFIDAVIT";
    const restPart = ` ini difailkan oleh Pemohon, ${data.nama_pemohon} yang beralamat di ${data.alamat_pemohon}`;
    const fullText = boldPart + restPart;
    setF(doc, false, true);
    const lines: string[] = doc.splitTextToSize(fullText, CW);
    for (let i = 0; i < lines.length; i++) {
      const line: string = lines[i];
      const last = i === lines.length - 1;
      if (i === 0) {
        let lx = ML;
        setF(doc, true, true);
        doc.text(boldPart, lx, y); lx += tw(doc, boldPart);
        setF(doc, false, true);
        const rest = line.slice(boldPart.length);
        if (!last) {
          const rWords = rest.trim().split(" ").filter(w => w.length > 0);
          if (rWords.length > 0) {
            const remW = RX - lx - tw(doc, " ");
            let textW = 0; for (const w of rWords) textW += tw(doc, w);
            const gap = rWords.length > 1 ? (remW - textW) / (rWords.length - 1) : 0;
            let wx = lx + tw(doc, " ");
            for (let wi = 0; wi < rWords.length; wi++) {
              doc.text(rWords[wi], wx, y);
              wx += tw(doc, rWords[wi]) + (wi < rWords.length - 1 ? gap : 0);
            }
          }
        } else {
          doc.text(rest, lx, y);
        }
      } else {
        if (last) doc.text(line, ML, y);
        else justifyLine(doc, line, ML, y, RX);
      }
      y += LP;
    }
  }
}

// ── PAGE 4: BORANG MS 27 (Ad Litem) ─────────────────────
function genMS27(doc: jsPDF, data: AdlitemData) {
  doc.addPage();
  let y = MT;

  // Header — MS27: no italic on MAL
  printC(doc, "BORANG MS 27", y, true); y += LH * 1.8;
  setF(doc, false, false);
  printC(doc, "ENAKMEN TATACARA MAL MAHKAMAH SYARIAH", y); y += LH;
  printC(doc, "(KEDAH DARUL AMAN) 2014", y); y += LH;
  printC(doc, "(Subseksyen 114(2))", y); y += LH * 1.6;
  printC(doc, "DI DALAM MAHKAMAH RENDAH SYARIAH", y); y += LH;
  printC(doc, "DI DAERAH BALING", y); y += LH;
  printC(doc, "DI NEGERI KEDAH DARUL AMAN", y); y += LH * 2;

  const kes27 = data.kes_no
    ? `KES MAL NO: ${data.kes_no}`
    : "KES MAL NO: ………………………………………………………";
  printC(doc, kes27, y); y += LH * 2;

  y = printPemohonOnly(doc, data.nama_pemohon, data.kp_pemohon, y);

  // PENGENALPASTIAN EKSHIBIT — bold underline center
  setF(doc, true, false);
  doc.text("PENGENALPASTIAN EKSHIBIT", PW / 2, y, { align: "center" });
  ul(doc, "PENGENALPASTIAN EKSHIBIT", PW / 2, y, "center");
  y += LH * 2;

  // Body — centered + justified block under PENGENALPASTIAN EKSHIBIT
  {
    const bodySegs = [
      { t: `Ini ialah ekshibit bertanda ............................" A-........."........................ yang disebut dalam afidavit ` },
      { t: data.nama_pemohon, i: true },
      { t: ` yang diangkat sumpah di hadapan saya pada………..... haribulan ….....… 2026.` },
    ];
    y = printCenteredBlock(doc, bodySegs, y, 140);
  }
  y += LH * 5;

  // Signature — centered
  printSig(doc, "Hakim / Pendaftar", y);
}

// ── Main export ──────────────────────────────────────────
export function generateAdlitemPDF(data: AdlitemData): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  genMS3(doc, data);
  genMS26(doc, data);
  genMS27(doc, data);
  const nama = data.nama_pemohon.replace(/\s+/g, "_");
  doc.save(`AdLitem_${nama}_${Date.now()}.pdf`);
}

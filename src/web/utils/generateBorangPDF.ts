/**
 * generateBorangPDF.ts
 * BORANG MS 3 + MS 26 + MS 27 — Permohonan Perceraian
 * Mahkamah Rendah Syariah Daerah Baling, Kedah
 */
import { jsPDF } from "jspdf";
import {
  PW, PH, ML, MR, MT, MB, CW, RX,
  FS, LH, LP,
  setF, tw, printC, printL, printR, ul,
  justifyLine, paraJ, paraLead, paraJMixed,
  printSig, printCourtHeader, printParties, newPage,
  printCenteredBlock, parseSegs,
} from "./pdfBase";

export interface BorangData {
  id?: number;
  kes_no?: string;
  nama_pemohon: string;
  kp_pemohon: string;
  nama_responden: string;
  kp_responden: string;
  alamat_responden: string;
  nama_pemohon_filing: string;
  alamat_pemohon: string;
  tarikh_nikah?: string;
  alamat_nikah?: string;
  ada_anak?: string;
}

// ── PAGE 1: BORANG MS 3 ─────────────────────────────────
function genMS3(doc: jsPDF, data: BorangData) {
  let y = MT;

  // Header — MS3 uses mixed-case "Kes Mal No." (not KES MAL NO:)
  printC(doc, "BORANG MS 3", y, true);
  y += LH * 1.8;

  // ENAKMEN TATACARA MAL italic MAHKAMAH SYARIAH
  {
    const a = "ENAKMEN TATACARA ";
    const b = "MAL";
    const c = " MAHKAMAH SYARIAH";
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
  const kesTeks = data.kes_no
    ? `Kes Mal No.: ${data.kes_no}`
    : "Kes Mal No.: ………………………………………………………";
  printC(doc, kesTeks, y); y += LH * 2;

  // Parties
  y = printParties(doc, data.nama_pemohon, data.kp_pemohon, data.nama_responden, data.kp_responden, y);

  // PERMOHONAN — bold center
  printC(doc, "PERMOHONAN", y, true);
  y += LH * 1.6;

  // Kepada paragraph
  {
    setF(doc, false, false);
    const kepadaText = `Kepada ${data.nama_responden} (NO. K/P: ${data.kp_responden}) (Responden yang dinamakan di atas) yang beralamat di ${data.alamat_responden}`;
    y = paraJ(doc, kepadaText, y);
    y += LH * 0.6;
  }

  // Ambil perhatian paragraph
  y = paraLead(
    doc,
    [{ t: "Ambil perhatian", b: true }],
    ` bahawa ${data.nama_pemohon} (NO. K/P: ${data.kp_pemohon}) Pemohon yang dinamakan di atas akan memohon kepada Mahkamah Rendah Syariah Baling pada hari …………. Pada …………. Haribulan ………. Tahun 20..... pukul ……… pagi/petang untuk mendapatkan suatu perintah bahawa:`,
    y
  );
  y += LH * 0.6;

  // Item i — with roman numeral, indented
  const indentX = ML + 10;
  const indentW = CW - 10;

  setF(doc, false, false);
  doc.text("i.", ML + 2, y);
  {
    // "Kebenaran untuk bercerai menurut peruntukan Seksyen 47 Enakmen..."
    const segs = [
      { t: "Kebenaran untuk bercerai menurut peruntukan ", b: false, i: false },
      { t: "Seksyen 47", b: true, i: false },
      { t: " Enakmen Undang-Undang Keluarga Islam (Kedah Darul Aman) 2008, dan;", b: false, i: false },
    ];
    y = paraJMixed(doc, segs, y, indentX, indentW);
  }
  y += LH * 0.4;

  // Item ii
  doc.text("ii.", ML + 2, y);
  y = paraJ(doc, "Apa-apa perintah yang difikirkan patut dan wajar oleh Mahkamah ini.", y, indentX, indentW);
  y += LH * 1.2;

  // "Atas alasan..." italic
  y = paraJ(doc, "Atas alasan yang dilampirkan di dalam afidavit yang dilampirkan.", y, ML, CW, false, true);
  y += LH * 2.5;

  // Signature — centered
  y = printSig(doc, "Pemohon / (Peguam Syarie bagi Pemohon)", y);
  y += LH * 2.5;

  // Footer italic
  // "Permohonan" bolditalic, rest italic
  {
    const boldPart = "Permohonan";
    const restPart = ` ini difailkan oleh Pemohon ${data.nama_pemohon_filing} yang beralamat di ${data.alamat_pemohon}`;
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

// ── PAGE 2-3: BORANG MS 26 ──────────────────────────────
function genMS26(doc: jsPDF, data: BorangData) {
  doc.addPage();
  let y = MT;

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

  y = printParties(doc, data.nama_pemohon, data.kp_pemohon, data.nama_responden, data.kp_responden, y);

  // AFIDAVIT PERMOHONAN — bold underline center
  setF(doc, true, false);
  doc.text("AFIDAVIT PERMOHONAN", PW / 2, y, { align: "center" });
  ul(doc, "AFIDAVIT PERMOHONAN", PW / 2, y, "center");
  y += LH * 1.8;

  // Opening para
  setF(doc, false, false);
  y = paraJ(
    doc,
    `Bahawa saya ${data.nama_pemohon} (NO. K/P: ${data.kp_pemohon}) yang beralamat di ${data.alamat_pemohon} bersumpah dan menyatakan seperti berikut:-`,
    y
  );
  y += LH * 0.6;

  const indentX = ML + 10;
  const indentW = CW - 10;

  const items: { num: string; text: string; italic?: string }[] = [
    {
      num: "1.",
      text: `Saya, ${data.nama_pemohon} (NO. K/P: ${data.kp_pemohon}) yang beralamat di ${data.alamat_pemohon} adalah isteri / suami kepada Responden.`,
      italic: `[Sesalinan Kad Pengenalan Pemohon disertakan dan ditanda sebagai ekshibit "....... - 1"]`,
    },
    {
      num: "2.",
      text: `Responden, ${data.nama_responden} (NO. K/P: ${data.kp_responden}) yang beralamat di ${data.alamat_responden} merupakan isteri / suami kepada Pemohon.`,
    },
    {
      num: "3.",
      text: `Saya dan Responden telah bernikah pada ${data.tarikh_nikah || "………………"} di ${data.alamat_nikah || "………………………"}.`,
      italic: `[Sesalinan Surat Perakuan Nikah disertakan dan ditanda sebagai ekshibit "....... - 2"]`,
    },
    {
      num: "4.",
      text: data.ada_anak === "ada"
        ? "Sepanjang tempoh perkahwinan tersebut, saya dan Responden telah dikurniakan cahaya mata."
        : "Sepanjang tempoh perkahwinan tersebut, saya dan Responden tidak dikurniakan cahaya mata.",
    },
    {
      num: "5.",
      text: "Walaubagaimanapun, sejak akhir-akhir ini kehidupan rumahtangga pihak-pihak tiada lagi persefahaman sebagai suami isteri dan tiada lagi mahabbah di dalam perhubungan tersebut.",
    },
    {
      num: "6.",
      text: "Bahawa saya memohon penceraian ini atas alasan tiada lagi persefahaman dan kasih sayang dalam rumahtangga.",
    },
  ];

  for (const item of items) {
    if (y > PH - MB - 45) { y = newPage(doc); }
    setF(doc, false, false);
    doc.text(item.num, ML + 2, y);
    y = paraJ(doc, item.text, y, indentX, indentW);
    if (item.italic) {
      y = paraJ(doc, item.italic, y, indentX, indentW, false, true);
    }
    y += LH * 0.5;
  }

  // Item 7
  if (y > PH - MB - 60) { y = newPage(doc); }
  setF(doc, false, false);
  doc.text("7.", ML + 2, y);
  y = paraJ(
    doc,
    "Oleh yang demikian, saya memohon kepada Mahkamah Yang Mulia ini untuk mendapatkan suatu perintah seperti berikut:",
    y, indentX, indentW
  );
  y += LH * 0.4;

  const subIndentX = ML + 18;
  const subIndentW = CW - 18;
  const subItems = [
    { roman: "i.", text: "Kebenaran untuk bercerai menurut Seksyen 47 Enakmen Undang-Undang Keluarga Islam (Kedah Darul Aman) 2008;" },
    { roman: "ii.", text: "Kebenaran untuk mendaftarkan perceraian tersebut; dan" },
    { roman: "iii.", text: "Apa-apa perintah atau relif lain yang difikirkan perlu dan adil oleh Mahkamah ini." },
  ];

  for (const sub of subItems) {
    setF(doc, false, false);
    doc.text(sub.roman, indentX + 2, y);
    y = paraJ(doc, sub.text, y, subIndentX, subIndentW);
    y += LH * 0.3;
  }
  y += LH * 1.2;

  // Sumpah
  if (y > PH - MB - 65) { y = newPage(doc); }

  setF(doc, false, false);
  doc.text("Diangkat sumpah pada ………. Haribulan ………… 20........", ML, y); y += LH;
  doc.text("Di Mahkamah Rendah Syariah di Baling", ML, y); y += LH;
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

  // Footer italic
  if (y > PH - MB - 20) { doc.addPage(); y = PH - MB - 14; }
  {
    const boldPart = "Afidavit Permohonan";
    const restPart = ` ini difailkan oleh Pemohon ${data.nama_pemohon_filing} yang beralamat di ${data.alamat_pemohon}`;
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

// ── PAGE 4: BORANG MS 27 ────────────────────────────────
function genMS27(doc: jsPDF, data: BorangData) {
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

  y = printParties(doc, data.nama_pemohon, data.kp_pemohon, data.nama_responden, data.kp_responden, y);

  // PENGENALPASTIAN EKSHIBIT — bold underline center
  setF(doc, true, false);
  doc.text("PENGENALPASTIAN EKSHIBIT", PW / 2, y, { align: "center" });
  ul(doc, "PENGENALPASTIAN EKSHIBIT", PW / 2, y, "center");
  y += LH * 2;

  // Body — centered + justified block
  {
    const bodySegs = [
      { t: `Ini ialah ekshibit bertanda sebagai "……..-.………." yang disebut dalam afidavit ` },
      { t: data.nama_pemohon, i: true },
      { t: ` yang diangkat sumpah di hadapan saya pada ……………........haribulan…………..20……….` },
    ];
    y = printCenteredBlock(doc, bodySegs, y, 140);
  }
  y += LH * 5;

  // Signature — centered
  printSig(doc, "Hakim / Pendaftar", y);
}

// ── Main export ──────────────────────────────────────────
export function generateBorangPDF(data: BorangData): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  genMS3(doc, data);
  genMS26(doc, data);
  genMS27(doc, data);
  const filename = `Borang_Syariah_${data.nama_pemohon.replace(/\s+/g, "_")}_${Date.now()}.pdf`;
  doc.save(filename);
}

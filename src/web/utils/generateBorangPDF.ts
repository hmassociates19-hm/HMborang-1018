import { jsPDF } from "jspdf";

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

// A4 dimensions in mm
const A4_W = 210;
const A4_H = 297;

// Margins in mm
const MARGIN_TOP = 22;
const MARGIN_RIGHT = 20;
const MARGIN_BOTTOM = 20;
const MARGIN_LEFT = 25;

const CONTENT_W = A4_W - MARGIN_LEFT - MARGIN_RIGHT; // 165mm
const FONT_SIZE = 11.5;
const LINE_HEIGHT = 6.5; // mm per line

function setupPage(doc: jsPDF) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(FONT_SIZE);
}

// Draw text justified (simple version: just set alignment)
function textJustified(doc: jsPDF, text: string, x: number, y: number, maxWidth: number) {
  doc.text(text, x, y, { maxWidth, align: "justify" });
}

function textCenter(doc: jsPDF, text: string, y: number) {
  doc.text(text, A4_W / 2, y, { align: "center" });
}

function textRight(doc: jsPDF, text: string, y: number) {
  doc.text(text, A4_W - MARGIN_RIGHT, y, { align: "right" });
}

function textLeft(doc: jsPDF, text: string, x: number, y: number, maxWidth?: number) {
  if (maxWidth) {
    doc.text(text, x, y, { maxWidth });
  } else {
    doc.text(text, x, y);
  }
}

// Returns Y after printing party section (Plaintif/Pemohon + DAN + Defendan/Responden)
function printParties(doc: jsPDF, data: BorangData, startY: number): number {
  let y = startY;

  // ANTARA centered
  doc.setFont("helvetica", "normal");
  textCenter(doc, "ANTARA", y);
  y += LINE_HEIGHT * 1.5;

  // Nama Pemohon left, PLAINTIF right
  doc.setFont("helvetica", "normal");
  textLeft(doc, data.nama_pemohon, MARGIN_LEFT, y);
  textRight(doc, "PLAINTIF", y);
  y += LINE_HEIGHT;

  // KP Pemohon left, PEMOHON right
  textLeft(doc, `(NO. K/P: ${data.kp_pemohon})`, MARGIN_LEFT, y);
  textRight(doc, "PEMOHON", y);
  y += LINE_HEIGHT * 1.5;

  // DAN centered
  textCenter(doc, "DAN", y);
  y += LINE_HEIGHT * 1.5;

  // Nama Responden left, DEFENDAN right
  textLeft(doc, data.nama_responden, MARGIN_LEFT, y);
  textRight(doc, "DEFENDAN", y);
  y += LINE_HEIGHT;

  // KP Responden left, RESPONDEN right
  textLeft(doc, `(NO. K/P: ${data.kp_responden})`, MARGIN_LEFT, y);
  textRight(doc, "RESPONDEN", y);
  y += LINE_HEIGHT * 2;

  return y;
}

// Print court header for each form
function printHeader(doc: jsPDF, formNo: string, enakmen: string, subseksyen: string, mahkamah: string, kesNo: string): number {
  let y = MARGIN_TOP;

  // Bold form number
  doc.setFont("helvetica", "bold");
  textCenter(doc, formNo, y);
  y += LINE_HEIGHT * 1.5;

  // Italic for "MAL" part - we'll do it as two lines
  doc.setFont("helvetica", "normal");
  textCenter(doc, enakmen, y);
  y += LINE_HEIGHT;
  textCenter(doc, "(KEDAH DARUL AMAN) 2014", y);
  y += LINE_HEIGHT;
  textCenter(doc, subseksyen, y);
  y += LINE_HEIGHT * 1.5;

  textCenter(doc, mahkamah, y);
  y += LINE_HEIGHT;
  textCenter(doc, "DI DAERAH BALING", y);
  y += LINE_HEIGHT;
  textCenter(doc, "DI NEGERI KEDAH DARUL AMAN", y);
  y += LINE_HEIGHT * 2;

  // Kes Mal No — centered
  const kesTeks = kesNo ? `Kes Mal No.: ${kesNo}` : "Kes Mal No.: ………………………………………………………";
  textCenter(doc, kesTeks, y);
  y += LINE_HEIGHT * 2;

  return y;
}

// ============================================================
// PAGE 1: BORANG MS 3 — PERMOHONAN
// ============================================================
function generateMS3(doc: jsPDF, data: BorangData) {
  setupPage(doc);
  let y = printHeader(
    doc,
    "BORANG MS 3",
    "ENAKMEN TATACARA MAL MAHKAMAH SYARIAH",
    "(Subseksyen 13(1))",
    "DI DALAM MAHKAMAH RENDAH SYARIAH",
    data.kes_no || ""
  );

  y = printParties(doc, data, y);

  // Section title: PERMOHONAN — bold, centered
  doc.setFont("helvetica", "bold");
  textCenter(doc, "PERMOHONAN", y);
  y += LINE_HEIGHT * 1.5;

  doc.setFont("helvetica", "normal");

  // "Kepada..." paragraph
  const kepadaTeks = `Kepada ${data.nama_responden} (NO. K/P: ${data.kp_responden}) (Responden yang dinamakan di atas) yang beralamat di ${data.alamat_responden}`;
  const kepadaLines = doc.splitTextToSize(kepadaTeks, CONTENT_W);
  doc.text(kepadaLines, MARGIN_LEFT, y, { align: "justify", maxWidth: CONTENT_W });
  y += kepadaLines.length * LINE_HEIGHT + LINE_HEIGHT;

  // "Ambil perhatian..." paragraph
  const ambilTeks = `Ambil perhatian bahawa ${data.nama_pemohon} (NO. K/P: ${data.kp_pemohon}) Pemohon yang dinamakan di atas akan memohon kepada Mahkamah Rendah Syariah Baling pada hari …………. Pada …………. Haribulan ………. Tahun 20..... pukul ……… pagi/petang untuk mendapatkan suatu perintah bahawa:`;
  const ambilLines = doc.splitTextToSize(ambilTeks, CONTENT_W);
  doc.text(ambilLines, MARGIN_LEFT, y, { align: "justify", maxWidth: CONTENT_W });
  y += ambilLines.length * LINE_HEIGHT + LINE_HEIGHT;

  // Item i — with indent
  const item1Teks = "Kebenaran untuk bercerai menurut peruntukan ";
  const item1Bold = "Seksyen 47";
  const item1Rest = " Enakmen Undang-Undang Keluarga Islam (Kedah Darul Aman) 2008, dan;";
  const indentX = MARGIN_LEFT + 10;
  const indentW = CONTENT_W - 10;
  
  textLeft(doc, "i.", MARGIN_LEFT, y);
  // Print with bold Seksyen 47
  const fullItem1 = item1Teks + item1Bold + item1Rest;
  const item1Lines = doc.splitTextToSize(fullItem1, indentW);
  // Find and bold "Seksyen 47"
  item1Lines.forEach((line: string, idx: number) => {
    const lineY = y + idx * LINE_HEIGHT;
    if (line.includes("Seksyen 47")) {
      const parts = line.split("Seksyen 47");
      let cx = indentX;
      doc.setFont("helvetica", "normal");
      doc.text(parts[0], cx, lineY);
      cx += doc.getTextWidth(parts[0]);
      doc.setFont("helvetica", "bold");
      doc.text("Seksyen 47", cx, lineY);
      cx += doc.getTextWidth("Seksyen 47");
      doc.setFont("helvetica", "normal");
      doc.text(parts[1] || "", cx, lineY);
    } else {
      doc.setFont("helvetica", "normal");
      doc.text(line, indentX, lineY);
    }
  });
  y += item1Lines.length * LINE_HEIGHT + LINE_HEIGHT * 0.5;

  // Item ii
  textLeft(doc, "ii.", MARGIN_LEFT, y);
  const item2 = "Apa-apa perintah yang difikirkan patut dan wajar oleh Mahkamah ini.";
  const item2Lines = doc.splitTextToSize(item2, indentW);
  doc.text(item2Lines, indentX, y);
  y += item2Lines.length * LINE_HEIGHT + LINE_HEIGHT * 1.5;

  // "Atas alasan..." italic
  doc.setFont("helvetica", "italic");
  const atasLines = doc.splitTextToSize("Atas alasan yang dilampirkan di dalam afidavit yang dilampirkan.", CONTENT_W);
  doc.text(atasLines, MARGIN_LEFT, y);
  y += atasLines.length * LINE_HEIGHT + LINE_HEIGHT * 3;

  // Signature line
  doc.setFont("helvetica", "normal");
  const sigX = A4_W - MARGIN_RIGHT;
  doc.text("........................…………………………………….", sigX, y, { align: "right" });
  y += LINE_HEIGHT;
  doc.setFont("helvetica", "bold");
  doc.text("Pemohon / (Peguam Syarie bagi Pemohon)", sigX, y, { align: "right" });
  y += LINE_HEIGHT * 3;

  // Footer italic
  doc.setFont("helvetica", "italic");
  const footerTeks = `Permohonan ini difailkan oleh Pemohon ${data.nama_pemohon_filing} yang beralamat di ${data.alamat_pemohon}`;
  const footerLines = doc.splitTextToSize(footerTeks, CONTENT_W);
  doc.text(footerLines, MARGIN_LEFT, y);
}

// ============================================================
// PAGE 2-3: BORANG MS 26 — AFIDAVIT PERMOHONAN
// ============================================================
function generateMS26(doc: jsPDF, data: BorangData) {
  doc.addPage();
  setupPage(doc);
  let y = printHeader(
    doc,
    "BORANG MS 26",
    "ENAKMEN TATACARA MAL MAHKAMAH SYARIAH",
    "(Subseksyen 113(1))",
    "DALAM MAHKAMAH RENDAH SYARIAH",
    data.kes_no || ""
  );

  y = printParties(doc, data, y);

  // Section title
  doc.setFont("helvetica", "bold");
  textCenter(doc, "AFIDAVIT PERMOHONAN", y);
  y += LINE_HEIGHT * 1.5;

  doc.setFont("helvetica", "normal");

  // Opening para
  const openTeks = `Bahawa saya ${data.nama_pemohon} (NO. K/P: ${data.kp_pemohon}) yang beralamat di ${data.alamat_pemohon} bersumpah dan menyatakan seperti berikut:-`;
  const openLines = doc.splitTextToSize(openTeks, CONTENT_W);
  doc.text(openLines, MARGIN_LEFT, y, { align: "justify", maxWidth: CONTENT_W });
  y += openLines.length * LINE_HEIGHT + LINE_HEIGHT;

  const items = [
    {
      num: "1.",
      text: `Saya, ${data.nama_pemohon} (NO. K/P: ${data.kp_pemohon}) yang beralamat di ${data.alamat_pemohon} adalah isteri / suami kepada Responden.`,
      italic: `[Sesalinan Kad Pengenalan Pemohon disertakan dan ditanda sebagai ekshibit "....... - 1"]`,
    },
    {
      num: "2.",
      text: `Responden, ${data.nama_responden} (NO. K/P: ${data.kp_responden}) yang beralamat di ${data.alamat_responden} merupakan isteri / suami kepada Pemohon.`,
      italic: null,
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
      italic: null,
    },
    {
      num: "5.",
      text: "Walaubagaimanapun, sejak akhir-akhir ini kehidupan rumahtangga pihak-pihak tiada lagi persefahaman sebagai suami isteri dan tiada lagi mahabbah di dalam perhubungan tersebut.",
      italic: null,
    },
    {
      num: "6.",
      text: "Bahawa saya memohon penceraian ini atas alasan tiada lagi persefahaman dan kasih sayang dalam rumahtangga.",
      italic: null,
    },
  ];

  const indentX = MARGIN_LEFT + 10;
  const indentW = CONTENT_W - 10;

  for (const item of items) {
    // Check if we need new page
    if (y > A4_H - MARGIN_BOTTOM - 40) {
      doc.addPage();
      setupPage(doc);
      y = MARGIN_TOP;
    }

    textLeft(doc, item.num, MARGIN_LEFT, y);
    const lines = doc.splitTextToSize(item.text, indentW);
    doc.setFont("helvetica", "normal");
    doc.text(lines, indentX, y, { align: "justify", maxWidth: indentW });
    y += lines.length * LINE_HEIGHT;

    if (item.italic) {
      doc.setFont("helvetica", "italic");
      const iLines = doc.splitTextToSize(item.italic, indentW);
      doc.text(iLines, indentX, y);
      y += iLines.length * LINE_HEIGHT;
    }
    y += LINE_HEIGHT;
  }

  // Item 7 — with sub-items
  if (y > A4_H - MARGIN_BOTTOM - 60) {
    doc.addPage();
    setupPage(doc);
    y = MARGIN_TOP;
  }
  doc.setFont("helvetica", "normal");
  textLeft(doc, "7.", MARGIN_LEFT, y);
  const item7 = "Oleh yang demikian, saya memohon kepada Mahkamah Yang Mulia ini untuk mendapatkan suatu perintah seperti berikut:";
  const item7Lines = doc.splitTextToSize(item7, indentW);
  doc.text(item7Lines, indentX, y, { align: "justify", maxWidth: indentW });
  y += item7Lines.length * LINE_HEIGHT + LINE_HEIGHT * 0.5;

  const subItems = [
    { roman: "i.", text: "Kebenaran untuk bercerai menurut Seksyen 47 Enakmen Undang-Undang Keluarga Islam (Kedah Darul Aman) 2008;" },
    { roman: "ii.", text: "Kebenaran untuk mendaftarkan perceraian tersebut; dan" },
    { roman: "iii.", text: "Apa-apa perintah atau relif lain yang difikirkan perlu dan adil oleh Mahkamah ini." },
  ];

  const subIndentX = MARGIN_LEFT + 18;
  const subIndentW = CONTENT_W - 18;
  for (const sub of subItems) {
    textLeft(doc, sub.roman, indentX, y);
    const subLines = doc.splitTextToSize(sub.text, subIndentW);
    doc.text(subLines, subIndentX, y);
    y += subLines.length * LINE_HEIGHT + LINE_HEIGHT * 0.5;
  }
  y += LINE_HEIGHT * 1.5;

  // Sumpah section
  if (y > A4_H - MARGIN_BOTTOM - 60) {
    doc.addPage();
    setupPage(doc);
    y = MARGIN_TOP;
  }

  doc.setFont("helvetica", "normal");
  textLeft(doc, "Diangkat sumpah pada ………. Haribulan ………… 20........", MARGIN_LEFT, y);
  y += LINE_HEIGHT;
  textLeft(doc, "DI Mahkamah Rendah Syariah di Baling", MARGIN_LEFT, y);
  y += LINE_HEIGHT;
  textLeft(doc, `Oleh ${data.nama_pemohon}`, MARGIN_LEFT, y);
  y += LINE_HEIGHT * 2.5;

  // Signatures
  doc.text("...…………………..", A4_W - MARGIN_RIGHT, y, { align: "right" });
  y += LINE_HEIGHT;
  doc.setFont("helvetica", "italic");
  doc.text("Tandatangan", A4_W - MARGIN_RIGHT, y, { align: "right" });
  y += LINE_HEIGHT * 3;

  doc.setFont("helvetica", "normal");
  textLeft(doc, "Di hadapan saya,", A4_W / 2 - 20, y);
  y += LINE_HEIGHT * 2.5;

  doc.text("………………………", A4_W - MARGIN_RIGHT, y, { align: "right" });
  y += LINE_HEIGHT;
  doc.setFont("helvetica", "italic");
  doc.text("Hakim / Pendaftar", A4_W - MARGIN_RIGHT, y, { align: "right" });
  y += LINE_HEIGHT * 3;

  // Footer italic
  doc.setFont("helvetica", "italic");
  const footerTeks = `Afidavit Permohonan ini difailkan oleh Pemohon ${data.nama_pemohon_filing} yang beralamat di ${data.alamat_pemohon}`;
  const footerLines = doc.splitTextToSize(footerTeks, CONTENT_W);
  doc.text(footerLines, MARGIN_LEFT, y);
}

// ============================================================
// PAGE 4: BORANG MS 27 — PENGENALPASTIAN EKSHIBIT
// ============================================================
function generateMS27(doc: jsPDF, data: BorangData) {
  doc.addPage();
  setupPage(doc);
  let y = printHeader(
    doc,
    "BORANG MS 27",
    "ENAKMEN TATACARA MAL MAHKAMAH SYARIAH",
    "(Subseksyen 114(2))",
    "DI DALAM MAHKAMAH RENDAH SYARIAH",
    data.kes_no || ""
  );

  y = printParties(doc, data, y);

  // Section title
  doc.setFont("helvetica", "bold");
  textCenter(doc, "PENGENALPASTIAN EKSHIBIT", y);
  y += LINE_HEIGHT * 1.5;

  doc.setFont("helvetica", "normal");

  const bodyTeks = `Ini ialah ekshibit bertanda sebagai "……..-.………." yang disebut dalam afidavit ${data.nama_pemohon} yang diangkat sumpah di hadapan saya pada ……………........haribulan…………..20……….`;
  const bodyLines = doc.splitTextToSize(bodyTeks, CONTENT_W);
  doc.text(bodyLines, MARGIN_LEFT, y, { align: "justify", maxWidth: CONTENT_W });
  y += bodyLines.length * LINE_HEIGHT + LINE_HEIGHT * 5;

  // Signature
  doc.text("…….................................", A4_W - MARGIN_RIGHT, y, { align: "right" });
  y += LINE_HEIGHT;
  doc.setFont("helvetica", "italic");
  doc.text("Hakim / Pendaftar", A4_W - MARGIN_RIGHT, y, { align: "right" });
}

// ============================================================
// Main export function
// ============================================================
export function generateBorangPDF(data: BorangData): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  // Page 1: MS 3
  generateMS3(doc, data);

  // Page 2+: MS 26
  generateMS26(doc, data);

  // Last page: MS 27
  generateMS27(doc, data);

  const filename = `Borang_Syariah_${data.nama_pemohon.replace(/\s+/g, "_")}_${Date.now()}.pdf`;
  doc.save(filename);
}

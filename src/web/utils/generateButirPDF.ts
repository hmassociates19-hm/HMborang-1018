import { jsPDF } from "jspdf";

export interface ButirData {
  id?: number;
  // Pemohon
  nama_pemohon: string;
  kp_pemohon: string;
  alamat_pemohon: string;
  pekerjaan_pemohon?: string;
  hp_pemohon?: string;
  nama_peguam_pemohon?: string;
  alamat_peguam_pemohon?: string;
  // Responden
  nama_responden: string;
  kp_responden: string;
  alamat_responden: string;
  pekerjaan_responden?: string;
  hp_responden?: string;
  nama_peguam_responden?: string;
  alamat_peguam_responden?: string;
}

// A4 dimensions mm
const A4_W = 210;

// Margins — match original: left 25, right 20, top 25
const MARGIN_LEFT = 25;
const MARGIN_RIGHT = 20;
const MARGIN_TOP = 30;
const CONTENT_W = A4_W - MARGIN_LEFT - MARGIN_RIGHT; // 165mm

// Label column width (fixed)
const LABEL_W = 42;
// Colon position
const COLON_X = MARGIN_LEFT + LABEL_W;
// Value start
const VALUE_X = COLON_X + 5;
const VALUE_W = A4_W - MARGIN_RIGHT - VALUE_X;

const LINE_H = 9; // mm between rows — generous spacing like original

function row(
  doc: jsPDF,
  label: string,
  value: string,
  y: number,
  extraLines?: string[] // for wrapped value continuation
): number {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11.5);

  // Label
  doc.text(label, MARGIN_LEFT, y);
  // Colon
  doc.text(":", COLON_X, y);

  // Value — wrap if needed
  if (value) {
    const lines = doc.splitTextToSize(value, VALUE_W);
    doc.text(lines[0], VALUE_X, y);
    if (lines.length > 1) {
      for (let i = 1; i < lines.length; i++) {
        y += LINE_H * 0.85;
        doc.text(lines[i], VALUE_X, y);
      }
    }
  }

  // Extra label lines (like "PEGUAM" under "ALAMAT")
  if (extraLines) {
    for (const ex of extraLines) {
      y += LINE_H * 0.85;
      doc.text(ex, MARGIN_LEFT, y);
    }
  }

  return y + LINE_H;
}

function printSection(
  doc: jsPDF,
  title: string,
  data: {
    nama: string;
    kp: string;
    alamat: string;
    pekerjaan: string;
    hp: string;
    nama_peguam: string;
    alamat_peguam: string;
  },
  startY: number
): number {
  let y = startY;

  // Title — bold, underline, centered
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11.5);
  const titleW = doc.getTextWidth(title);
  const titleX = A4_W / 2 - titleW / 2;
  doc.text(title, A4_W / 2, y, { align: "center" });
  // Manual underline
  doc.setLineWidth(0.4);
  doc.line(titleX, y + 1, titleX + titleW, y + 1);
  y += LINE_H * 1.8;

  doc.setFont("helvetica", "normal");

  y = row(doc, "NAMA", data.nama, y);
  y = row(doc, "NO. K/P", data.kp, y);

  // ALAMAT — can be multi-line, no extra sub-label
  {
    doc.text("ALAMAT", MARGIN_LEFT, y);
    doc.text(":", COLON_X, y);
    if (data.alamat) {
      const lines = doc.splitTextToSize(data.alamat, VALUE_W);
      doc.text(lines[0], VALUE_X, y);
      for (let i = 1; i < lines.length; i++) {
        y += LINE_H * 0.85;
        doc.text(lines[i], VALUE_X, y);
      }
    }
    y += LINE_H;
  }

  y = row(doc, "PEKERJAAN", data.pekerjaan, y);
  y = row(doc, "NO. H/P", data.hp, y);
  y = row(doc, "NAMA PEGUAM", data.nama_peguam, y);

  // ALAMAT PEGUAM — label wraps to next line "PEGUAM"
  {
    doc.text("ALAMAT", MARGIN_LEFT, y);
    doc.text(":", COLON_X, y);
    if (data.alamat_peguam) {
      const lines = doc.splitTextToSize(data.alamat_peguam, VALUE_W);
      doc.text(lines[0], VALUE_X, y);
      y += LINE_H * 0.85;
      // "PEGUAM" sub-label on next line (matches original layout)
      doc.text("PEGUAM", MARGIN_LEFT, y);
      for (let i = 1; i < lines.length; i++) {
        doc.text(lines[i], VALUE_X, y);
        y += LINE_H * 0.85;
      }
    } else {
      y += LINE_H * 0.85;
      doc.text("PEGUAM", MARGIN_LEFT, y);
    }
    y += LINE_H;
  }

  return y;
}

export function generateButirPDF(data: ButirData): void {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  let y = MARGIN_TOP;

  // ── Section 1: Pemohon / Plaintif ──
  y = printSection(doc, "BUTIR PERIBADI PEMOHON / PLAINTIF", {
    nama: data.nama_pemohon,
    kp: data.kp_pemohon,
    alamat: data.alamat_pemohon,
    pekerjaan: data.pekerjaan_pemohon || "",
    hp: data.hp_pemohon || "",
    nama_peguam: data.nama_peguam_pemohon || "",
    alamat_peguam: data.alamat_peguam_pemohon || "",
  }, y);

  // Gap between sections — like original PDF
  y += LINE_H * 2;

  // ── Section 2: Responden / Defendan ──
  y = printSection(doc, "BUTIR-BUTIR PERIBADI RESPONDEN / DEFENDAN", {
    nama: data.nama_responden,
    kp: data.kp_responden,
    alamat: data.alamat_responden,
    pekerjaan: data.pekerjaan_responden || "",
    hp: data.hp_responden || "",
    nama_peguam: data.nama_peguam_responden || "",
    alamat_peguam: data.alamat_peguam_responden || "",
  }, y);

  const filename = `ButirPeribadi_${data.nama_pemohon.replace(/\s+/g, "_")}_${Date.now()}.pdf`;
  doc.save(filename);
}

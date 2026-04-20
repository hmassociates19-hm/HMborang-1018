/**
 * generateButirPDF.ts
 * Butir Peribadi Pemohon / Responden
 */
import { jsPDF } from "jspdf";
import { PW, PH, ML, MR, MT, MB, CW, RX, FS, LH, LP, setF, tw, ul } from "./pdfBase";

export interface ButirData {
  id?: number;
  nama_pemohon: string;
  kp_pemohon: string;
  alamat_pemohon: string;
  pekerjaan_pemohon?: string;
  hp_pemohon?: string;
  nama_peguam_pemohon?: string;
  alamat_peguam_pemohon?: string;
  nama_responden: string;
  kp_responden: string;
  alamat_responden: string;
  pekerjaan_responden?: string;
  hp_responden?: string;
  nama_peguam_responden?: string;
  alamat_peguam_responden?: string;
}

// Column layout
const LABEL_W = 45;    // label column width mm
const COLON_X = ML + LABEL_W;
const VALUE_X = COLON_X + 6;
const VALUE_W = RX - VALUE_X;
const ROW_H = 9;       // row height mm

function row(doc: jsPDF, label: string, value: string, y: number): number {
  setF(doc, false, false);
  doc.text(label, ML, y);
  doc.text(":", COLON_X, y);
  if (value && value.trim().length > 0) {
    const lines: string[] = doc.splitTextToSize(value, VALUE_W);
    doc.text(lines[0], VALUE_X, y);
    for (let i = 1; i < lines.length; i++) {
      y += ROW_H * 0.8;
      doc.text(lines[i], VALUE_X, y);
    }
  }
  return y + ROW_H;
}

function rowTwoLine(doc: jsPDF, label1: string, label2: string, value: string, y: number): number {
  // Label wraps to second line: "ALAMAT" then "PEGUAM" below
  setF(doc, false, false);
  doc.text(label1, ML, y);
  doc.text(":", COLON_X, y);
  if (value && value.trim().length > 0) {
    const lines: string[] = doc.splitTextToSize(value, VALUE_W);
    doc.text(lines[0], VALUE_X, y);
    y += ROW_H * 0.8;
    doc.text(label2, ML, y);
    for (let i = 1; i < lines.length; i++) {
      doc.text(lines[i], VALUE_X, y);
      if (i < lines.length - 1) y += ROW_H * 0.8;
    }
  } else {
    y += ROW_H * 0.8;
    doc.text(label2, ML, y);
  }
  return y + ROW_H;
}

function printSection(
  doc: jsPDF,
  title: string,
  d: {
    nama: string; kp: string; alamat: string;
    pekerjaan: string; hp: string;
    nama_peguam: string; alamat_peguam: string;
  },
  y: number
): number {
  // Title — bold, centered, underlined
  setF(doc, true, false);
  const titleW = tw(doc, title);
  const titleX = PW / 2 - titleW / 2;
  doc.text(title, PW / 2, y, { align: "center" });
  doc.setLineWidth(0.4);
  doc.line(titleX, y + 1, titleX + titleW, y + 1);
  y += ROW_H * 1.8;

  setF(doc, false, false);
  y = row(doc, "NAMA", d.nama, y);
  y = row(doc, "NO. K/P", d.kp, y);

  // ALAMAT — can be multi-line
  {
    doc.text("ALAMAT", ML, y);
    doc.text(":", COLON_X, y);
    if (d.alamat && d.alamat.trim().length > 0) {
      const lines: string[] = doc.splitTextToSize(d.alamat, VALUE_W);
      doc.text(lines[0], VALUE_X, y);
      for (let i = 1; i < lines.length; i++) {
        y += ROW_H * 0.8;
        doc.text(lines[i], VALUE_X, y);
      }
    }
    y += ROW_H;
  }

  y = row(doc, "PEKERJAAN", d.pekerjaan, y);
  y = row(doc, "NO. H/P", d.hp, y);
  y = row(doc, "NAMA PEGUAM", d.nama_peguam, y);
  y = rowTwoLine(doc, "ALAMAT", "PEGUAM", d.alamat_peguam, y);

  return y;
}

export function generateButirPDF(data: ButirData): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  setF(doc, false, false);

  let y = MT + 8;

  y = printSection(doc, "BUTIR PERIBADI PEMOHON / PLAINTIF", {
    nama: data.nama_pemohon,
    kp: data.kp_pemohon,
    alamat: data.alamat_pemohon,
    pekerjaan: data.pekerjaan_pemohon || "",
    hp: data.hp_pemohon || "",
    nama_peguam: data.nama_peguam_pemohon || "",
    alamat_peguam: data.alamat_peguam_pemohon || "",
  }, y);

  y += ROW_H * 2;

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

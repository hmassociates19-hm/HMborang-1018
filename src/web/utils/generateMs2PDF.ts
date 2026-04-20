/**
 * generateMs2PDF.ts
 * BORANG MS 2 — Saman (Enakmen Tatacara Mal, Subseksyen 8(a))
 * Mahkamah Rendah Syariah Daerah Baling, Kedah
 */
import { jsPDF } from "jspdf";
import {
  PW, PH, ML, MR, MT, MB, CW, RX,
  FS, LH, LP,
  setF, tw, printC, printL, printR, ul,
  justifyLine, paraJ, paraLead, printSig,
} from "./pdfBase";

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

export function generateMs2PDF(data: Ms2Data): void {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  setF(doc, false, false);

  let y = MT;

  // ── BORANG MS 2 ──────────────────────────────────────
  printC(doc, "BORANG MS 2", y, true);
  y += LH * 1.8;

  // ENAKMEN TATACARA MAL (italic) MAHKAMAH SYARIAH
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
  printC(doc, "(Subseksyen 8(a))", y); y += LH * 2;

  // SAMAN — bold center
  printC(doc, "SAMAN", y, true);
  y += LH * 1.8;

  // Court
  setF(doc, false, false);
  printC(doc, "DI DALAM MAHKAMAH RENDAH SYARIAH", y); y += LH;
  printC(doc, "DI DAERAH BALING", y); y += LH;
  printC(doc, "DI NEGERI KEDAH DARUL AMAN", y); y += LH * 1.8;

  // Kes Mal No
  const kesTeks = data.kes_no
    ? `Kes Mal No.: ${data.kes_no}`
    : "Kes Mal No.: ................................................................";
  printC(doc, kesTeks, y); y += LH * 1.8;

  // ANTARA
  printC(doc, "ANTARA", y); y += LH * 1.6;

  // Plaintif row
  setF(doc, false, false);
  printL(doc, data.nama_pemohon, ML, y);
  printR(doc, "PLAINTIF", y); y += LH;
  printL(doc, `(NO. K/P: ${data.kp_pemohon})`, ML, y);
  printR(doc, "PEMOHON", y); y += LH * 1.6;

  // DAN
  printC(doc, "DAN", y); y += LH * 1.6;

  // Defendan row
  printL(doc, data.nama_responden, ML, y);
  printR(doc, "DEFENDAN", y); y += LH;
  printL(doc, `(NO. K/P: ${data.kp_responden})`, ML, y);
  printR(doc, "RESPONDEN", y); y += LH * 2;

  // ── Kepada paragraph ─────────────────────────────────
  // "Kepada. NAMA RESPONDEN : NO_KP)(Responden yang dinamakan di atas)"
  // then newline: "yang beralamat di ALAMAT"
  {
    const kepStr = "Kepada. ";
    const namaStr = data.nama_responden;
    const kolStr = ` : ${data.kp_responden})`;
    const respStr = "(Responden yang dinamakan di atas)";

    setF(doc, false, false);
    let kx = ML;
    doc.text(kepStr, kx, y); kx += tw(doc, kepStr);

    setF(doc, true, false);
    doc.text(namaStr, kx, y); kx += tw(doc, namaStr);
    doc.text(kolStr, kx, y); kx += tw(doc, kolStr);

    setF(doc, false, true);
    doc.text(respStr, kx, y);
    y += LP;

    setF(doc, false, false);
    const yangLines: string[] = doc.splitTextToSize(
      `yang beralamat di ${data.alamat_responden}`, CW
    );
    for (let i = 0; i < yangLines.length; i++) {
      const last = i === yangLines.length - 1;
      if (last) doc.text(yangLines[i], ML, y);
      else justifyLine(doc, yangLines[i], ML, y, RX);
      y += LP;
    }
    y += LH * 0.5;
  }

  // ── ANDA DENGAN INI DISAMAN ───────────────────────────
  y = paraLead(
    doc,
    [{ t: "ANDA DENGAN INI DISAMAN", b: true, ul: true }],
    " supaya hadir sama ada sendiri atau diwakili oleh Peguam Syarie anda di hadapan Mahkamah Rendah Syariah di Baling pada hari_____________ pada__________haribulan _________, 20     pukul _________ pagi/petang untuk menjawab suatu tuntutan terhadap anda oleh Plaintif yang dinamakan di atas yang butir-butirnya ada dinyatakan dalam pernyataan tuntutan yang diendorskan di sini.",
    y
  );
  y += LH * 0.8;

  // ── AMBIL PERHATIAN ───────────────────────────────────
  y = paraLead(
    doc,
    [{ t: "AMBIL PERHATIAN", b: true, ul: true }],
    " bahawa jika ingkar hadir di Mahkamah pada hari dan masa yang ditetapkan, Mahkamah boleh terus mendengar dan memutuskan kes tanpa kehadiran anda.",
    y
  );
  y += LH * 0.8;

  // ── DAN AMBIL PERHATIAN ───────────────────────────────
  y = paraLead(
    doc,
    [{ t: "DAN AMBIL PERHATIAN", b: true, ul: true }],
    " bahawa jika anda ingin membela diri terhadap tuntutan itu, anda hendaklah menfailkan di Mahkamah ini dan menyampaikan kepada plaintif suatu pembelaan dalam borang yang ditetapkan sebelum tarikh yang tersebut di atas atau hadir di Mahkamah pada tarikh itu.",
    y
  );
  y += LH * 1.2;

  // Bertarikh
  setF(doc, false, false);
  doc.text("Bertarikh pada………. Haribulan……….20.........", ML, y);
  y += LH * 2;

  // (Meterai)
  doc.text("         (Meterai)", ML, y);
  y += LH * 2.5;

  // Signature — centered
  y = printSig(doc, "Hakim/Pendaftar", y);
  y += LH * 2.5;

  // ── Footer ───────────────────────────────────────────
  // "Saman" bolditalic, rest italic, justified
  {
    const boldPart = "Saman";
    const restPart = ` ini difailkan oleh Pemohon ${data.nama_pemohon_filing} yang beralamat di ${data.alamat_pemohon_filing}`;
    const fullText = boldPart + restPart;

    setF(doc, false, true);
    const lines: string[] = doc.splitTextToSize(fullText, CW);

    for (let i = 0; i < lines.length; i++) {
      const line: string = lines[i];
      const last = i === lines.length - 1;

      if (i === 0) {
        // Find bold part on first line
        const boldIdx = line.indexOf(boldPart);
        if (boldIdx >= 0) {
          let lx = ML;
          const before = line.slice(0, boldIdx);
          const after = line.slice(boldIdx + boldPart.length);

          if (before.length > 0) {
            setF(doc, false, true);
            doc.text(before, lx, y); lx += tw(doc, before);
          }
          setF(doc, true, true);
          doc.text(boldPart, lx, y); lx += tw(doc, boldPart);
          setF(doc, false, true);

          if (!last && after.trim().length > 0) {
            // Justify the after portion in remaining space
            const afterWords = after.trim().split(" ").filter(w => w.length > 0);
            if (afterWords.length > 0) {
              const remW = RX - lx;
              let textW = 0;
              for (const w of afterWords) textW += tw(doc, w);
              const gap = afterWords.length > 1 ? (remW - textW) / (afterWords.length - 1) : 0;
              let wx = lx + tw(doc, " "); // space after bold
              for (let wi = 0; wi < afterWords.length; wi++) {
                doc.text(afterWords[wi], wx, y);
                wx += tw(doc, afterWords[wi]) + (wi < afterWords.length - 1 ? gap : 0);
              }
            }
          } else {
            doc.text(after, lx, y);
          }
        } else {
          if (last) doc.text(line, ML, y);
          else justifyLine(doc, line, ML, y, RX);
        }
      } else {
        if (last) doc.text(line, ML, y);
        else justifyLine(doc, line, ML, y, RX);
      }

      y += LP;
    }
  }

  const filename = `BorangMS2_${data.nama_pemohon.replace(/\s+/g, "_")}_${Date.now()}.pdf`;
  doc.save(filename);
}

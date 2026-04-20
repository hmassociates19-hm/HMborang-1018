import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import Layout from "../components/Layout";
import { generateAdlitemPDF, type AdlitemData, type AnakItem } from "../utils/generateAdlitemPDF";

export default function PratontonAdlitemPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [data, setData] = useState<AdlitemData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetch(`/api/adlitem/${id}`)
      .then(r => { if (!r.ok) throw new Error("Rekod tidak dijumpai"); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [id]);

  const getAnak = (d: AdlitemData): AnakItem[] => {
    if (typeof d.senarai_anak === "string") { try { return JSON.parse(d.senarai_anak); } catch { return []; } }
    return d.senarai_anak || [];
  };

  const handleDownload = () => {
    if (!data) return;
    setGenerating(true);
    setTimeout(() => { generateAdlitemPDF(data); setGenerating(false); }, 100);
  };

  if (loading) return <Layout><div style={{ textAlign: "center", padding: "80px 24px" }}><span style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280" }}>⏳ Memuatkan rekod...</span></div></Layout>;
  if (error || !data) return <Layout><div style={{ textAlign: "center", padding: "80px 24px" }}><p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#dc2626" }}>❌ {error || "Rekod tidak dijumpai"}</p><button className="btn-navy" onClick={() => navigate("/rekod-adlitem")} style={{ marginTop: 16 }}>Kembali ke Rekod</button></div></Layout>;

  const anak = getAnak(data);

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "36px 24px 60px" }}>

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 28 }}>
          <div>
            <button onClick={() => navigate("/rekod-adlitem")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem", padding: 0, marginBottom: 8 }}>← Kembali ke Rekod</button>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.7rem", fontWeight: 700, marginBottom: 4 }}>Pratonton Ad Litem</h1>
            <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem" }}>MS 3 · MS 26 · MS 27 · ID: #{id}</p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => navigate("/borang-adlitem")} className="btn-outline" style={{ fontFamily: "'Source Sans 3', sans-serif" }}>✍ Borang Baru</button>
            <button onClick={handleDownload} disabled={generating} className="btn-gold" style={{ fontFamily: "'Source Sans 3', sans-serif", opacity: generating ? 0.7 : 1 }}>
              {generating ? "⏳ Menjana..." : "⬇ Muat Turun PDF"}
            </button>
          </div>
        </div>

        {/* A4 Preview — 3 sections */}
        <div style={{ backgroundColor: "#ffffff", boxShadow: "0 4px 20px rgba(0,0,0,0.12)", borderRadius: 4, padding: "44px 52px 52px", fontFamily: "Arial, Helvetica, sans-serif", fontSize: "11.5px", lineHeight: 1.55, color: "#111", maxWidth: 780, margin: "0 auto" }}>

          {/* ── PAGE 1: MS 3 ── */}
          <div style={{ marginBottom: 32 }}>
            <p style={{ textAlign: "center", fontWeight: "bold", marginBottom: "0.8em" }}>BORANG MS 3</p>
            <p style={{ textAlign: "center", marginBottom: "0.3em" }}>
              ENAKMEN TATACARA <em>MAL</em> MAHKAMAH SYARIAH<br />
              (KEDAH DARUL AMAN) 2014<br />(Subseksyen 13 (1))
            </p>
            <p style={{ textAlign: "center", marginBottom: "0.8em" }}>
              DI DALAM MAHKAMAH RENDAH SYARIAH<br />
              DI DAERAH BALING<br />DI NEGERI KEDAH DARUL AMAN
            </p>
            <p style={{ textAlign: "center", marginBottom: "1em" }}>
              Kes Mal No: {data.kes_no || "…………………………..……………"}
            </p>

            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1em" }}>
              <tbody>
                <tr>
                  <td>{data.nama_pemohon}</td>
                  <td style={{ textAlign: "right" }}>PEMOHON</td>
                </tr>
                <tr>
                  <td style={{ paddingBottom: "0.8em" }}>(NO. K/P: {data.kp_pemohon})</td>
                  <td></td>
                </tr>
              </tbody>
            </table>

            <p style={{ textAlign: "center", fontWeight: "bold", marginBottom: "0.2em" }}>PERMOHONAN</p>
            <p style={{ textAlign: "center", fontWeight: "bold", marginBottom: "1em" }}>(AD LITEM)</p>

            <p style={{ marginBottom: "0.6em" }}>
              <strong>Kepada:</strong>  Yang Arif Hakim<br />
              <span style={{ paddingLeft: "4.5em" }}>Mahkamah Rendah Syariah Baling</span>
            </p>

            <p style={{ textAlign: "justify", marginBottom: "0.8em" }}>
              <strong>Ambil perhatian</strong> bahawa {data.nama_pemohon} (NO. K/P: {data.kp_pemohon}) Pemohon yang dinamakan di atas akan memohon kepada Mahkamah Rendah Syariah Baling pada hari ………… pada…………. haribulan ……… Tahun 2026, pukul ……….. pagi/petang untuk mendapatkan suatu perintah bahawa:-
            </p>

            <div style={{ marginLeft: 16 }}>
              <div style={{ display: "flex", gap: 12, marginBottom: "0.6em", textAlign: "justify" as const }}>
                <span style={{ minWidth: 20 }}>i.</span>
                <span>
                  Mahkamah melantik Pemohon sebagai penjaga Ad Litem bagi <strong>{data.bilangan_anak} orang</strong> anak yang bernama seperti berikut:
                  <div style={{ marginTop: "0.4em", marginLeft: 16 }}>
                    {anak.map((a, i) => (
                      <div key={i}>{i + 1}. {a.nama}    {a.no_sijil}</div>
                    ))}
                  </div>
                </span>
              </div>
              <div style={{ display: "flex", gap: 12, textAlign: "justify" as const }}>
                <span style={{ minWidth: 20 }}>ii.</span>
                <span>
                  Pemohon diberi kebenaran untuk bertindak bagi anak-anak tersebut dalam tuntutan nafkah anak menurut <strong>Seksyen 24</strong> Enakmen Tatacara <em>Mal</em> Mahkamah Syariah (Kedah Darul Aman) 2014,
                </span>
              </div>
            </div>

            <p style={{ marginTop: "0.8em", marginBottom: "1.5em" }}>atas alasan yang dinyatakan dalam afidavit yang dilampirkan.</p>

            <p style={{ textAlign: "right", marginBottom: "0.3em" }}>…………...……………</p>
            <p style={{ textAlign: "right", fontStyle: "italic", marginBottom: "1.5em" }}>Pemohon</p>

            <p style={{ margin: 0 }}>
              <strong><em>PERMOHONAN</em></strong>{" "}
              <em>ini difailkan oleh Pemohon, {data.nama_pemohon} yang beralamat di {data.alamat_pemohon}</em>
            </p>
          </div>

          <PageBreak label="BORANG MS 26" />

          {/* ── PAGE 2-3: MS 26 ── */}
          <div style={{ marginBottom: 32 }}>
            <p style={{ textAlign: "center", fontWeight: "bold", marginBottom: "0.8em" }}>BORANG MS 26</p>
            <p style={{ textAlign: "center", marginBottom: "0.3em" }}>
              ENAKMEN TATACARA <em>MAL</em> MAHKAMAH SYARIAH<br />
              (KEDAH DARUL AMAN) 2014<br />(Subseksyen 113(1))
            </p>
            <p style={{ textAlign: "center", marginBottom: "0.8em" }}>
              DI DALAM MAHKAMAH RENDAH SYARIAH<br />
              DI DAERAH BALING<br />DI NEGERI KEDAH DARUL AMAN
            </p>
            <p style={{ textAlign: "center", marginBottom: "1em" }}>
              KES MAL NO: {data.kes_no || "…………………………………………"}
            </p>

            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1.2em" }}>
              <tbody>
                <tr><td>{data.nama_pemohon}</td><td style={{ textAlign: "right" }}>PEMOHON</td></tr>
                <tr><td style={{ paddingBottom: "0.5em" }}>(NO. K/P: {data.kp_pemohon})</td><td></td></tr>
              </tbody>
            </table>

            <p style={{ textAlign: "center", fontWeight: "bold", textDecoration: "underline", marginBottom: "1em" }}>AFIDAVIT PERMOHONAN</p>

            <p style={{ textAlign: "justify", marginBottom: "0.8em" }}>
              Bahawa saya, {data.nama_pemohon} (NO. K/P: {data.kp_pemohon}) yang beralamat di <em>{data.alamat_pemohon}</em> bersumpah dan menyatakan seperti yang berikut:
            </p>

            {[
              <>
                Saya Pemohon dalam kes ini, {data.nama_pemohon} (NO. K/P: {data.kp_pemohon}) yang beralamat di <em>{data.alamat_pemohon}</em><br />
                <em>[Sesalinan Kad Pengenalan Pemohon ditandakan sebagai Ekshibit A-1]</em>
              </>,
              <>
                <em>Saya telah berkahwin pada <em>{data.tarikh_nikah || "…………………"}</em> dan telah bercerai pada <em>{data.tarikh_cerai || "…………………"}</em> di dalam <em>{data.tempat_cerai || "…………………"}</em>.</em><br />
                <em>[Sesalinan Surat Perakuan Cerai Pemohon disertakan sebagai Ekshibit A-2]</em>
              </>,
              <>
                <em>Sepanjang tempoh perkahwinan, saya telah dikurniakan <em>{data.bilangan_anak} orang anak</em> yang bernama <em>{anak.map(a => a.nama).join(", ")}</em>, (selepas ini disebut sebagai "anak tersebut").</em><br />
                <em>[Sesalinan sijil kelahiran anak disertakan (secara kolektif) &amp; ditandakan sebagai Ekshibit A-3]</em>
              </>,
              <>
                Oleh yang demikian, saya selaku ibu kandung memohon kepada Mahkamah Yang Mulia ini untuk meluluskan pelantikan saya sebagai Penjaga Ad Litem yang sah ke atas anak-anak tersebut bagi prosiding Tuntutan Nafkah Anak berdasarkan peruntukan <strong>Seksyen 24 Enakmen Tatacara <em>Mal</em> Mahkamah Syariah (Kedah Darul Aman) 2014.</strong>
              </>,
            ].map((content, i) => (
              <div key={i} style={{ display: "flex", gap: 12, marginBottom: "0.8em", textAlign: "justify" as const }}>
                <span style={{ minWidth: 20 }}>{i + 1}.</span>
                <span>{content}</span>
              </div>
            ))}

            <div style={{ marginTop: "1em" }}>
              <div>Diangkat sumpah pada ..… haribulan ….. 2026]</div>
              <div>Di Mahkamah Rendah Syariah Baling           ]</div>
              <div>Oleh <em>{data.nama_pemohon}</em>                       ]</div>
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "0.8em" }}>
              <div style={{ textAlign: "right" }}>
                <div>.......................................</div>
                <div><em>Tandatangan</em></div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "center", margin: "1.5em 0 0.5em" }}>
              <div style={{ textAlign: "left" }}>
                <div>Di hadapan saya,</div>
                <div style={{ fontSize: "2em", lineHeight: 1, color: "#555", marginLeft: 60 }}>&#125;</div>
              </div>
            </div>

            <div style={{ textAlign: "right", marginBottom: "1.5em" }}>
              <div>.........................................</div>
              <div><em>Hakim / Pendaftar</em></div>
            </div>

            <p style={{ margin: 0 }}>
              <strong><em>AFIDAVIT</em></strong>{" "}
              <em>ini difailkan oleh Pemohon, {data.nama_pemohon} yang beralamat di {data.alamat_pemohon}</em>
            </p>
          </div>

          <PageBreak label="BORANG MS 27" />

          {/* ── PAGE 4: MS 27 ── */}
          <div>
            <p style={{ textAlign: "center", fontWeight: "bold", marginBottom: "0.8em" }}>BORANG MS 27</p>
            <p style={{ textAlign: "center", marginBottom: "0.3em" }}>
              ENAKMEN TATACARA MAL MAHKAMAH SYARIAH<br />
              (KEDAH DARUL AMAN) 2014
            </p>
            <p style={{ textAlign: "center", marginBottom: "0.8em" }}>(Subseksyen 114(2))</p>
            <p style={{ textAlign: "center", marginBottom: "0.8em" }}>
              DI DALAM MAHKAMAH RENDAH SYARIAH<br />
              DI DAERAH BALING<br />DI NEGERI KEDAH DARUL AMAN
            </p>
            <p style={{ textAlign: "center", marginBottom: "1.5em" }}>
              KES MAL NO: {data.kes_no || "…………………………………………"}
            </p>

            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1.5em" }}>
              <tbody>
                <tr><td>{data.nama_pemohon}</td><td style={{ textAlign: "right" }}>PEMOHON</td></tr>
                <tr><td>(NO. K/P: {data.kp_pemohon})</td><td></td></tr>
              </tbody>
            </table>

            <p style={{ textAlign: "center", fontWeight: "bold", textDecoration: "underline", marginBottom: "1.5em" }}>PENGENALPASTIAN EKSHIBIT</p>

            <p style={{ textAlign: "justify", marginBottom: "0.6em" }}>
              Ini ialah ekshibit bertanda ............................"  A-........."........................ yang disebut
            </p>
            <p style={{ textAlign: "justify", marginBottom: "0.6em" }}>
              dalam afidavit <em>{data.nama_pemohon}</em> yang diangkat sumpah di hadapan saya pada
            </p>
            <p style={{ marginBottom: "3em" }}>………..... haribulan ….....… 2026.</p>

            <div style={{ textAlign: "right" }}>
              <div>.......................................</div>
              <div><em>Hakim/Pendaftar</em></div>
            </div>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <button onClick={handleDownload} disabled={generating} className="btn-gold"
            style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "1rem", padding: "13px 36px", opacity: generating ? 0.7 : 1 }}>
            {generating ? "⏳ Menjana PDF..." : "⬇ Muat Turun PDF (MS 3 + MS 26 + MS 27)"}
          </button>
        </div>
      </div>
    </Layout>
  );
}

function PageBreak({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "24px 0", color: "#9ca3af", fontSize: "10px" }}>
      <div style={{ flex: 1, height: 1, backgroundColor: "#e5e7eb" }} />
      <span style={{ letterSpacing: "0.05em", textTransform: "uppercase" as const, fontFamily: "'Source Sans 3', sans-serif" }}>Muka Surat Baru — {label}</span>
      <div style={{ flex: 1, height: 1, backgroundColor: "#e5e7eb" }} />
    </div>
  );
}

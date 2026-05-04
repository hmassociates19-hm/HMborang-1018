import { useEffect, useState, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import Layout from "../components/Layout";
import { generateBorangPDF, type BorangData } from "../utils/generateBorangPDF";

// ── Editable field ────────────────────────────────────────
function EF({
  val, edit, onSave, style = {}, block = false,
}: {
  val: string; edit: boolean; onSave: (v: string) => void;
  style?: React.CSSProperties; block?: boolean;
}) {
  if (!edit) return <span style={style}>{val}</span>;
  return (
    <span
      contentEditable
      suppressContentEditableWarning
      onBlur={e => onSave(e.currentTarget.innerText)}
      style={{
        ...style,
        outline: "2px solid #c8a84b",
        borderRadius: 3,
        padding: "1px 4px",
        backgroundColor: "#fffbf0",
        cursor: "text",
        display: block ? "block" : "inline",
        minWidth: 40,
        whiteSpace: "pre-wrap",
      }}
    >{val}</span>
  );
}

export default function PratontonPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [data, setData] = useState<BorangData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  useEffect(() => {
    fetch(`/api/borang/${id}`)
      .then(r => { if (!r.ok) throw new Error("Rekod tidak dijumpai"); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [id]);

  const upd = useCallback((field: keyof BorangData) => (val: string) => {
    setData(prev => prev ? { ...prev, [field]: val } : prev);
  }, []);

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    try {
      await fetch(`/api/borang/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      setSaveMsg("✓ Disimpan");
      setTimeout(() => setSaveMsg(""), 2500);
      setEditMode(false);
    } catch { setSaveMsg("✗ Gagal simpan"); }
    finally { setSaving(false); }
  };

  const handleDownload = () => {
    if (!data) return;
    setGenerating(true);
    setTimeout(() => { generateBorangPDF(data); setGenerating(false); }, 100);
  };

  if (loading) return <Layout><div style={{ textAlign: "center", padding: 80 }}><span style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280" }}>⏳ Memuatkan...</span></div></Layout>;
  if (error || !data) return <Layout><div style={{ textAlign: "center", padding: 80 }}><p style={{ color: "#dc2626" }}>❌ {error || "Rekod tidak dijumpai"}</p><button className="btn-navy" onClick={() => navigate("/rekod")} style={{ marginTop: 16 }}>Kembali</button></div></Layout>;

  const e = editMode;

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "36px 24px 60px" }}>

        {/* Top bar */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
          <div>
            <button onClick={() => navigate("/rekod")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem", padding: 0, marginBottom: 8 }}>← Kembali ke Rekod</button>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.7rem", fontWeight: 700, marginBottom: 4 }}>Pratonton Borang</h1>
            <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem" }}>MS 3 · MS 26 · MS 27 | ID: #{id}</p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            {saveMsg && <span style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.88rem", color: saveMsg.startsWith("✓") ? "#16a34a" : "#dc2626" }}>{saveMsg}</span>}
            {editMode ? (
              <>
                <button onClick={() => setEditMode(false)} style={{ fontFamily: "'Source Sans 3', sans-serif", background: "none", border: "1px solid #d1d5db", borderRadius: 6, padding: "8px 16px", cursor: "pointer", color: "#6b7280", fontSize: "0.88rem" }}>Batal</button>
                <button onClick={handleSave} disabled={saving} className="btn-gold" style={{ fontFamily: "'Source Sans 3', sans-serif" }}>{saving ? "⏳ Menyimpan..." : "💾 Simpan"}</button>
              </>
            ) : (
              <button onClick={() => setEditMode(true)} className="btn-navy" style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.88rem", padding: "8px 16px" }}>✏️ Edit</button>
            )}
            <button onClick={handleDownload} disabled={generating} className="btn-gold" style={{ fontFamily: "'Source Sans 3', sans-serif", opacity: generating ? 0.7 : 1 }}>
              {generating ? "⏳ Menjana..." : "⬇ Muat Turun PDF"}
            </button>
          </div>
        </div>

        {editMode && (
          <div style={{ backgroundColor: "#fffbf0", border: "1px solid #c8a84b", borderRadius: 6, padding: "10px 16px", marginBottom: 16, fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.85rem", color: "#92400e" }}>
            ✏️ <strong>Mod Edit Aktif</strong> — Klik mana-mana teks untuk mengedit. Tekan <strong>Simpan</strong> apabila selesai.
          </div>
        )}

        {/* A4 Preview */}
        <div style={{ backgroundColor: "#ffffff", boxShadow: "0 4px 20px rgba(0,0,0,0.12)", borderRadius: 4, padding: "40px 48px", fontFamily: "Arial, Helvetica, sans-serif", fontSize: 11.5, lineHeight: 1.65, color: "#1a1a1a" }}>

          {/* ── BORANG MS 3 ── */}
          <div style={{ marginBottom: 32 }}>
            <p style={{ textAlign: "center", fontWeight: "bold", fontSize: 13, marginBottom: 6 }}>BORANG MS 3</p>
            <p style={{ textAlign: "center", marginBottom: 4 }}>ENAKMEN TATACARA <em>MAL</em> MAHKAMAH SYARIAH<br />(KEDAH DARUL AMAN) 2014<br />(Subseksyen 13(1))</p>
            <p style={{ textAlign: "center", marginBottom: 10 }}>DI DALAM MAHKAMAH RENDAH SYARIAH<br />DI DAERAH BALING<br />DI NEGERI KEDAH DARUL AMAN</p>
            <p style={{ textAlign: "center", marginBottom: 14 }}>Kes Mal No.: <EF val={data.kes_no || "………………………………………………………"} edit={e} onSave={upd("kes_no")} /></p>

            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 10 }}>
              <tbody>
                <tr>
                  <td><EF val={data.nama_pemohon} edit={e} onSave={upd("nama_pemohon")} /></td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>PLAINTIF</td>
                </tr>
                <tr>
                  <td style={{ paddingBottom: 10 }}>(NO. K/P: <EF val={data.kp_pemohon} edit={e} onSave={upd("kp_pemohon")} />)</td>
                  <td style={{ textAlign: "right", paddingBottom: 10 }}>PEMOHON</td>
                </tr>
              </tbody>
            </table>
            <p style={{ textAlign: "center", marginBottom: 8 }}>ANTARA</p>
            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 14 }}>
              <tbody>
                <tr>
                  <td><EF val={data.nama_responden} edit={e} onSave={upd("nama_responden")} /></td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>DEFENDAN</td>
                </tr>
                <tr>
                  <td>(NO. K/P: <EF val={data.kp_responden} edit={e} onSave={upd("kp_responden")} />)</td>
                  <td style={{ textAlign: "right" }}>RESPONDEN</td>
                </tr>
              </tbody>
            </table>
            <p style={{ textAlign: "center", marginBottom: 8 }}>DAN</p>

            <p style={{ textAlign: "center", fontWeight: "bold", marginBottom: 12 }}>PERMOHONAN</p>

            <p style={{ textAlign: "justify", marginBottom: 10 }}>
              Kepada <EF val={data.nama_responden} edit={e} onSave={upd("nama_responden")} /> (NO. K/P: <EF val={data.kp_responden} edit={e} onSave={upd("kp_responden")} />) (Responden yang dinamakan di atas) yang beralamat di <EF val={data.alamat_responden} edit={e} onSave={upd("alamat_responden")} />
            </p>

            <p style={{ textAlign: "justify", marginBottom: 10 }}>
              <strong>Ambil perhatian</strong> bahawa <EF val={data.nama_pemohon} edit={e} onSave={upd("nama_pemohon")} /> (NO. K/P: <EF val={data.kp_pemohon} edit={e} onSave={upd("kp_pemohon")} />) Pemohon yang dinamakan di atas akan memohon kepada Mahkamah Rendah Syariah Baling pada hari …………. Pada …………. Haribulan ………. Tahun 20..... pukul ……… pagi/petang untuk mendapatkan suatu perintah bahawa:
            </p>

            <div style={{ marginLeft: 24, marginBottom: 10 }}>
              <div style={{ display: "flex", gap: 10, marginBottom: 6 }}>
                <span style={{ minWidth: 20 }}>i.</span>
                <span style={{ textAlign: "justify", flex: 1 }}>Kebenaran untuk bercerai menurut peruntukan <strong>Seksyen 47</strong> Enakmen Undang-Undang Keluarga Islam (Kedah Darul Aman) 2008, dan;</span>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <span style={{ minWidth: 20 }}>ii.</span>
                <span>Apa-apa perintah yang difikirkan patut dan wajar oleh Mahkamah ini.</span>
              </div>
            </div>

            <p style={{ fontStyle: "italic", marginBottom: 20 }}>Atas alasan yang dilampirkan di dalam afidavit yang dilampirkan.</p>

            <p style={{ textAlign: "center", marginBottom: 4 }}>.......................................................</p>
            <p style={{ textAlign: "center", fontStyle: "italic", marginBottom: 24 }}>Pemohon / (Peguam Syarie bagi Pemohon)</p>

            <p style={{ fontStyle: "italic", fontSize: 11 }}>
              <strong><em>Permohonan</em></strong> ini difailkan oleh Pemohon <EF val={data.nama_pemohon_filing} edit={e} onSave={upd("nama_pemohon_filing")} /> yang beralamat di <EF val={data.alamat_pemohon} edit={e} onSave={upd("alamat_pemohon")} />
            </p>
          </div>

          <PageBreak label="BORANG MS 26" />

          {/* ── BORANG MS 26 ── */}
          <div style={{ marginBottom: 32 }}>
            <p style={{ textAlign: "center", fontWeight: "bold", fontSize: 13, marginBottom: 6 }}>BORANG MS 26</p>
            <p style={{ textAlign: "center", marginBottom: 4 }}>ENAKMEN TATACARA <em>MAL</em> MAHKAMAH SYARIAH<br />(KEDAH DARUL AMAN) 2014<br />(Subseksyen 113(1))</p>
            <p style={{ textAlign: "center", marginBottom: 10 }}>DI DALAM MAHKAMAH RENDAH SYARIAH<br />DI DAERAH BALING<br />DI NEGERI KEDAH DARUL AMAN</p>
            <p style={{ textAlign: "center", marginBottom: 14 }}>KES MAL NO: <EF val={data.kes_no || "………………………………………………………"} edit={e} onSave={upd("kes_no")} /></p>

            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 14 }}>
              <tbody>
                <tr>
                  <td><EF val={data.nama_pemohon} edit={e} onSave={upd("nama_pemohon")} /></td>
                  <td style={{ textAlign: "right" }}>PLAINTIF</td>
                </tr>
                <tr>
                  <td style={{ paddingBottom: 8 }}>(NO. K/P: <EF val={data.kp_pemohon} edit={e} onSave={upd("kp_pemohon")} />)</td>
                  <td style={{ textAlign: "right", paddingBottom: 8 }}>PEMOHON</td>
                </tr>
                <tr><td colSpan={2}><div style={{ textAlign: "center", margin: "4px 0" }}>ANTARA</div></td></tr>
                <tr>
                  <td><EF val={data.nama_responden} edit={e} onSave={upd("nama_responden")} /></td>
                  <td style={{ textAlign: "right" }}>DEFENDAN</td>
                </tr>
                <tr>
                  <td style={{ paddingBottom: 8 }}>(NO. K/P: <EF val={data.kp_responden} edit={e} onSave={upd("kp_responden")} />)</td>
                  <td style={{ textAlign: "right", paddingBottom: 8 }}>RESPONDEN</td>
                </tr>
                <tr><td colSpan={2}><div style={{ textAlign: "center", margin: "4px 0" }}>DAN</div></td></tr>
              </tbody>
            </table>

            <p style={{ textAlign: "center", fontWeight: "bold", textDecoration: "underline", marginBottom: 14 }}>AFIDAVIT PERMOHONAN</p>

            <p style={{ textAlign: "justify", marginBottom: 10 }}>
              Bahawa saya <EF val={data.nama_pemohon} edit={e} onSave={upd("nama_pemohon")} /> (NO. K/P: <EF val={data.kp_pemohon} edit={e} onSave={upd("kp_pemohon")} />) yang beralamat di <EF val={data.alamat_pemohon} edit={e} onSave={upd("alamat_pemohon")} /> bersumpah dan menyatakan seperti berikut:-
            </p>

            {[
              { n: "1.", body: <>Saya, <EF val={data.nama_pemohon} edit={e} onSave={upd("nama_pemohon")} /> (NO. K/P: <EF val={data.kp_pemohon} edit={e} onSave={upd("kp_pemohon")} />) yang beralamat di <EF val={data.alamat_pemohon} edit={e} onSave={upd("alamat_pemohon")} /> adalah isteri / suami kepada Responden.<br /><em>[Sesalinan Kad Pengenalan Pemohon disertakan dan ditanda sebagai ekshibit "....... - 1"]</em></> },
              { n: "2.", body: <>Responden, <EF val={data.nama_responden} edit={e} onSave={upd("nama_responden")} /> (NO. K/P: <EF val={data.kp_responden} edit={e} onSave={upd("kp_responden")} />) yang beralamat di <EF val={data.alamat_responden} edit={e} onSave={upd("alamat_responden")} /> merupakan isteri / suami kepada Pemohon.</> },
              { n: "3.", body: <>Saya dan Responden telah bernikah pada <EF val={data.tarikh_nikah || "………………"} edit={e} onSave={upd("tarikh_nikah")} /> di <EF val={data.alamat_nikah || "………………………"} edit={e} onSave={upd("alamat_nikah")} />.<br /><em>[Sesalinan Surat Perakuan Nikah disertakan dan ditanda sebagai ekshibit "....... - 2"]</em></> },
              { n: "4.", body: <>{data.ada_anak === "ada" ? "Sepanjang tempoh perkahwinan tersebut, saya dan Responden telah dikurniakan cahaya mata." : "Sepanjang tempoh perkahwinan tersebut, saya dan Responden tidak dikurniakan cahaya mata."}</> },
              { n: "5.", body: <>Walaubagaimanapun, sejak akhir-akhir ini kehidupan rumahtangga pihak-pihak tiada lagi persefahaman sebagai suami isteri dan tiada lagi mahabbah di dalam perhubungan tersebut.</> },
              { n: "6.", body: <>Bahawa saya memohon penceraian ini atas alasan tiada lagi persefahaman dan kasih sayang dalam rumahtangga.</> },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", gap: 12, marginBottom: 10 }}>
                <span style={{ minWidth: 24, fontWeight: 600 }}>{item.n}</span>
                <span style={{ textAlign: "justify", flex: 1 }}>{item.body}</span>
              </div>
            ))}

            <div style={{ display: "flex", gap: 12, marginBottom: 14 }}>
              <span style={{ minWidth: 24, fontWeight: 600 }}>7.</span>
              <div style={{ flex: 1 }}>
                <p style={{ textAlign: "justify", marginBottom: 8 }}>Oleh yang demikian, saya memohon kepada Mahkamah Yang Mulia ini untuk mendapatkan suatu perintah seperti berikut:</p>
                <div style={{ marginLeft: 16 }}>
                  {[
                    { r: "i.", t: "Kebenaran untuk bercerai menurut Seksyen 47 Enakmen Undang-Undang Keluarga Islam (Kedah Darul Aman) 2008;" },
                    { r: "ii.", t: "Kebenaran untuk mendaftarkan perceraian tersebut; dan" },
                    { r: "iii.", t: "Apa-apa perintah atau relif lain yang difikirkan perlu dan adil oleh Mahkamah ini." },
                  ].map((s, i) => (
                    <div key={i} style={{ display: "flex", gap: 10, marginBottom: 4 }}>
                      <span style={{ minWidth: 28 }}>{s.r}</span><span>{s.t}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: 14 }}>
              <div>Diangkat sumpah pada ………. Haribulan ………… 20........</div>
              <div>Di Mahkamah Rendah Syariah di Baling</div>
              <div>Oleh <EF val={data.nama_pemohon} edit={e} onSave={upd("nama_pemohon")} /></div>
            </div>

            <p style={{ textAlign: "center", marginBottom: 2 }}>.......................................................</p>
            <p style={{ textAlign: "center", fontStyle: "italic", marginBottom: 20 }}>Tandatangan</p>

            <p style={{ marginBottom: 10 }}>Di hadapan saya,</p>

            <p style={{ textAlign: "center", marginBottom: 2 }}>.......................................................</p>
            <p style={{ textAlign: "center", fontStyle: "italic", marginBottom: 20 }}>Hakim / Pendaftar</p>

            <p style={{ fontStyle: "italic", fontSize: 11 }}>
              <strong><em>Afidavit Permohonan</em></strong> ini difailkan oleh Pemohon <EF val={data.nama_pemohon_filing} edit={e} onSave={upd("nama_pemohon_filing")} /> yang beralamat di <EF val={data.alamat_pemohon} edit={e} onSave={upd("alamat_pemohon")} />
            </p>
          </div>

          <PageBreak label="BORANG MS 27" />

          {/* ── BORANG MS 27 ── */}
          <div>
            <p style={{ textAlign: "center", fontWeight: "bold", fontSize: 13, marginBottom: 6 }}>BORANG MS 27</p>
            <p style={{ textAlign: "center", marginBottom: 4 }}>ENAKMEN TATACARA MAL MAHKAMAH SYARIAH<br />(KEDAH DARUL AMAN) 2014<br />(Subseksyen 114(2))</p>
            <p style={{ textAlign: "center", marginBottom: 10 }}>DI DALAM MAHKAMAH RENDAH SYARIAH<br />DI DAERAH BALING<br />DI NEGERI KEDAH DARUL AMAN</p>
            <p style={{ textAlign: "center", marginBottom: 14 }}>KES MAL NO: <EF val={data.kes_no || "………………………………………………………"} edit={e} onSave={upd("kes_no")} /></p>

            <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: 18 }}>
              <tbody>
                <tr>
                  <td><EF val={data.nama_pemohon} edit={e} onSave={upd("nama_pemohon")} /></td>
                  <td style={{ textAlign: "right" }}>PLAINTIF</td>
                </tr>
                <tr>
                  <td style={{ paddingBottom: 8 }}>(NO. K/P: <EF val={data.kp_pemohon} edit={e} onSave={upd("kp_pemohon")} />)</td>
                  <td style={{ textAlign: "right", paddingBottom: 8 }}>PEMOHON</td>
                </tr>
                <tr><td colSpan={2}><div style={{ textAlign: "center", margin: "4px 0" }}>ANTARA</div></td></tr>
                <tr>
                  <td><EF val={data.nama_responden} edit={e} onSave={upd("nama_responden")} /></td>
                  <td style={{ textAlign: "right" }}>DEFENDAN</td>
                </tr>
                <tr>
                  <td>(NO. K/P: <EF val={data.kp_responden} edit={e} onSave={upd("kp_responden")} />)</td>
                  <td style={{ textAlign: "right" }}>RESPONDEN</td>
                </tr>
                <tr><td colSpan={2}><div style={{ textAlign: "center", margin: "4px 0" }}>DAN</div></td></tr>
              </tbody>
            </table>

            <p style={{ textAlign: "center", fontWeight: "bold", textDecoration: "underline", marginBottom: 20 }}>PENGENALPASTIAN EKSHIBIT</p>

            <p style={{ textAlign: "center", marginBottom: 40 }}>
              Ini ialah ekshibit bertanda sebagai "……..-.………." yang disebut dalam afidavit <EF val={data.nama_pemohon} edit={e} onSave={upd("nama_pemohon")} /> yang diangkat sumpah di hadapan saya pada ……………........haribulan…………..20……….
            </p>

            <p style={{ textAlign: "center", marginBottom: 2 }}>.......................................................</p>
            <p style={{ textAlign: "center", fontStyle: "italic" }}>Hakim / Pendaftar</p>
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
    <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "24px 0", color: "#9ca3af", fontSize: 10 }}>
      <div style={{ flex: 1, height: 1, backgroundColor: "#e5e7eb" }} />
      <span style={{ fontFamily: "'Source Sans 3', sans-serif", letterSpacing: "0.05em", textTransform: "uppercase" }}>Muka Surat Baru — {label}</span>
      <div style={{ flex: 1, height: 1, backgroundColor: "#e5e7eb" }} />
    </div>
  );
}

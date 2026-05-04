import { useEffect, useState, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import Layout from "../components/Layout";
import { generateMs2PDF, type Ms2Data } from "../utils/generateMs2PDF";

function EF({ val, edit, onSave, style = {} }: { val: string; edit: boolean; onSave: (v: string) => void; style?: React.CSSProperties }) {
  if (!edit) return <span style={style}>{val}</span>;
  return (
    <span contentEditable suppressContentEditableWarning onBlur={e => onSave(e.currentTarget.innerText)}
      style={{ ...style, outline: "2px solid #c8a84b", borderRadius: 3, padding: "1px 4px", backgroundColor: "#fffbf0", cursor: "text", display: "inline", minWidth: 30, whiteSpace: "pre-wrap" }}>
      {val}
    </span>
  );
}

export default function PratontonMs2Page() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [data, setData] = useState<Ms2Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState("");

  useEffect(() => {
    fetch(`/api/ms2/${id}`)
      .then(r => { if (!r.ok) throw new Error("Rekod tidak dijumpai"); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [id]);

  const upd = useCallback((field: keyof Ms2Data) => (val: string) => {
    setData(prev => prev ? { ...prev, [field]: val } : prev);
  }, []);

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    try {
      await fetch(`/api/ms2/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      setSaveMsg("✓ Disimpan"); setTimeout(() => setSaveMsg(""), 2500); setEditMode(false);
    } catch { setSaveMsg("✗ Gagal simpan"); }
    finally { setSaving(false); }
  };

  const handleDownload = () => {
    if (!data) return;
    setGenerating(true);
    setTimeout(() => { generateMs2PDF(data); setGenerating(false); }, 100);
  };

  if (loading) return <Layout><div style={{ textAlign: "center", padding: 80 }}><span style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280" }}>⏳ Memuatkan...</span></div></Layout>;
  if (error || !data) return <Layout><div style={{ textAlign: "center", padding: 80 }}><p style={{ color: "#dc2626" }}>❌ {error || "Rekod tidak dijumpai"}</p><button className="btn-navy" onClick={() => navigate("/rekod-ms2")} style={{ marginTop: 16 }}>Kembali</button></div></Layout>;

  const e = editMode;

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "36px 24px 60px" }}>

        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 20 }}>
          <div>
            <button onClick={() => navigate("/rekod-ms2")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem", padding: 0, marginBottom: 8 }}>← Kembali ke Rekod</button>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.7rem", fontWeight: 700, marginBottom: 4 }}>Pratonton Borang MS 2</h1>
            <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem" }}>Saman · Subseksyen 8(a) · ID: #{id}</p>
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

        <div style={{ backgroundColor: "#ffffff", boxShadow: "0 4px 20px rgba(0,0,0,0.12)", borderRadius: 4, padding: "48px 56px 56px", fontFamily: "Arial, Helvetica, sans-serif", fontSize: "11.5px", lineHeight: 1.55, color: "#111", maxWidth: 780, margin: "0 auto" }}>

          <p style={{ textAlign: "center", fontWeight: "bold", marginBottom: "0.9em" }}>BORANG MS 2</p>
          <p style={{ textAlign: "center", marginBottom: "0.3em" }}>ENAKMEN TATACARA <em>MAL</em> MAHKAMAH SYARIAH<br />(KEDAH DARUL AMAN) 2014<br />(Subseksyen 8(a))</p>
          <p style={{ textAlign: "center", fontWeight: "bold", margin: "0.9em 0" }}>SAMAN</p>
          <p style={{ textAlign: "center", marginBottom: "0.9em" }}>DI DALAM MAHKAMAH RENDAH SYARIAH<br />DI DAERAH BALING<br />DI NEGERI KEDAH DARUL AMAN</p>
          <p style={{ textAlign: "center", marginBottom: "0.9em" }}>Kes Mal No.: <EF val={data.kes_no || "................................................................"} edit={e} onSave={upd("kes_no")} /></p>

          <p style={{ textAlign: "center", marginBottom: "0.6em" }}>ANTARA</p>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "0.5em" }}>
            <tbody>
              <tr>
                <td style={{ paddingBottom: 2 }}><EF val={data.nama_pemohon} edit={e} onSave={upd("nama_pemohon")} /></td>
                <td style={{ textAlign: "right", paddingBottom: 2, whiteSpace: "nowrap" }}>PLAINTIF</td>
              </tr>
              <tr>
                <td style={{ paddingBottom: "0.8em" }}>(NO. K/P: <EF val={data.kp_pemohon} edit={e} onSave={upd("kp_pemohon")} />)</td>
                <td style={{ textAlign: "right", paddingBottom: "0.8em" }}>PEMOHON</td>
              </tr>
            </tbody>
          </table>

          <p style={{ textAlign: "center", margin: "0.3em 0 0.6em" }}>DAN</p>

          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1em" }}>
            <tbody>
              <tr>
                <td style={{ paddingBottom: 2 }}><EF val={data.nama_responden} edit={e} onSave={upd("nama_responden")} /></td>
                <td style={{ textAlign: "right", paddingBottom: 2, whiteSpace: "nowrap" }}>DEFENDAN</td>
              </tr>
              <tr>
                <td>(NO. K/P: <EF val={data.kp_responden} edit={e} onSave={upd("kp_responden")} />)</td>
                <td style={{ textAlign: "right" }}>RESPONDEN</td>
              </tr>
            </tbody>
          </table>

          <p style={{ textAlign: "justify", marginBottom: "0.6em" }}>
            Kepada. <strong><EF val={data.nama_responden} edit={e} onSave={upd("nama_responden")} /> : <EF val={data.kp_responden} edit={e} onSave={upd("kp_responden")} />)</strong>
            {" "}<em>(Responden yang dinamakan di atas)</em>{" "}yang beralamat di <EF val={data.alamat_responden} edit={e} onSave={upd("alamat_responden")} />
          </p>

          <p style={{ textAlign: "justify", marginBottom: "0.6em" }}>
            <strong><u>ANDA DENGAN INI DISAMAN</u></strong>{" "}supaya hadir sama ada sendiri atau diwakili oleh Peguam Syarie anda di hadapan Mahkamah Rendah Syariah di Baling pada hari_____________ pada__________haribulan _________, 20&nbsp;&nbsp;&nbsp;&nbsp; pukul _________ pagi/petang untuk menjawab suatu tuntutan terhadap anda oleh Plaintif yang dinamakan di atas yang butir-butirnya ada dinyatakan dalam pernyataan tuntutan yang diendorskan di sini.
          </p>

          <p style={{ textAlign: "justify", marginBottom: "0.6em" }}>
            <strong><u>AMBIL PERHATIAN</u></strong>{" "}bahawa jika ingkar hadir di Mahkamah pada hari dan masa yang ditetapkan, Mahkamah boleh terus mendengar dan memutuskan kes tanpa kehadiran anda.
          </p>

          <p style={{ textAlign: "justify", marginBottom: "1em" }}>
            <strong><u>DAN AMBIL PERHATIAN</u></strong>{" "}bahawa jika anda ingin membela diri terhadap tuntutan itu, anda hendaklah menfailkan di Mahkamah ini dan menyampaikan kepada plaintif suatu pembelaan dalam borang yang ditetapkan sebelum tarikh yang tersebut di atas atau hadir di Mahkamah pada tarikh itu.
          </p>

          <p style={{ marginBottom: "1em" }}>Bertarikh pada………. Haribulan……….20.........</p>

          <div style={{ marginBottom: "1.2em" }}>
            <p style={{ paddingLeft: 24 }}>(Meterai)</p>
          </div>

          <p style={{ textAlign: "center", marginBottom: 2 }}>.......................................................</p>
          <p style={{ textAlign: "center", fontStyle: "italic", marginBottom: "2em" }}>Hakim/Pendaftar</p>

          <p style={{ fontStyle: "italic", textAlign: "justify", margin: 0 }}>
            <strong><em>Saman</em></strong>{" "}ini difailkan oleh Pemohon <EF val={data.nama_pemohon_filing} edit={e} onSave={upd("nama_pemohon_filing")} /> yang beralamat di <EF val={data.alamat_pemohon_filing} edit={e} onSave={upd("alamat_pemohon_filing")} />
          </p>
        </div>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <button onClick={handleDownload} disabled={generating} className="btn-gold"
            style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "1rem", padding: "13px 36px", opacity: generating ? 0.7 : 1 }}>
            {generating ? "⏳ Menjana PDF..." : "⬇ Muat Turun PDF Borang MS 2"}
          </button>
        </div>
      </div>
    </Layout>
  );
}

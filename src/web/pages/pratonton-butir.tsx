import { useEffect, useState, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import Layout from "../components/Layout";
import { generateButirPDF, type ButirData } from "../utils/generateButirPDF";

function EF({ val, edit, onSave, style = {} }: {
  val: string; edit: boolean; onSave: (v: string) => void; style?: React.CSSProperties;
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
        display: "inline",
        minWidth: 30,
        whiteSpace: "pre-wrap",
      }}
    >
      {val}
    </span>
  );
}

export default function PratontonButirPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [data, setData] = useState<ButirData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    fetch(`/api/butir/${id}`)
      .then(r => { if (!r.ok) throw new Error("Rekod tidak dijumpai"); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [id]);

  const upd = useCallback((field: keyof ButirData) => (val: string) => {
    setData(prev => prev ? { ...prev, [field]: val } : prev);
  }, []);

  const handleSave = async () => {
    if (!data) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/butir/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Gagal menyimpan");
      setEditMode(false);
      setToast("✓ Disimpan");
      setTimeout(() => setToast(""), 2500);
    } catch {
      setToast("❌ Gagal menyimpan");
      setTimeout(() => setToast(""), 2500);
    } finally {
      setSaving(false);
    }
  };

  const handleDownload = () => {
    if (!data) return;
    setGenerating(true);
    setTimeout(() => { generateButirPDF(data); setGenerating(false); }, 100);
  };

  if (loading) return (
    <Layout>
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <span style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280" }}>⏳ Memuatkan rekod...</span>
      </div>
    </Layout>
  );

  if (error || !data) return (
    <Layout>
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#dc2626" }}>❌ {error || "Rekod tidak dijumpai"}</p>
        <button className="btn-navy" onClick={() => navigate("/rekod-butir")} style={{ marginTop: 16 }}>Kembali ke Rekod</button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div style={{ maxWidth: 860, margin: "0 auto", padding: "36px 24px 60px" }}>

        {/* Toast */}
        {toast && (
          <div style={{
            position: "fixed", top: 24, right: 24, zIndex: 9999,
            background: toast.startsWith("✓") ? "#166534" : "#dc2626",
            color: "#fff", padding: "10px 20px", borderRadius: 8,
            fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.9rem",
            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
          }}>{toast}</div>
        )}

        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 28 }}>
          <div>
            <button onClick={() => navigate("/rekod-butir")} style={{
              background: "none", border: "none", cursor: "pointer",
              fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280",
              fontSize: "0.88rem", padding: 0, marginBottom: 8,
              display: "flex", alignItems: "center", gap: 4,
            }}>← Kembali ke Rekod</button>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.7rem", fontWeight: 700, marginBottom: 4 }}>
              Pratonton Butir Peribadi
            </h1>
            <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem" }}>ID: #{id}</p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <button onClick={() => navigate("/borang-butir")} className="btn-outline"
              style={{ fontFamily: "'Source Sans 3', sans-serif" }}>✍ Borang Baru</button>
            {!editMode ? (
              <>
                <button onClick={() => setEditMode(true)} className="btn-navy"
                  style={{ fontFamily: "'Source Sans 3', sans-serif" }}>✏️ Edit</button>
                <button onClick={handleDownload} disabled={generating} className="btn-gold"
                  style={{ fontFamily: "'Source Sans 3', sans-serif", opacity: generating ? 0.7 : 1 }}>
                  {generating ? "⏳ Menjana..." : "⬇ Muat Turun PDF"}
                </button>
              </>
            ) : (
              <>
                <button onClick={() => { setEditMode(false); }} className="btn-outline"
                  style={{ fontFamily: "'Source Sans 3', sans-serif" }}>Batal</button>
                <button onClick={handleSave} disabled={saving} className="btn-gold"
                  style={{ fontFamily: "'Source Sans 3', sans-serif", opacity: saving ? 0.7 : 1 }}>
                  {saving ? "⏳ Menyimpan..." : "💾 Simpan"}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Edit mode banner */}
        {editMode && (
          <div style={{
            background: "#fef9c3", border: "1px solid #c8a84b", borderRadius: 8,
            padding: "10px 16px", marginBottom: 20,
            fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.88rem", color: "#78350f",
          }}>
            ✏️ Mod Edit Aktif — Klik mana-mana teks untuk mengedit. Tekan Simpan apabila selesai.
          </div>
        )}

        {/* A4 Preview */}
        <div style={{
          backgroundColor: "#ffffff",
          boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
          borderRadius: 4,
          padding: "52px 60px 60px",
          fontFamily: "Arial, Helvetica, sans-serif",
          fontSize: 11.5,
          lineHeight: 1.5,
          color: "#111",
          maxWidth: 740,
          margin: "0 auto",
        }}>

          {/* ── PEMOHON ── */}
          <div>
            <div style={{ textAlign: "center", marginBottom: 22 }}>
              <span style={{ fontWeight: "bold", textDecoration: "underline", fontSize: 12 }}>
                BUTIR PERIBADI PEMOHON / PLAINTIF
              </span>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Arial, Helvetica, sans-serif", fontSize: 11.5 }}>
              <tbody>
                {([
                  ["NAMA", "nama_pemohon"],
                  ["NO. K/P", "kp_pemohon"],
                  ["ALAMAT", "alamat_pemohon"],
                  ["PEKERJAAN", "pekerjaan_pemohon"],
                  ["NO. H/P", "hp_pemohon"],
                  ["NAMA PEGUAM", "nama_peguam_pemohon"],
                  ["ALAMAT\nPEGUAM", "alamat_peguam_pemohon"],
                ] as [string, keyof ButirData][]).map(([label, field]) => (
                  <tr key={field}>
                    <td style={{ paddingBottom: 12, verticalAlign: "top", width: "30%", whiteSpace: "pre-line" }}>{label}</td>
                    <td style={{ paddingBottom: 12, verticalAlign: "top", width: 16, textAlign: "center" }}>:</td>
                    <td style={{ paddingBottom: 12, verticalAlign: "top" }}>
                      <EF
                        val={(data[field] as string) || ""}
                        edit={editMode}
                        onSave={upd(field)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ height: 36 }} />

          {/* ── RESPONDEN ── */}
          <div>
            <div style={{ textAlign: "center", marginBottom: 22 }}>
              <span style={{ fontWeight: "bold", textDecoration: "underline", fontSize: 12 }}>
                BUTIR-BUTIR PERIBADI RESPONDEN / DEFENDAN
              </span>
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Arial, Helvetica, sans-serif", fontSize: 11.5 }}>
              <tbody>
                {([
                  ["NAMA", "nama_responden"],
                  ["NO. K/P", "kp_responden"],
                  ["ALAMAT", "alamat_responden"],
                  ["PEKERJAAN", "pekerjaan_responden"],
                  ["NO. H/P", "hp_responden"],
                  ["NAMA PEGUAM", "nama_peguam_responden"],
                  ["ALAMAT\nPEGUAM", "alamat_peguam_responden"],
                ] as [string, keyof ButirData][]).map(([label, field]) => (
                  <tr key={field}>
                    <td style={{ paddingBottom: 12, verticalAlign: "top", width: "30%", whiteSpace: "pre-line" }}>{label}</td>
                    <td style={{ paddingBottom: 12, verticalAlign: "top", width: 16, textAlign: "center" }}>:</td>
                    <td style={{ paddingBottom: 12, verticalAlign: "top" }}>
                      <EF
                        val={(data[field] as string) || ""}
                        edit={editMode}
                        onSave={upd(field)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div style={{ textAlign: "center", marginTop: 24 }}>
          <button onClick={handleDownload} disabled={generating} className="btn-gold"
            style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "1rem", padding: "13px 36px", opacity: generating ? 0.7 : 1 }}>
            {generating ? "⏳ Menjana PDF..." : "⬇ Muat Turun PDF Butir Peribadi"}
          </button>
        </div>
      </div>
    </Layout>
  );
}

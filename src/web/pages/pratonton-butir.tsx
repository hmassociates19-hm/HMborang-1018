import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import Layout from "../components/Layout";
import { generateButirPDF, type ButirData } from "../utils/generateButirPDF";

export default function PratontonButirPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [data, setData] = useState<ButirData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetch(`/api/butir/${id}`)
      .then(r => { if (!r.ok) throw new Error("Rekod tidak dijumpai"); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [id]);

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
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => navigate("/borang-butir")} className="btn-outline"
              style={{ fontFamily: "'Source Sans 3', sans-serif" }}>✍ Borang Baru</button>
            <button onClick={handleDownload} disabled={generating} className="btn-gold"
              style={{ fontFamily: "'Source Sans 3', sans-serif", opacity: generating ? 0.7 : 1 }}>
              {generating ? "⏳ Menjana..." : "⬇ Muat Turun PDF"}
            </button>
          </div>
        </div>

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
          <PreviewSection
            title="BUTIR PERIBADI PEMOHON / PLAINTIF"
            rows={[
              { label: "NAMA", value: data.nama_pemohon },
              { label: "NO. K/P", value: data.kp_pemohon },
              { label: "ALAMAT", value: data.alamat_pemohon },
              { label: "PEKERJAAN", value: data.pekerjaan_pemohon || "" },
              { label: "NO. H/P", value: data.hp_pemohon || "" },
              { label: "NAMA PEGUAM", value: data.nama_peguam_pemohon || "" },
              { label: "ALAMAT\nPEGUAM", value: data.alamat_peguam_pemohon || "" },
            ]}
          />

          <div style={{ height: 36 }} />

          {/* ── RESPONDEN ── */}
          <PreviewSection
            title="BUTIR-BUTIR PERIBADI RESPONDEN / DEFENDAN"
            rows={[
              { label: "NAMA", value: data.nama_responden },
              { label: "NO. K/P", value: data.kp_responden },
              { label: "ALAMAT", value: data.alamat_responden },
              { label: "PEKERJAAN", value: data.pekerjaan_responden || "" },
              { label: "NO. H/P", value: data.hp_responden || "" },
              { label: "NAMA PEGUAM", value: data.nama_peguam_responden || "" },
              { label: "ALAMAT\nPEGUAM", value: data.alamat_peguam_responden || "" },
            ]}
          />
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

function PreviewSection({ title, rows }: {
  title: string;
  rows: { label: string; value: string }[];
}) {
  // Underlined bold centered title
  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 22 }}>
        <span style={{ fontWeight: "bold", textDecoration: "underline", fontSize: 12 }}>{title}</span>
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "Arial, Helvetica, sans-serif", fontSize: 11.5 }}>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td style={{
                paddingBottom: 12, verticalAlign: "top",
                width: "30%", whiteSpace: "pre-line",
              }}>{r.label}</td>
              <td style={{ paddingBottom: 12, verticalAlign: "top", width: 16, textAlign: "center" }}>:</td>
              <td style={{ paddingBottom: 12, verticalAlign: "top" }}>{r.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

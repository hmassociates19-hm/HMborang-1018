import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import Layout from "../components/Layout";

interface Rekod {
  id: number;
  kes_no: string;
  nama_pemohon: string;
  nama_responden: string;
  kp_pemohon: string;
  kp_responden: string;
  nama_pemohon_filing: string;
  created_at: string;
  status: string;
}

export default function RekodPage() {
  const [, navigate] = useLocation();
  const [rekods, setRekods] = useState<Rekod[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState<number | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const fetchRekods = () => {
    setLoading(true);
    fetch("/api/borang")
      .then((r) => r.json())
      .then((d) => { setRekods(d); setLoading(false); })
      .catch(() => { setError("Gagal memuatkan rekod"); setLoading(false); });
  };

  useEffect(() => { fetchRekods(); }, []);

  const handleDelete = async (id: number) => {
    setDeleting(id);
    try {
      await fetch(`/api/borang/${id}`, { method: "DELETE" });
      setRekods((prev) => prev.filter((r) => r.id !== id));
    } catch {
      setError("Gagal memadam rekod");
    } finally {
      setDeleting(null);
      setConfirmDelete(null);
    }
  };

  const formatDate = (s: string) => {
    if (!s) return "-";
    try {
      const d = new Date(s);
      return d.toLocaleDateString("ms-MY", { day: "2-digit", month: "long", year: "numeric" });
    } catch { return s; }
  };

  return (
    <Layout>
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "40px 24px 60px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.8rem", fontWeight: 700, marginBottom: 4 }}>
              Rekod Borang
            </h1>
            <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem" }}>
              Semua borang yang telah difailkan dalam sistem
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {/* Counter */}
            {!loading && (
              <div style={{
                backgroundColor: "#1a2e5a",
                color: "#c8a84b",
                fontFamily: "'Source Sans 3', sans-serif",
                fontWeight: 700,
                fontSize: "0.9rem",
                padding: "6px 14px",
                borderRadius: 20,
              }}>
                {rekods.length} Rekod
              </div>
            )}
            <button className="btn-gold" onClick={() => navigate("/borang")} style={{ fontFamily: "'Source Sans 3', sans-serif" }}>
              ✍ Borang Baru
            </button>
          </div>
        </div>

        {error && (
          <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 6, padding: "12px 16px", marginBottom: 20 }}>
            <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#dc2626", fontSize: "0.9rem", margin: 0 }}>❌ {error}</p>
          </div>
        )}

        {loading ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280" }}>⏳ Memuatkan...</div>
          </div>
        ) : rekods.length === 0 ? (
          <div style={{
            backgroundColor: "#ffffff",
            border: "1px solid #e8e8e0",
            borderRadius: 8,
            padding: "64px 24px",
            textAlign: "center",
          }}>
            <div style={{ fontSize: 48, marginBottom: 16 }}>📭</div>
            <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.2rem", marginBottom: 8 }}>
              Tiada Rekod Lagi
            </h3>
            <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", marginBottom: 20 }}>
              Belum ada borang yang difailkan. Mulakan dengan mengisi borang baru.
            </p>
            <button className="btn-gold" onClick={() => navigate("/borang")} style={{ fontFamily: "'Source Sans 3', sans-serif" }}>
              ✍ Isi Borang Pertama
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {rekods.map((r) => (
              <div key={r.id} style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e8e8e0",
                borderRadius: 8,
                padding: "20px 24px",
                boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
                position: "relative",
              }}>
                {/* ID badge */}
                <div style={{ position: "absolute", top: 16, right: 20 }}>
                  <span style={{
                    backgroundColor: "#f0f4ff",
                    color: "#1a2e5a",
                    fontFamily: "'Source Sans 3', sans-serif",
                    fontSize: "0.78rem",
                    fontWeight: 700,
                    padding: "3px 10px",
                    borderRadius: 12,
                    border: "1px solid #c7d2fe",
                  }}>#{r.id}</span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 24px", marginBottom: 14 }}>
                  <InfoRow label="Kes Mal No." value={r.kes_no || "—"} />
                  <InfoRow label="Tarikh Fail" value={formatDate(r.created_at)} />
                  <InfoRow label="Pemohon (Plaintif)" value={r.nama_pemohon} />
                  <InfoRow label="Responden (Defendan)" value={r.nama_responden} />
                  <InfoRow label="K/P Pemohon" value={r.kp_pemohon} />
                  <InfoRow label="K/P Responden" value={r.kp_responden} />
                  <InfoRow label="Difailkan Oleh" value={r.nama_pemohon_filing} />
                  <div>
                    <div style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.78rem", fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 2 }}>Status</div>
                    <span style={{
                      backgroundColor: r.status === "Baru" ? "rgba(26,46,90,0.08)" : "rgba(200,168,75,0.12)",
                      color: r.status === "Baru" ? "#1a2e5a" : "#78610a",
                      fontFamily: "'Source Sans 3', sans-serif",
                      fontSize: "0.82rem",
                      fontWeight: 700,
                      padding: "2px 10px",
                      borderRadius: 10,
                    }}>{r.status}</span>
                  </div>
                </div>

                {/* Divider */}
                <div style={{ borderTop: "1px solid #f0f0e8", paddingTop: 14, display: "flex", gap: 10, justifyContent: "flex-end", alignItems: "center" }}>
                  <button
                    onClick={() => navigate(`/pratonton/${r.id}`)}
                    className="btn-navy"
                    style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.87rem", padding: "8px 16px" }}
                  >
                    👁 Pratonton & PDF
                  </button>
                  {confirmDelete === r.id ? (
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.85rem", color: "#dc2626" }}>Padam rekod ini?</span>
                      <button
                        onClick={() => handleDelete(r.id)}
                        disabled={deleting === r.id}
                        style={{
                          backgroundColor: "#dc2626", color: "white",
                          border: "none", borderRadius: 4, padding: "6px 12px",
                          cursor: "pointer", fontSize: "0.82rem", fontWeight: 700,
                          fontFamily: "'Source Sans 3', sans-serif",
                        }}
                      >
                        {deleting === r.id ? "⏳" : "Ya, Padam"}
                      </button>
                      <button
                        onClick={() => setConfirmDelete(null)}
                        style={{
                          background: "none", border: "1px solid #d1d5db", borderRadius: 4, padding: "5px 10px",
                          cursor: "pointer", fontSize: "0.82rem", fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280",
                        }}
                      >Batal</button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setConfirmDelete(r.id)}
                      className="btn-danger"
                      style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.87rem" }}
                    >
                      🗑 Padam
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.78rem", fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.92rem", color: "#1a1a1a", fontWeight: 500 }}>
        {value}
      </div>
    </div>
  );
}

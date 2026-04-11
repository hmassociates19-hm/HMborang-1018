import { useLocation } from "wouter";
import Layout from "../components/Layout";

export default function HomePage() {
  const [, navigate] = useLocation();

  return (
    <Layout>
      {/* Hero */}
      <div style={{
        background: "linear-gradient(135deg, #1a2e5a 0%, #2a4080 50%, #1a2e5a 100%)",
        padding: "72px 24px 80px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Decorative */}
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          backgroundImage: "radial-gradient(circle at 20% 50%, rgba(200,168,75,0.08) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(200,168,75,0.06) 0%, transparent 40%)",
          pointerEvents: "none",
        }} />

        <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center", position: "relative" }}>
          {/* Badge */}
          <div style={{
            display: "inline-block",
            border: "1px solid rgba(200,168,75,0.5)",
            borderRadius: 20,
            padding: "5px 16px",
            marginBottom: 24,
          }}>
            <span style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#c8a84b", fontSize: "0.82rem", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" }}>
              Enakmen Tatacara Mal Mahkamah Syariah (Kedah Darul Aman) 2014
            </span>
          </div>

          <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#ffffff", fontWeight: 700, fontSize: "2.5rem", lineHeight: 1.25, marginBottom: 16 }}>
            Sistem Jana Borang<br />
            <span style={{ color: "#c8a84b" }}>Mahkamah Syariah</span> Baling
          </h1>

          <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#cbd5e1", fontSize: "1.08rem", lineHeight: 1.65, maxWidth: 600, margin: "0 auto 36px" }}>
            Jana dokumen PDF rasmi mahkamah secara automatik — Borang MS 3, MS 26 & MS 27 —
            dalam format 100% mengikut piawaian Mahkamah Rendah Syariah.
          </p>

          <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
            <button className="btn-gold" onClick={() => navigate("/borang")} style={{ fontSize: "1rem", padding: "13px 32px" }}>
              <span>✍</span> Isi Borang MS 3 / MS 26 / MS 27
            </button>
            <button className="btn-outline" onClick={() => navigate("/rekod")} style={{ color: "#ffffff", borderColor: "rgba(255,255,255,0.5)", fontSize: "1rem", padding: "12px 28px" }}>
              <span>📋</span> Lihat Rekod
            </button>
          </div>
        </div>
      </div>

      {/* Gold divider */}
      <div style={{ height: 4, background: "linear-gradient(90deg, #1a2e5a, #c8a84b, #1a2e5a)" }} />

      {/* Features */}
      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "60px 24px" }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.7rem", fontWeight: 700, textAlign: "center", marginBottom: 8 }}>
          Cara Penggunaan
        </h2>
        <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", textAlign: "center", marginBottom: 40, fontSize: "0.95rem" }}>
          Tiga langkah mudah untuk menjana dokumen mahkamah
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 24 }}>
          {[
            {
              icon: "📝",
              step: "01",
              title: "Isi Borang",
              desc: "Masukkan maklumat pihak-pihak — Pemohon, Responden, dan maklumat peguam/firma.",
              color: "#1a2e5a",
            },
            {
              icon: "📄",
              step: "02",
              title: "Jana PDF",
              desc: "Sistem secara automatik mengisi Borang MS 3, MS 26 & MS 27 dalam format rasmi mahkamah.",
              color: "#c8a84b",
            },
            {
              icon: "🗂",
              step: "03",
              title: "Simpan Rekod",
              desc: "Semua borang disimpan dalam pangkalan data. Boleh dilihat, dimuat turun atau dipadam bila-bila masa.",
              color: "#1a2e5a",
            },
          ].map((f) => (
            <div key={f.step} style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e8e8e0",
              borderTop: `3px solid ${f.color === "#c8a84b" ? "#c8a84b" : "#1a2e5a"}`,
              borderRadius: 8,
              padding: "32px 28px",
              boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
              transition: "box-shadow 0.2s",
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                <div style={{
                  width: 52, height: 52, borderRadius: 8, flexShrink: 0,
                  backgroundColor: f.color === "#c8a84b" ? "rgba(200,168,75,0.12)" : "rgba(26,46,90,0.08)",
                  display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22
                }}>
                  {f.icon}
                </div>
                <div>
                  <div style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.75rem", fontWeight: 700, color: "#c8a84b", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 4 }}>
                    Langkah {f.step}
                  </div>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.2rem", fontWeight: 700, marginBottom: 8 }}>
                    {f.title}
                  </h3>
                  <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#4b5563", fontSize: "0.92rem", lineHeight: 1.6 }}>
                    {f.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Info box */}
        <div style={{
          marginTop: 40,
          backgroundColor: "#fff9e6",
          border: "1px solid #c8a84b",
          borderLeft: "4px solid #c8a84b",
          borderRadius: 6,
          padding: "16px 20px",
        }}>
          <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#78610a", fontSize: "0.9rem", lineHeight: 1.6 }}>
            <strong>⚠ Nota Penting:</strong> Tarikh sidang mahkamah (hari, haribulan, bulan, tahun, pukul) akan dikosongkan dalam PDF dan perlu diisi oleh pegawai mahkamah. Bahagian "Pernyataan Tuntutan" tidak disertakan mengikut spesifikasi borang semasa.
          </p>
        </div>
      </div>

      {/* Borang info */}
      <div style={{ backgroundColor: "#1a2e5a", padding: "48px 24px" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#c8a84b", fontSize: "1.4rem", fontWeight: 700, textAlign: "center", marginBottom: 28 }}>
            Borang Yang Dijana
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 16 }}>
            {[
              { form: "BORANG MS 3", sub: "Subseksyen 13(1)", title: "Permohonan", desc: "Saman / Permohonan kepada Responden untuk hadir ke mahkamah" },
              { form: "BORANG MS 26", sub: "Subseksyen 113(1)", title: "Afidavit Permohonan", desc: "Akuan bersumpah Pemohon menyatakan alasan permohonan cerai" },
              { form: "BORANG MS 27", sub: "Subseksyen 114(2)", title: "Pengenalpastian Ekshibit", desc: "Pengesahan ekshibit yang dilampirkan bersama afidavit" },
            ].map((b) => (
              <div key={b.form} style={{
                backgroundColor: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(200,168,75,0.3)",
                borderRadius: 8,
                padding: "20px 18px",
              }}>
                <div style={{ fontFamily: "'Playfair Display', serif", color: "#c8a84b", fontSize: "1rem", fontWeight: 700 }}>{b.form}</div>
                <div style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#94a3b8", fontSize: "0.78rem", marginBottom: 8 }}>{b.sub}</div>
                <div style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#ffffff", fontSize: "0.95rem", fontWeight: 600, marginBottom: 4 }}>{b.title}</div>
                <div style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#94a3b8", fontSize: "0.84rem", lineHeight: 1.5 }}>{b.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}

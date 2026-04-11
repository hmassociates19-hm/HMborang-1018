import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import Layout from "../components/Layout";
import { generateMs2PDF, type Ms2Data } from "../utils/generateMs2PDF";

export default function PratontonMs2Page() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [data, setData] = useState<Ms2Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetch(`/api/ms2/${id}`)
      .then(r => { if (!r.ok) throw new Error("Rekod tidak dijumpai"); return r.json(); })
      .then(d => { setData(d); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, [id]);

  const handleDownload = () => {
    if (!data) return;
    setGenerating(true);
    setTimeout(() => { generateMs2PDF(data); setGenerating(false); }, 100);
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
        <button className="btn-navy" onClick={() => navigate("/rekod-ms2")} style={{ marginTop: 16 }}>Kembali ke Rekod</button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "36px 24px 60px" }}>

        {/* Top bar */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 28 }}>
          <div>
            <button onClick={() => navigate("/rekod-ms2")} style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem", padding: 0, marginBottom: 8, display: "flex", alignItems: "center", gap: 4 }}>
              ← Kembali ke Rekod
            </button>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.7rem", fontWeight: 700, marginBottom: 4 }}>
              Pratonton Borang MS 2
            </h1>
            <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem" }}>
              Saman · Subseksyen 8(a) · ID: #{id}
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => navigate("/borang-ms2")} className="btn-outline" style={{ fontFamily: "'Source Sans 3', sans-serif" }}>✍ Borang Baru</button>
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
          padding: "48px 56px 56px",
          fontFamily: "Arial, Helvetica, sans-serif",
          fontSize: "11.5px",
          lineHeight: 1.55,
          color: "#111",
          maxWidth: 780,
          margin: "0 auto",
        }}>

          {/* BORANG MS 2 */}
          <p style={{ textAlign: "center", fontWeight: "bold", marginBottom: "0.9em" }}>BORANG MS 2</p>

          {/* ENAKMEN line — MAL italic */}
          <p style={{ textAlign: "center", marginBottom: "0.3em" }}>
            ENAKMEN TATACARA <em>MAL</em> MAHKAMAH SYARIAH<br />
            (KEDAH DARUL AMAN) 2014<br />
            (Subseksyen 8(a))
          </p>

          {/* SAMAN */}
          <p style={{ textAlign: "center", fontWeight: "bold", margin: "0.9em 0" }}>SAMAN</p>

          {/* Court */}
          <p style={{ textAlign: "center", marginBottom: "0.9em" }}>
            DI DALAM MAHKAMAH RENDAH SYARIAH<br />
            DI DAERAH BALING<br />
            DI NEGERI KEDAH DARUL AMAN
          </p>

          {/* Kes Mal No */}
          <p style={{ textAlign: "center", marginBottom: "0.9em" }}>
            Kes Mal No.: {data.kes_no || "................................................................"}
          </p>

          {/* ANTARA */}
          <p style={{ textAlign: "center", marginBottom: "0.6em" }}>ANTARA</p>

          {/* Parties table */}
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "0.5em" }}>
            <tbody>
              <tr>
                <td style={{ verticalAlign: "top", paddingBottom: 2 }}>{data.nama_pemohon}</td>
                <td style={{ verticalAlign: "top", textAlign: "right", paddingBottom: 2, whiteSpace: "nowrap" }}>PLAINTIF</td>
              </tr>
              <tr>
                <td style={{ paddingBottom: "0.8em" }}>(NO. K/P: {data.kp_pemohon})</td>
                <td style={{ textAlign: "right", paddingBottom: "0.8em" }}>PEMOHON</td>
              </tr>
            </tbody>
          </table>

          <p style={{ textAlign: "center", margin: "0.3em 0 0.6em" }}>DAN</p>

          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "1em" }}>
            <tbody>
              <tr>
                <td style={{ verticalAlign: "top", paddingBottom: 2 }}>{data.nama_responden}</td>
                <td style={{ verticalAlign: "top", textAlign: "right", paddingBottom: 2, whiteSpace: "nowrap" }}>DEFENDAN</td>
              </tr>
              <tr>
                <td>(NO. K/P: {data.kp_responden})</td>
                <td style={{ textAlign: "right" }}>RESPONDEN</td>
              </tr>
            </tbody>
          </table>

          {/* Kepada paragraph */}
          <p style={{ textAlign: "justify", marginBottom: "0.6em" }}>
            Kepada. <strong>{data.nama_responden} : {data.kp_responden})</strong>
            <em>(Responden yang dinamakan di atas)</em>{" "}
            yang beralamat di {data.alamat_responden}
          </p>

          {/* ANDA DENGAN INI DISAMAN */}
          <p style={{ textAlign: "justify", marginBottom: "0.6em" }}>
            <strong><u>ANDA DENGAN INI DISAMAN</u></strong>{" "}
            supaya hadir sama ada sendiri atau diwakili oleh Peguam Syarie anda di hadapan Mahkamah Rendah Syariah di Baling pada hari_____________ pada__________haribulan _________, 20&nbsp;&nbsp;&nbsp;&nbsp; pukul _________ pagi/petang untuk menjawab suatu tuntutan terhadap anda oleh Plaintif yang dinamakan di atas yang butir-butirnya ada dinyatakan dalam pernyataan tuntutan yang diendorskan di sini.
          </p>

          {/* AMBIL PERHATIAN */}
          <p style={{ textAlign: "justify", marginBottom: "0.6em" }}>
            <strong><u>AMBIL PERHATIAN</u></strong>{" "}
            bahawa jika ingkar hadir di Mahkamah pada hari dan masa yang ditetapkan, Mahkamah boleh terus mendengar dan memutuskan kes tanpa kehadiran anda.
          </p>

          {/* DAN AMBIL PERHATIAN */}
          <p style={{ textAlign: "justify", marginBottom: "1em" }}>
            <strong><u>DAN AMBIL PERHATIAN</u></strong>{" "}
            bahawa jika anda ingin membela diri terhadap tuntutan itu, anda hendaklah menfailkan di Mahkamah ini dan menyampaikan kepada plaintif suatu pembelaan dalam borang yang ditetapkan sebelum tarikh yang tersebut di atas atau hadir di Mahkamah pada tarikh itu.
          </p>

          {/* Bertarikh */}
          <p style={{ marginBottom: "1em" }}>Bertarikh pada………. Haribulan……….20.........</p>

          {/* Meterai + Signature */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "1.2em" }}>
            <div style={{ paddingLeft: 24 }}>(Meterai)</div>
            <div style={{ textAlign: "right" }}>
              <div>----------------------------</div>
              <div>Hakim/Pendaftar</div>
            </div>
          </div>

          {/* Footer italic */}
          <p style={{ fontStyle: "italic", textAlign: "justify", margin: 0 }}>
            <strong><em>Saman</em></strong>{" "}
            ini difailkan oleh Pemohon {data.nama_pemohon_filing} yang beralamat di {data.alamat_pemohon_filing}
          </p>
        </div>

        {/* Download button */}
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

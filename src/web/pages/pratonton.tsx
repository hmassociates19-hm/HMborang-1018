import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import Layout from "../components/Layout";
import { generateBorangPDF, type BorangData } from "../utils/generateBorangPDF";

export default function PratontonPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const [data, setData] = useState<BorangData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    fetch(`/api/borang/${id}`)
      .then((r) => {
        if (!r.ok) throw new Error("Rekod tidak dijumpai");
        return r.json();
      })
      .then((d) => { setData(d); setLoading(false); })
      .catch((e) => { setError(e.message); setLoading(false); });
  }, [id]);

  const handleDownload = () => {
    if (!data) return;
    setGenerating(true);
    setTimeout(() => {
      generateBorangPDF(data);
      setGenerating(false);
    }, 100);
  };

  if (loading) return (
    <Layout>
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <div style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "1rem" }}>⏳ Memuatkan rekod...</div>
      </div>
    </Layout>
  );

  if (error || !data) return (
    <Layout>
      <div style={{ textAlign: "center", padding: "80px 24px" }}>
        <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#dc2626", fontSize: "1rem" }}>❌ {error || "Rekod tidak dijumpai"}</p>
        <button className="btn-navy" onClick={() => navigate("/rekod")} style={{ marginTop: 16 }}>Kembali ke Rekod</button>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "36px 24px 60px" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16, marginBottom: 28 }}>
          <div>
            <button
              onClick={() => navigate("/rekod")}
              style={{ background: "none", border: "none", cursor: "pointer", fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem", padding: 0, marginBottom: 8, display: "flex", alignItems: "center", gap: 4 }}
            >
              ← Kembali ke Rekod
            </button>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.7rem", fontWeight: 700, marginBottom: 4 }}>
              Pratonton Borang
            </h1>
            <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem" }}>
              MS 3 · MS 26 · MS 27 | ID: #{id}
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button
              onClick={() => navigate(`/borang`)}
              className="btn-outline"
              style={{ fontFamily: "'Source Sans 3', sans-serif" }}
            >
              ✍ Borang Baru
            </button>
            <button
              onClick={handleDownload}
              disabled={generating}
              className="btn-gold"
              style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.95rem", opacity: generating ? 0.7 : 1 }}
            >
              {generating ? "⏳ Menjana..." : "⬇ Muat Turun PDF"}
            </button>
          </div>
        </div>

        {/* Preview — simulate A4 format */}
        <div style={{ backgroundColor: "#ffffff", boxShadow: "0 4px 20px rgba(0,0,0,0.12)", borderRadius: 4, padding: "40px 48px", fontFamily: "Arial, Helvetica, sans-serif", fontSize: 11.5, lineHeight: 1.65, color: "#1a1a1a" }}>

          {/* ===== BORANG MS 3 ===== */}
          <PreviewSection>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontWeight: "bold", fontSize: 13, marginBottom: 6 }}>BORANG MS 3</div>
              <div>ENAKMEN TATACARA MAL MAHKAMAH SYARIAH</div>
              <div>(KEDAH DARUL AMAN) 2014</div>
              <div>(Subseksyen 13(1))</div>
              <div style={{ marginTop: 10 }}>DI DALAM MAHKAMAH RENDAH SYARIAH</div>
              <div>DI DAERAH BALING</div>
              <div>DI NEGERI KEDAH DARUL AMAN</div>
              <div style={{ marginTop: 10 }}>
                Kes Mal No.: {data.kes_no || "………………………………………………………"}
              </div>
            </div>

            <PartiesSection data={data} />

            <div style={{ textAlign: "center", fontWeight: "bold", marginBottom: 12 }}>PERMOHONAN</div>

            <p style={{ textAlign: "justify", marginBottom: 10 }}>
              Kepada {data.nama_responden} (NO. K/P: {data.kp_responden}) (Responden yang dinamakan di atas) yang beralamat di {data.alamat_responden}
            </p>

            <p style={{ textAlign: "justify", marginBottom: 10 }}>
              Ambil perhatian bahawa {data.nama_pemohon} (NO. K/P: {data.kp_pemohon}) Pemohon yang dinamakan di atas akan memohon kepada Mahkamah Rendah Syariah Baling pada hari …………. Pada …………. Haribulan ………. Tahun 20..... pukul ……… pagi/petang untuk mendapatkan suatu perintah bahawa:
            </p>

            <div style={{ marginLeft: 24, marginBottom: 10 }}>
              <div style={{ display: "flex", gap: 12, marginBottom: 6 }}>
                <span style={{ minWidth: 20 }}>i.</span>
                <span style={{ textAlign: "justify" }}>Kebenaran untuk bercerai menurut peruntukan <strong>Seksyen 47</strong> Enakmen Undang-Undang Keluarga Islam (Kedah Darul Aman) 2008, dan;</span>
              </div>
              <div style={{ display: "flex", gap: 12 }}>
                <span style={{ minWidth: 20 }}>ii.</span>
                <span>Apa-apa perintah yang difikirkan patut dan wajar oleh Mahkamah ini.</span>
              </div>
            </div>

            <p style={{ fontStyle: "italic", marginBottom: 20 }}>Atas alasan yang dilampirkan di dalam afidavit yang dilampirkan.</p>

            <div style={{ textAlign: "right", marginBottom: 6 }}>........................…………………………………….</div>
            <div style={{ textAlign: "right", fontWeight: "bold", marginBottom: 24 }}>Pemohon / (Peguam Syarie bagi Pemohon)</div>

            <p style={{ fontStyle: "italic", fontSize: 11 }}>
              <strong>Permohonan</strong> ini difailkan oleh Pemohon {data.nama_pemohon_filing} yang beralamat di {data.alamat_pemohon}
            </p>
          </PreviewSection>

          <PageBreakLine label="BORANG MS 26" />

          {/* ===== BORANG MS 26 ===== */}
          <PreviewSection>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontWeight: "bold", fontSize: 13, marginBottom: 6 }}>BORANG MS 26</div>
              <div>ENAKMEN TATACARA <em>MAL</em> MAHKAMAH SYARIAH</div>
              <div>(KEDAH DARUL AMAN) 2014</div>
              <div>(Subseksyen 113(1))</div>
              <div style={{ marginTop: 10 }}>DALAM MAHKAMAH RENDAH SYARIAH</div>
              <div>DI DAERAH BALING</div>
              <div>DI NEGERI KEDAH DARUL AMAN</div>
              <div style={{ marginTop: 10 }}>
                Kes Mal No.: {data.kes_no || "………………………………………………………"}
              </div>
            </div>

            <PartiesSection data={data} />

            <div style={{ textAlign: "center", fontWeight: "bold", marginBottom: 12 }}>AFIDAVIT PERMOHONAN</div>

            <p style={{ textAlign: "justify", marginBottom: 10 }}>
              Bahawa saya {data.nama_pemohon} (NO. K/P: {data.kp_pemohon}) yang beralamat di {data.alamat_pemohon} bersumpah dan menyatakan seperti berikut:-
            </p>

            <div style={{ marginLeft: 0 }}>
              <AffidavitItem num="1.">
                <span>Saya, {data.nama_pemohon} (NO. K/P: {data.kp_pemohon}) yang beralamat di {data.alamat_pemohon} adalah isteri / suami kepada Responden.</span>
                <br /><em>[Sesalinan Kad Pengenalan Pemohon disertakan dan ditanda sebagai ekshibit "....... - 1"]</em>
              </AffidavitItem>

              <AffidavitItem num="2.">
                <span>Responden, {data.nama_responden} (NO. K/P: {data.kp_responden}) yang beralamat di {data.alamat_responden} merupakan isteri / suami kepada Pemohon.</span>
              </AffidavitItem>

              <AffidavitItem num="3.">
                <span>Saya dan Responden telah bernikah pada {data.tarikh_nikah || "………………"} di {data.alamat_nikah || "………………………"}.</span>
                <br /><em>[Sesalinan Surat Perakuan Nikah disertakan dan ditanda sebagai ekshibit "....... - 2"]</em>
              </AffidavitItem>

              <AffidavitItem num="4.">
                {data.ada_anak === "ada"
                  ? "Sepanjang tempoh perkahwinan tersebut, saya dan Responden telah dikurniakan cahaya mata."
                  : "Sepanjang tempoh perkahwinan tersebut, saya dan Responden tidak dikurniakan cahaya mata."}
              </AffidavitItem>

              <AffidavitItem num="5.">
                Walaubagaimanapun, sejak akhir-akhir ini kehidupan rumahtangga pihak-pihak tiada lagi persefahaman sebagai suami isteri dan tiada lagi mahabbah di dalam perhubungan tersebut.
              </AffidavitItem>

              <AffidavitItem num="6.">
                Bahawa saya memohon penceraian ini atas alasan tiada lagi persefahaman dan kasih sayang dalam rumahtangga.
              </AffidavitItem>

              <AffidavitItem num="7.">
                <div>Oleh yang demikian, saya memohon kepada Mahkamah Yang Mulia ini untuk mendapatkan suatu perintah seperti berikut:</div>
                <div style={{ marginLeft: 16, marginTop: 6 }}>
                  <div style={{ display: "flex", gap: 12, marginBottom: 4 }}><span style={{ minWidth: 24 }}>i.</span><span>Kebenaran untuk bercerai menurut Seksyen 47 Enakmen Undang-Undang Keluarga Islam (Kedah Darul Aman) 2008;</span></div>
                  <div style={{ display: "flex", gap: 12, marginBottom: 4 }}><span style={{ minWidth: 24 }}>ii.</span><span>Kebenaran untuk mendaftarkan perceraian tersebut; dan</span></div>
                  <div style={{ display: "flex", gap: 12 }}><span style={{ minWidth: 24 }}>iii.</span><span>Apa-apa perintah atau relif lain yang difikirkan perlu dan adil oleh Mahkamah ini.</span></div>
                </div>
              </AffidavitItem>
            </div>

            <div style={{ marginTop: 16 }}>
              <div>Diangkat sumpah pada ………. Haribulan ………… 20........</div>
              <div>DI Mahkamah Rendah Syariah di Baling</div>
              <div>Oleh {data.nama_pemohon}</div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24, marginBottom: 24 }}>
              <div></div>
              <div style={{ textAlign: "right" }}>
                <div>...…………………..</div>
                <div><em>Tandatangan</em></div>
              </div>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div></div>
              <div>
                <div style={{ textAlign: "center", marginBottom: 8 }}>Di hadapan saya,</div>
                <div style={{ textAlign: "right" }}>………………………</div>
                <div style={{ textAlign: "right" }}><em>Hakim / Pendaftar</em></div>
              </div>
            </div>

            <p style={{ fontStyle: "italic", fontSize: 11, marginTop: 24 }}>
              <strong>Afidavit Permohonan</strong> ini difailkan oleh Pemohon {data.nama_pemohon_filing} yang beralamat di {data.alamat_pemohon}
            </p>
          </PreviewSection>

          <PageBreakLine label="BORANG MS 27" />

          {/* ===== BORANG MS 27 ===== */}
          <PreviewSection>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{ fontWeight: "bold", fontSize: 13, marginBottom: 6 }}>BORANG MS 27</div>
              <div>ENAKMEN TATACARA <em>MAL</em> MAHKAMAH SYARIAH</div>
              <div>(KEDAH DARUL AMAN) 2014</div>
              <div style={{ marginTop: 4 }}>(Subseksyen 114(2))</div>
              <div style={{ marginTop: 10 }}>DI DALAM MAHKAMAH RENDAH SYARIAH</div>
              <div>DI DAERAH BALING</div>
              <div>DI NEGERI KEDAH DARUL AMAN</div>
              <div style={{ marginTop: 10 }}>
                Kes Mal No.: {data.kes_no || "........................................................."}
              </div>
            </div>

            <PartiesSection data={data} />

            <div style={{ textAlign: "center", fontWeight: "bold", marginBottom: 16 }}>PENGENALPASTIAN EKSHIBIT</div>

            <p style={{ textAlign: "justify" }}>
              Ini ialah ekshibit bertanda sebagai "……..-.………." yang disebut dalam afidavit {data.nama_pemohon} yang diangkat sumpah di hadapan saya pada ……………........haribulan…………..20……….
            </p>

            <div style={{ textAlign: "right", marginTop: 40 }}>
              <div>…….................................</div>
              <div><em>Hakim / Pendaftar</em></div>
            </div>
          </PreviewSection>
        </div>

        {/* Download button bottom */}
        <div style={{ textAlign: "center", marginTop: 24 }}>
          <button
            onClick={handleDownload}
            disabled={generating}
            className="btn-gold"
            style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "1rem", padding: "13px 36px", opacity: generating ? 0.7 : 1 }}
          >
            {generating ? "⏳ Menjana PDF..." : "⬇ Muat Turun PDF (MS 3 + MS 26 + MS 27)"}
          </button>
        </div>
      </div>
    </Layout>
  );
}

function PartiesSection({ data }: { data: BorangData }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ textAlign: "center", marginBottom: 10 }}>ANTARA</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
        <div>
          <div>{data.nama_pemohon}</div>
          <div>(NO. K/P: {data.kp_pemohon})</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div>PLAINTIF</div>
          <div>PEMOHON</div>
        </div>
      </div>
      <div style={{ textAlign: "center", marginBottom: 10 }}>DAN</div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div>{data.nama_responden}</div>
          <div>(NO. K/P: {data.kp_responden})</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div>DEFENDAN</div>
          <div>RESPONDEN</div>
        </div>
      </div>
      <div style={{ borderBottom: "1px solid #ddd", margin: "16px 0" }} />
    </div>
  );
}

function AffidavitItem({ num, children }: { num: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", gap: 12, marginBottom: 10 }}>
      <span style={{ minWidth: 24, fontWeight: 600 }}>{num}</span>
      <span style={{ textAlign: "justify", flex: 1 }}>{children}</span>
    </div>
  );
}

function PreviewSection({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 32 }}>
      {children}
    </div>
  );
}

function PageBreakLine({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "24px 0", color: "#9ca3af", fontSize: 10.5 }}>
      <div style={{ flex: 1, height: 1, backgroundColor: "#e5e7eb" }} />
      <span style={{ fontFamily: "'Source Sans 3', sans-serif", letterSpacing: "0.05em", textTransform: "uppercase" }}>Muka Surat Baru — {label}</span>
      <div style={{ flex: 1, height: 1, backgroundColor: "#e5e7eb" }} />
    </div>
  );
}

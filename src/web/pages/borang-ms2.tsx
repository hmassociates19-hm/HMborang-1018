import { useState } from "react";
import { useLocation } from "wouter";
import Layout from "../components/Layout";

interface FormState {
  kes_no: string;
  nama_pemohon: string;
  kp_pemohon: string;
  nama_responden: string;
  kp_responden: string;
  alamat_responden: string;
  nama_pemohon_filing: string;
  alamat_pemohon_filing: string;
}

const initial: FormState = {
  kes_no: "",
  nama_pemohon: "",
  kp_pemohon: "",
  nama_responden: "",
  kp_responden: "",
  alamat_responden: "",
  nama_pemohon_filing: "",
  alamat_pemohon_filing: "",
};

function formatKP(v: string) {
  const d = v.replace(/\D/g, "");
  if (d.length <= 6) return d;
  if (d.length <= 8) return `${d.slice(0, 6)}-${d.slice(6)}`;
  return `${d.slice(0, 6)}-${d.slice(6, 8)}-${d.slice(8, 12)}`;
}

export default function BorangMs2Page() {
  const [, navigate] = useLocation();
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handle = (key: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    let val = e.target.value;
    if (key === "nama_pemohon" || key === "nama_responden") val = val.toUpperCase();
    if (key === "kp_pemohon" || key === "kp_responden") val = formatKP(val);
    setForm(p => ({ ...p, [key]: val }));
    if (errors[key]) setErrors(p => ({ ...p, [key]: "" }));
  };

  const validate = () => {
    const e: Partial<Record<keyof FormState, string>> = {};
    if (!form.nama_pemohon.trim()) e.nama_pemohon = "Nama Pemohon wajib diisi";
    if (!form.kp_pemohon.trim()) e.kp_pemohon = "No. K/P wajib diisi";
    else if (!/^\d{6}-\d{2}-\d{4}$/.test(form.kp_pemohon)) e.kp_pemohon = "Format: 000000-00-0000";
    if (!form.nama_responden.trim()) e.nama_responden = "Nama Responden wajib diisi";
    if (!form.kp_responden.trim()) e.kp_responden = "No. K/P wajib diisi";
    else if (!/^\d{6}-\d{2}-\d{4}$/.test(form.kp_responden)) e.kp_responden = "Format: 000000-00-0000";
    if (!form.alamat_responden.trim()) e.alamat_responden = "Alamat Responden wajib diisi";
    if (!form.nama_pemohon_filing.trim()) e.nama_pemohon_filing = "Nama Pemohon/Peguam wajib diisi";
    if (!form.alamat_pemohon_filing.trim()) e.alamat_pemohon_filing = "Alamat Pemohon/Peguam wajib diisi";
    return e;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      document.getElementById(Object.keys(errs)[0])?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/ms2", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Ralat menyimpan");
      const saved = await res.json();
      navigate(`/pratonton-ms2/${saved.id}`);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Ralat tidak diketahui");
    } finally {
      setSubmitting(false);
    }
  };

  const inp = (err?: string): React.CSSProperties => ({
    fontFamily: "'Source Sans 3', sans-serif",
    border: `1.5px solid ${err ? "#dc2626" : "#d1d5db"}`,
    borderRadius: 4, padding: "9px 12px", width: "100%",
    fontSize: "0.9375rem", backgroundColor: "#ffffff",
    boxSizing: "border-box" as const,
    transition: "border-color 0.2s, box-shadow 0.2s",
  });
  const lbl: React.CSSProperties = {
    fontFamily: "'Source Sans 3', sans-serif",
    fontSize: "0.875rem", fontWeight: 600, color: "#1a2e5a",
    display: "block", marginBottom: 6,
  };
  const fg = (extra?: React.CSSProperties): React.CSSProperties => ({ marginBottom: 18, ...extra });

  return (
    <Layout>
      <div style={{ maxWidth: 820, margin: "0 auto", padding: "40px 24px 60px" }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <span style={{ fontSize: 22 }}>📜</span>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.8rem", fontWeight: 700 }}>
              Borang MS 2 — Saman
            </h1>
          </div>
          <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.93rem" }}>
            Enakmen Tatacara Mal Mahkamah Syariah (Kedah Darul Aman) 2014 · Subseksyen 8(a)
          </p>
        </div>

        {/* Info note */}
        <div style={{ backgroundColor: "#fffbeb", border: "1px solid #f59e0b", borderLeft: "4px solid #f59e0b", borderRadius: 6, padding: "12px 16px", marginBottom: 28 }}>
          <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#78610a", fontSize: "0.88rem", margin: 0 }}>
            <strong>📌 Nota:</strong> Tarikh sidang mahkamah, hari, haribulan, tahun dan pukul akan dikosongkan — perlu diisi oleh pegawai mahkamah. Tarikh saman dan tandatangan Hakim/Pendaftar juga dikosongkan.
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Nombor Kes */}
          <SectionCard title="Nombor Kes Mal" icon="🔖">
            <div style={fg()}>
              <label htmlFor="kes_no" style={lbl}>
                Kes Mal No. <span style={{ color: "#6b7280", fontWeight: 400 }}>(boleh kosong)</span>
              </label>
              <input id="kes_no" type="text" value={form.kes_no}
                onChange={handle("kes_no")} placeholder="Contoh: 04100-025-0001-2025"
                style={inp()} />
            </div>
          </SectionCard>

          {/* Plaintif / Pemohon */}
          <SectionCard title="Plaintif / Pemohon" icon="👤">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={fg()}>
                <label htmlFor="nama_pemohon" style={lbl}>Nama Pemohon <Req /></label>
                <input id="nama_pemohon" type="text" value={form.nama_pemohon}
                  onChange={handle("nama_pemohon")} placeholder="NAMA PENUH (HURUF BESAR)"
                  style={inp(errors.nama_pemohon)} />
                {errors.nama_pemohon && <Err msg={errors.nama_pemohon} />}
              </div>
              <div style={fg()}>
                <label htmlFor="kp_pemohon" style={lbl}>No. Kad Pengenalan <Req /></label>
                <input id="kp_pemohon" type="text" value={form.kp_pemohon}
                  onChange={handle("kp_pemohon")} placeholder="000000-00-0000"
                  maxLength={14} style={inp(errors.kp_pemohon)} />
                {errors.kp_pemohon && <Err msg={errors.kp_pemohon} />}
              </div>
            </div>
          </SectionCard>

          {/* Defendan / Responden */}
          <SectionCard title="Defendan / Responden" icon="👤">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={fg()}>
                <label htmlFor="nama_responden" style={lbl}>Nama Responden <Req /></label>
                <input id="nama_responden" type="text" value={form.nama_responden}
                  onChange={handle("nama_responden")} placeholder="NAMA PENUH (HURUF BESAR)"
                  style={inp(errors.nama_responden)} />
                {errors.nama_responden && <Err msg={errors.nama_responden} />}
              </div>
              <div style={fg()}>
                <label htmlFor="kp_responden" style={lbl}>No. Kad Pengenalan <Req /></label>
                <input id="kp_responden" type="text" value={form.kp_responden}
                  onChange={handle("kp_responden")} placeholder="000000-00-0000"
                  maxLength={14} style={inp(errors.kp_responden)} />
                {errors.kp_responden && <Err msg={errors.kp_responden} />}
              </div>
            </div>
            <div style={fg()}>
              <label htmlFor="alamat_responden" style={lbl}>Alamat Penuh Responden <Req /></label>
              <textarea id="alamat_responden" rows={3} value={form.alamat_responden}
                onChange={handle("alamat_responden")}
                placeholder="No., Jalan, Taman, Poskod, Bandar, Negeri..."
                style={{ ...inp(errors.alamat_responden), resize: "vertical" }} />
              {errors.alamat_responden && <Err msg={errors.alamat_responden} />}
            </div>
          </SectionCard>

          {/* Pemohon Filing */}
          <SectionCard title="Pemohon / Peguam Syarie" icon="🏛">
            <div style={fg()}>
              <label htmlFor="nama_pemohon_filing" style={lbl}>Nama Pemohon / Firma Guaman <Req /></label>
              <input id="nama_pemohon_filing" type="text" value={form.nama_pemohon_filing}
                onChange={handle("nama_pemohon_filing")} placeholder="Nama penuh / nama firma"
                style={inp(errors.nama_pemohon_filing)} />
              {errors.nama_pemohon_filing && <Err msg={errors.nama_pemohon_filing} />}
            </div>
            <div style={fg()}>
              <label htmlFor="alamat_pemohon_filing" style={lbl}>Alamat Pemohon / Firma Guaman <Req /></label>
              <textarea id="alamat_pemohon_filing" rows={3} value={form.alamat_pemohon_filing}
                onChange={handle("alamat_pemohon_filing")}
                placeholder="No., Jalan, Taman, Poskod, Bandar, Negeri..."
                style={{ ...inp(errors.alamat_pemohon_filing), resize: "vertical" }} />
              {errors.alamat_pemohon_filing && <Err msg={errors.alamat_pemohon_filing} />}
            </div>
          </SectionCard>

          {submitError && (
            <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 6, padding: "12px 16px", marginBottom: 20 }}>
              <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#dc2626", fontSize: "0.9rem", margin: 0 }}>❌ {submitError}</p>
            </div>
          )}

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button type="button" onClick={() => setForm(initial)} className="btn-outline"
              style={{ fontFamily: "'Source Sans 3', sans-serif" }}>
              Reset Borang
            </button>
            <button type="submit" disabled={submitting} className="btn-gold"
              style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "1rem", opacity: submitting ? 0.7 : 1 }}>
              {submitting ? "⏳ Menyimpan..." : "✅ Simpan & Pratonton PDF"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

function SectionCard({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: "#ffffff", border: "1px solid #e8e8e0", borderRadius: 8, marginBottom: 24, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <div style={{ backgroundColor: "#f8f7f0", borderBottom: "2px solid #c8a84b", padding: "12px 20px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 18 }}>{icon}</span>
        <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1rem", fontWeight: 700, margin: 0 }}>{title}</h2>
      </div>
      <div style={{ padding: "20px 20px 4px" }}>{children}</div>
    </div>
  );
}
function Req() { return <span style={{ color: "#dc2626" }}> *</span>; }
function Err({ msg }: { msg: string }) {
  return <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#dc2626", fontSize: "0.8rem", marginTop: 4 }}>⚠ {msg}</p>;
}

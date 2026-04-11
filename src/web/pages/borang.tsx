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
  alamat_pemohon: string;
  tarikh_nikah: string;
  alamat_nikah: string;
  ada_anak: string;
}

const initialState: FormState = {
  kes_no: "",
  nama_pemohon: "",
  kp_pemohon: "",
  nama_responden: "",
  kp_responden: "",
  alamat_responden: "",
  nama_pemohon_filing: "",
  alamat_pemohon: "",
  tarikh_nikah: "",
  alamat_nikah: "",
  ada_anak: "tidak",
};

function formatKP(value: string) {
  const digits = value.replace(/\D/g, "");
  if (digits.length <= 6) return digits;
  if (digits.length <= 8) return `${digits.slice(0, 6)}-${digits.slice(6)}`;
  return `${digits.slice(0, 6)}-${digits.slice(6, 8)}-${digits.slice(8, 12)}`;
}

export default function BorangPage() {
  const [, navigate] = useLocation();
  const [form, setForm] = useState<FormState>(initialState);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handle = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    let val = e.target.value;
    if (key === "nama_pemohon" || key === "nama_responden") val = val.toUpperCase();
    if (key === "kp_pemohon" || key === "kp_responden") val = formatKP(val);
    setForm((prev) => ({ ...prev, [key]: val }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const errs: Partial<Record<keyof FormState, string>> = {};
    if (!form.nama_pemohon.trim()) errs.nama_pemohon = "Nama Pemohon wajib diisi";
    if (!form.kp_pemohon.trim()) errs.kp_pemohon = "No. K/P Pemohon wajib diisi";
    else if (!/^\d{6}-\d{2}-\d{4}$/.test(form.kp_pemohon)) errs.kp_pemohon = "Format: 000000-00-0000";
    if (!form.nama_responden.trim()) errs.nama_responden = "Nama Responden wajib diisi";
    if (!form.kp_responden.trim()) errs.kp_responden = "No. K/P Responden wajib diisi";
    else if (!/^\d{6}-\d{2}-\d{4}$/.test(form.kp_responden)) errs.kp_responden = "Format: 000000-00-0000";
    if (!form.alamat_responden.trim()) errs.alamat_responden = "Alamat Responden wajib diisi";
    if (!form.nama_pemohon_filing.trim()) errs.nama_pemohon_filing = "Nama Pemohon/Firma wajib diisi";
    if (!form.alamat_pemohon.trim()) errs.alamat_pemohon = "Alamat Pemohon wajib diisi";
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      // Scroll to first error
      const firstErr = Object.keys(errs)[0];
      document.getElementById(firstErr)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/borang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Ralat semasa menyimpan");
      }
      const data = await res.json();
      navigate(`/pratonton/${data.id}`);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Ralat tidak diketahui");
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = (error?: string) => ({
    fontFamily: "'Source Sans 3', sans-serif",
    border: `1.5px solid ${error ? "#dc2626" : "#d1d5db"}`,
    borderRadius: 4,
    padding: "9px 12px",
    width: "100%",
    fontSize: "0.9375rem",
    transition: "border-color 0.2s, box-shadow 0.2s",
    backgroundColor: "#ffffff",
    boxSizing: "border-box" as const,
  });

  const labelStyle = {
    fontFamily: "'Source Sans 3', sans-serif",
    fontSize: "0.875rem",
    fontWeight: 600 as const,
    color: "#1a2e5a",
    display: "block",
    marginBottom: 6,
  };

  const fieldGroup = (style?: React.CSSProperties) => ({
    marginBottom: 20,
    ...style,
  });

  return (
    <Layout>
      <div style={{ maxWidth: 820, margin: "0 auto", padding: "40px 24px 60px" }}>
        {/* Page header */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 22 }}>📋</span>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.8rem", fontWeight: 700 }}>
              Borang Permohonan Cerai
            </h1>
          </div>
          <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.93rem" }}>
            Borang MS 3 · MS 26 · MS 27 — Mahkamah Rendah Syariah Daerah Baling
          </p>
        </div>

        {/* Yellow note */}
        <div style={{ backgroundColor: "#fffbeb", border: "1px solid #f59e0b", borderLeft: "4px solid #f59e0b", borderRadius: 6, padding: "12px 16px", marginBottom: 28 }}>
          <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#78610a", fontSize: "0.88rem", margin: 0 }}>
            <strong>📌 Nota:</strong> Tarikh sidang mahkamah, waktu, dan tandatangan akan dikosongkan dalam PDF. Medan tersebut perlu diisi oleh pegawai mahkamah.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {/* Section 1: Nombor Kes */}
          <SectionCard title="Nombor Kes Mal" icon="🔖">
            <div style={fieldGroup()}>
              <label htmlFor="kes_no" style={labelStyle}>Kes Mal No. <span style={{ color: "#6b7280", fontWeight: 400 }}>(boleh kosong)</span></label>
              <input
                id="kes_no"
                type="text"
                value={form.kes_no}
                onChange={handle("kes_no")}
                placeholder="Contoh: 04100-025-0001-2025"
                style={inputStyle()}
              />
            </div>
          </SectionCard>

          {/* Section 2: Plaintif / Pemohon */}
          <SectionCard title="Plaintif / Pemohon" icon="👤">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={fieldGroup()}>
                <label htmlFor="nama_pemohon" style={labelStyle}>Nama Pemohon <Required /></label>
                <input
                  id="nama_pemohon"
                  type="text"
                  value={form.nama_pemohon}
                  onChange={handle("nama_pemohon")}
                  placeholder="NAMA PENUH (HURUF BESAR)"
                  style={inputStyle(errors.nama_pemohon)}
                />
                {errors.nama_pemohon && <ErrorMsg msg={errors.nama_pemohon} />}
              </div>
              <div style={fieldGroup()}>
                <label htmlFor="kp_pemohon" style={labelStyle}>No. Kad Pengenalan Pemohon <Required /></label>
                <input
                  id="kp_pemohon"
                  type="text"
                  value={form.kp_pemohon}
                  onChange={handle("kp_pemohon")}
                  placeholder="000000-00-0000"
                  maxLength={14}
                  style={inputStyle(errors.kp_pemohon)}
                />
                {errors.kp_pemohon && <ErrorMsg msg={errors.kp_pemohon} />}
              </div>
            </div>
          </SectionCard>

          {/* Section 3: Defendan / Responden */}
          <SectionCard title="Defendan / Responden" icon="👤">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={fieldGroup()}>
                <label htmlFor="nama_responden" style={labelStyle}>Nama Responden <Required /></label>
                <input
                  id="nama_responden"
                  type="text"
                  value={form.nama_responden}
                  onChange={handle("nama_responden")}
                  placeholder="NAMA PENUH (HURUF BESAR)"
                  style={inputStyle(errors.nama_responden)}
                />
                {errors.nama_responden && <ErrorMsg msg={errors.nama_responden} />}
              </div>
              <div style={fieldGroup()}>
                <label htmlFor="kp_responden" style={labelStyle}>No. Kad Pengenalan Responden <Required /></label>
                <input
                  id="kp_responden"
                  type="text"
                  value={form.kp_responden}
                  onChange={handle("kp_responden")}
                  placeholder="000000-00-0000"
                  maxLength={14}
                  style={inputStyle(errors.kp_responden)}
                />
                {errors.kp_responden && <ErrorMsg msg={errors.kp_responden} />}
              </div>
            </div>
            <div style={fieldGroup()}>
              <label htmlFor="alamat_responden" style={labelStyle}>Alamat Penuh Responden <Required /></label>
              <textarea
                id="alamat_responden"
                value={form.alamat_responden}
                onChange={handle("alamat_responden")}
                placeholder="No. Rumah, Jalan, Taman, Poskod, Negeri..."
                rows={3}
                style={{ ...inputStyle(errors.alamat_responden), resize: "vertical" }}
              />
              {errors.alamat_responden && <ErrorMsg msg={errors.alamat_responden} />}
            </div>
          </SectionCard>

          {/* Section 4: Maklumat Perkahwinan (untuk MS 26) */}
          <SectionCard title="Maklumat Perkahwinan (Afidavit MS 26)" icon="💍">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={fieldGroup()}>
                <label htmlFor="tarikh_nikah" style={labelStyle}>Tarikh Perkahwinan</label>
                <input
                  id="tarikh_nikah"
                  type="text"
                  value={form.tarikh_nikah}
                  onChange={handle("tarikh_nikah")}
                  placeholder="Contoh: 15 Januari 2010"
                  style={inputStyle()}
                />
              </div>
              <div style={fieldGroup()}>
                <label htmlFor="ada_anak" style={labelStyle}>Cahaya Mata</label>
                <select
                  id="ada_anak"
                  value={form.ada_anak}
                  onChange={handle("ada_anak")}
                  style={{ ...inputStyle(), cursor: "pointer" }}
                >
                  <option value="tidak">Tiada cahaya mata</option>
                  <option value="ada">Ada cahaya mata</option>
                </select>
              </div>
            </div>
            <div style={fieldGroup()}>
              <label htmlFor="alamat_nikah" style={labelStyle}>Tempat Bernikah</label>
              <input
                id="alamat_nikah"
                type="text"
                value={form.alamat_nikah}
                onChange={handle("alamat_nikah")}
                placeholder="Contoh: Pejabat Agama Daerah Baling, Kedah"
                style={inputStyle()}
              />
            </div>
          </SectionCard>

          {/* Section 5: Pemohon/Firma */}
          <SectionCard title="Pemohon / Firma Guaman" icon="🏛">
            <div style={fieldGroup()}>
              <label htmlFor="nama_pemohon_filing" style={labelStyle}>Nama Pemohon / Firma Guaman <Required /></label>
              <input
                id="nama_pemohon_filing"
                type="text"
                value={form.nama_pemohon_filing}
                onChange={handle("nama_pemohon_filing")}
                placeholder="Nama penuh / nama firma"
                style={inputStyle(errors.nama_pemohon_filing)}
              />
              {errors.nama_pemohon_filing && <ErrorMsg msg={errors.nama_pemohon_filing} />}
            </div>
            <div style={fieldGroup()}>
              <label htmlFor="alamat_pemohon" style={labelStyle}>Alamat Pemohon / Firma Guaman <Required /></label>
              <textarea
                id="alamat_pemohon"
                value={form.alamat_pemohon}
                onChange={handle("alamat_pemohon")}
                placeholder="No., Jalan, Taman, Poskod, Bandar, Negeri..."
                rows={3}
                style={{ ...inputStyle(errors.alamat_pemohon), resize: "vertical" }}
              />
              {errors.alamat_pemohon && <ErrorMsg msg={errors.alamat_pemohon} />}
            </div>
          </SectionCard>

          {/* Submit */}
          {submitError && (
            <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 6, padding: "12px 16px", marginBottom: 20 }}>
              <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#dc2626", fontSize: "0.9rem", margin: 0 }}>
                ❌ {submitError}
              </p>
            </div>
          )}

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button
              type="button"
              onClick={() => setForm(initialState)}
              className="btn-outline"
              style={{ fontFamily: "'Source Sans 3', sans-serif" }}
            >
              Reset Borang
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="btn-gold"
              style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "1rem", opacity: submitting ? 0.7 : 1 }}
            >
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
    <div style={{
      backgroundColor: "#ffffff",
      border: "1px solid #e8e8e0",
      borderRadius: 8,
      marginBottom: 24,
      overflow: "hidden",
      boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
    }}>
      <div style={{
        backgroundColor: "#f8f7f0",
        borderBottom: "2px solid #c8a84b",
        padding: "12px 20px",
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}>
        <span style={{ fontSize: 18 }}>{icon}</span>
        <h2 style={{
          fontFamily: "'Playfair Display', serif",
          color: "#1a2e5a",
          fontSize: "1rem",
          fontWeight: 700,
          margin: 0,
        }}>{title}</h2>
      </div>
      <div style={{ padding: "20px 20px 4px" }}>
        {children}
      </div>
    </div>
  );
}

function Required() {
  return <span style={{ color: "#dc2626" }}> *</span>;
}

function ErrorMsg({ msg }: { msg: string }) {
  return (
    <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#dc2626", fontSize: "0.8rem", marginTop: 4 }}>
      ⚠ {msg}
    </p>
  );
}

import { useState } from "react";
import { useLocation } from "wouter";
import Layout from "../components/Layout";

interface AnakItem { nama: string; no_sijil: string; }

interface FormState {
  kes_no: string;
  nama_pemohon: string;
  kp_pemohon: string;
  alamat_pemohon: string;
  bilangan_anak: string;
  senarai_anak: AnakItem[];
  tarikh_nikah: string;
  tarikh_cerai: string;
  tempat_cerai: string;
}

const initial: FormState = {
  kes_no: "", nama_pemohon: "", kp_pemohon: "", alamat_pemohon: "",
  bilangan_anak: "1",
  senarai_anak: [{ nama: "", no_sijil: "" }],
  tarikh_nikah: "", tarikh_cerai: "", tempat_cerai: "",
};

function formatKP(v: string) {
  const d = v.replace(/\D/g, "");
  if (d.length <= 6) return d;
  if (d.length <= 8) return `${d.slice(0, 6)}-${d.slice(6)}`;
  return `${d.slice(0, 6)}-${d.slice(6, 8)}-${d.slice(8, 12)}`;
}

export default function BorangAdlitemPage() {
  const [, navigate] = useLocation();
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const handle = (key: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    let val: string = e.target.value;
    if (key === "nama_pemohon") val = val.toUpperCase();
    if (key === "kp_pemohon") val = formatKP(val);
    if (key === "bilangan_anak") {
      const n = Math.max(1, Math.min(20, parseInt(val) || 1));
      const newAnak = Array.from({ length: n }, (_, i) => form.senarai_anak[i] || { nama: "", no_sijil: "" });
      setForm(p => ({ ...p, bilangan_anak: String(n), senarai_anak: newAnak }));
      return;
    }
    setForm(p => ({ ...p, [key]: val }));
    if (errors[key]) setErrors(p => ({ ...p, [key]: "" }));
  };

  const handleAnak = (idx: number, field: keyof AnakItem) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const updated = form.senarai_anak.map((a, i) =>
      i === idx ? { ...a, [field]: field === "nama" ? e.target.value.toUpperCase() : e.target.value } : a
    );
    setForm(p => ({ ...p, senarai_anak: updated }));
    if (errors[`anak_${idx}_${field}`]) setErrors(p => ({ ...p, [`anak_${idx}_${field}`]: "" }));
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.nama_pemohon.trim()) e.nama_pemohon = "Nama Pemohon wajib diisi";
    if (!form.kp_pemohon.trim()) e.kp_pemohon = "No. K/P wajib diisi";
    else if (!/^\d{6}-\d{2}-\d{4}$/.test(form.kp_pemohon)) e.kp_pemohon = "Format: 000000-00-0000";
    if (!form.alamat_pemohon.trim()) e.alamat_pemohon = "Alamat wajib diisi";
    form.senarai_anak.forEach((a, i) => {
      if (!a.nama.trim()) e[`anak_${i}_nama`] = "Nama anak wajib diisi";
      if (!a.no_sijil.trim()) e[`anak_${i}_no_sijil`] = "No. Sijil wajib diisi";
    });
    return e;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      const first = Object.keys(errs)[0];
      (document.getElementById(first) || document.querySelector(`[data-field="${first}"]`))?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSubmitting(true); setSubmitError("");
    try {
      const res = await fetch("/api/adlitem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, senarai_anak: JSON.stringify(form.senarai_anak) }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Ralat menyimpan");
      const saved = await res.json();
      navigate(`/pratonton-adlitem/${saved.id}`);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Ralat tidak diketahui");
    } finally { setSubmitting(false); }
  };

  const inp = (err?: string): React.CSSProperties => ({
    fontFamily: "'Source Sans 3', sans-serif",
    border: `1.5px solid ${err ? "#dc2626" : "#d1d5db"}`,
    borderRadius: 4, padding: "9px 12px", width: "100%",
    fontSize: "0.9375rem", backgroundColor: "#ffffff",
    boxSizing: "border-box" as const, transition: "border-color 0.2s",
  });
  const lbl: React.CSSProperties = { fontFamily: "'Source Sans 3', sans-serif", fontSize: "0.875rem", fontWeight: 600, color: "#1a2e5a", display: "block", marginBottom: 6 };

  return (
    <Layout>
      <div style={{ maxWidth: 820, margin: "0 auto", padding: "40px 24px 60px" }}>

        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <span style={{ fontSize: 22 }}>👨‍👧‍👦</span>
            <h1 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1.8rem", fontWeight: 700 }}>
              Permohonan Ad Litem
            </h1>
          </div>
          <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.93rem" }}>
            Borang MS 3 · MS 26 · MS 27 — Penjaga Ad Litem (Tuntutan Nafkah Anak)
          </p>
        </div>

        {/* Note */}
        <div style={{ backgroundColor: "#fffbeb", border: "1px solid #f59e0b", borderLeft: "4px solid #f59e0b", borderRadius: 6, padding: "12px 16px", marginBottom: 28 }}>
          <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#78610a", fontSize: "0.88rem", margin: 0 }}>
            <strong>📌 Nota:</strong> Tarikh sidang, hari, haribulan dan pukul akan dikosongkan dalam PDF — perlu diisi oleh pegawai mahkamah. Tandatangan Pemohon dan Hakim/Pendaftar juga dikosongkan.
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Kes No */}
          <Card title="Nombor Kes Mal" icon="🔖">
            <div style={{ marginBottom: 16 }}>
              <label htmlFor="kes_no" style={lbl}>Kes Mal No. <span style={{ color: "#6b7280", fontWeight: 400 }}>(boleh kosong)</span></label>
              <input id="kes_no" type="text" value={form.kes_no} onChange={handle("kes_no")} placeholder="Contoh: 04100-025-0001-2025" style={inp()} />
            </div>
          </Card>

          {/* Pemohon */}
          <Card title="Pemohon / Plaintif" icon="👤">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 0 }}>
              <div style={{ marginBottom: 16 }}>
                <label htmlFor="nama_pemohon" style={lbl}>Nama Pemohon <Req /></label>
                <input id="nama_pemohon" type="text" value={form.nama_pemohon} onChange={handle("nama_pemohon")} placeholder="NAMA PENUH (HURUF BESAR)" style={inp(errors.nama_pemohon)} />
                {errors.nama_pemohon && <Err msg={errors.nama_pemohon} />}
              </div>
              <div style={{ marginBottom: 16 }}>
                <label htmlFor="kp_pemohon" style={lbl}>No. Kad Pengenalan <Req /></label>
                <input id="kp_pemohon" type="text" value={form.kp_pemohon} onChange={handle("kp_pemohon")} placeholder="000000-00-0000" maxLength={14} style={inp(errors.kp_pemohon)} />
                {errors.kp_pemohon && <Err msg={errors.kp_pemohon} />}
              </div>
            </div>
            <div style={{ marginBottom: 8 }}>
              <label htmlFor="alamat_pemohon" style={lbl}>Alamat Penuh <Req /></label>
              <textarea id="alamat_pemohon" rows={3} value={form.alamat_pemohon} onChange={handle("alamat_pemohon")} placeholder="No., Jalan, Taman, Poskod, Bandar, Negeri..." style={{ ...inp(errors.alamat_pemohon), resize: "vertical" }} />
              {errors.alamat_pemohon && <Err msg={errors.alamat_pemohon} />}
            </div>
          </Card>

          {/* Senarai Anak */}
          <Card title="Maklumat Anak-Anak" icon="👧">
            <div style={{ marginBottom: 18 }}>
              <label htmlFor="bilangan_anak" style={lbl}>Bilangan Anak <Req /></label>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <input id="bilangan_anak" type="number" min={1} max={20} value={form.bilangan_anak} onChange={handle("bilangan_anak")} style={{ ...inp(), width: 100 }} />
                <span style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#6b7280", fontSize: "0.88rem" }}>orang anak</span>
              </div>
            </div>

            {form.senarai_anak.map((anak, idx) => (
              <div key={idx} style={{ backgroundColor: "#f8f7f0", border: "1px solid #e8e0cc", borderRadius: 6, padding: "14px 16px", marginBottom: 12 }}>
                <div style={{ fontFamily: "'Source Sans 3', sans-serif", fontWeight: 700, color: "#1a2e5a", fontSize: "0.85rem", marginBottom: 12 }}>
                  Anak {idx + 1}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div>
                    <label style={lbl}>Nama Anak <Req /></label>
                    <input
                      data-field={`anak_${idx}_nama`}
                      type="text"
                      value={anak.nama}
                      onChange={handleAnak(idx, "nama")}
                      placeholder="NAMA PENUH ANAK (HURUF BESAR)"
                      style={inp(errors[`anak_${idx}_nama`])}
                    />
                    {errors[`anak_${idx}_nama`] && <Err msg={errors[`anak_${idx}_nama`]!} />}
                  </div>
                  <div>
                    <label style={lbl}>No. Sijil Kelahiran <Req /></label>
                    <input
                      data-field={`anak_${idx}_no_sijil`}
                      type="text"
                      value={anak.no_sijil}
                      onChange={handleAnak(idx, "no_sijil")}
                      placeholder="Contoh: BA 123456"
                      style={inp(errors[`anak_${idx}_no_sijil`])}
                    />
                    {errors[`anak_${idx}_no_sijil`] && <Err msg={errors[`anak_${idx}_no_sijil`]!} />}
                  </div>
                </div>
              </div>
            ))}
          </Card>

          {/* Maklumat Perkahwinan & Cerai */}
          <Card title="Maklumat Perkahwinan & Perceraian (Afidavit MS 26)" icon="📋">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
              <div>
                <label htmlFor="tarikh_nikah" style={lbl}>Tarikh Perkahwinan</label>
                <input id="tarikh_nikah" type="text" value={form.tarikh_nikah} onChange={handle("tarikh_nikah")} placeholder="Contoh: 15 Januari 2005" style={inp()} />
              </div>
              <div>
                <label htmlFor="tarikh_cerai" style={lbl}>Tarikh Perceraian</label>
                <input id="tarikh_cerai" type="text" value={form.tarikh_cerai} onChange={handle("tarikh_cerai")} placeholder="Contoh: 3 Mac 2023" style={inp()} />
              </div>
            </div>
            <div style={{ marginBottom: 8 }}>
              <label htmlFor="tempat_cerai" style={lbl}>Tempat Perceraian</label>
              <input id="tempat_cerai" type="text" value={form.tempat_cerai} onChange={handle("tempat_cerai")} placeholder="Contoh: Mahkamah Rendah Syariah Baling, Kedah" style={inp()} />
            </div>
          </Card>

          {submitError && (
            <div style={{ backgroundColor: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 6, padding: "12px 16px", marginBottom: 20 }}>
              <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#dc2626", fontSize: "0.9rem", margin: 0 }}>❌ {submitError}</p>
            </div>
          )}

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <button type="button" onClick={() => setForm(initial)} className="btn-outline" style={{ fontFamily: "'Source Sans 3', sans-serif" }}>Reset Borang</button>
            <button type="submit" disabled={submitting} className="btn-gold" style={{ fontFamily: "'Source Sans 3', sans-serif", fontSize: "1rem", opacity: submitting ? 0.7 : 1 }}>
              {submitting ? "⏳ Menyimpan..." : "✅ Simpan & Pratonton PDF"}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}

function Card({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: "#ffffff", border: "1px solid #e8e8e0", borderRadius: 8, marginBottom: 24, overflow: "hidden", boxShadow: "0 1px 4px rgba(0,0,0,0.05)" }}>
      <div style={{ backgroundColor: "#f8f7f0", borderBottom: "2px solid #c8a84b", padding: "12px 20px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 18 }}>{icon}</span>
        <h2 style={{ fontFamily: "'Playfair Display', serif", color: "#1a2e5a", fontSize: "1rem", fontWeight: 700, margin: 0 }}>{title}</h2>
      </div>
      <div style={{ padding: "20px 20px 8px" }}>{children}</div>
    </div>
  );
}
function Req() { return <span style={{ color: "#dc2626" }}> *</span>; }
function Err({ msg }: { msg: string }) {
  return <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#dc2626", fontSize: "0.8rem", marginTop: 4 }}>⚠ {msg}</p>;
}

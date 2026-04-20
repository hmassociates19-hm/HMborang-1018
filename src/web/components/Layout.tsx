import { Link, useLocation } from "wouter";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  const navLinks = [
    { href: "/", label: "Utama" },
    { href: "/borang-ms2", label: "MS 2 (Saman)" },
    { href: "/rekod-ms2", label: "Rekod MS 2" },
    { href: "/borang", label: "MS 3/26/27" },
    { href: "/rekod", label: "Rekod MS 3" },
    { href: "/borang-butir", label: "Butir Peribadi" },
    { href: "/rekod-butir", label: "Rekod Butir" },
    { href: "/borang-adlitem", label: "Ad Litem" },
    { href: "/rekod-adlitem", label: "Rekod Ad Litem" },
  ];

  const isActive = (href: string) => {
    if (href === "/rekod-ms2" && location.startsWith("/pratonton-ms2")) return true;
    if (href === "/rekod-butir" && location.startsWith("/pratonton-butir")) return true;
    if (href === "/rekod-adlitem" && location.startsWith("/pratonton-adlitem")) return true;
    if (href === "/rekod" && location.startsWith("/pratonton/")) return true;
    return location === href;
  };

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#f5f5f0" }}>
      <header style={{ backgroundColor: "#1a2e5a", borderBottom: "3px solid #c8a84b" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 64, gap: 12, flexWrap: "wrap", padding: "8px 0" }}>

            {/* Logo */}
            <Link href="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", backgroundColor: "#c8a84b", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>⚖</div>
              <div>
                <div style={{ fontFamily: "'Playfair Display', serif", color: "#ffffff", fontWeight: 700, fontSize: "0.95rem", lineHeight: 1.2 }}>Mahkamah Rendah Syariah</div>
                <div style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#c8a84b", fontSize: "0.72rem", lineHeight: 1.2 }}>Daerah Baling, Kedah</div>
              </div>
            </Link>

            {/* Nav */}
            <nav style={{ display: "flex", gap: 2, flexWrap: "wrap", alignItems: "center" }}>
              {navLinks.map(({ href, label }) => {
                const active = isActive(href);
                return (
                  <Link key={href} href={href} style={{
                    fontFamily: "'Source Sans 3', sans-serif",
                    fontWeight: active ? 700 : 500,
                    fontSize: "0.82rem",
                    color: active ? "#c8a84b" : "#cbd5e1",
                    textDecoration: "none",
                    padding: "5px 10px",
                    borderRadius: 4,
                    borderBottom: active ? "2px solid #c8a84b" : "2px solid transparent",
                    transition: "all 0.15s",
                    whiteSpace: "nowrap",
                  }}>
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer style={{ backgroundColor: "#1a2e5a", borderTop: "1px solid #2a4080", marginTop: 60, padding: "20px 0" }}>
        <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 20px", textAlign: "center" }}>
          <p style={{ fontFamily: "'Source Sans 3', sans-serif", color: "#94a3b8", fontSize: "0.8rem" }}>
            © 2025 Sistem Borang Digital · Mahkamah Rendah Syariah Daerah Baling · Kedah Darul Aman
          </p>
        </div>
      </footer>
    </div>
  );
}

# Task: Syariah Court Form Generator

## PDF Analysis
The attached PDF has:
- Page 1: BORANG MS 3 (Permohonan) - Subseksyen 13(1)
- Page 2-3: BORANG MS 26 (Afidavit Permohonan) - Subseksyen 113(1)
- Page 4: BORANG MS 27 (Pengenalpastian Ekshibit) - Subseksyen 114(2)

NOTE: User said MS 2 but PDF shows MS 3. Will build based on actual PDF content.
All 3 forms share same parties (Pemohon/Responden).

## Key Form Fields
- kes_no (optional)
- nama_pemohon (UPPERCASE)
- kp_pemohon (format 000000-00-0000)
- nama_responden (UPPERCASE)
- kp_responden (format 000000-00-0000)
- alamat_responden (textarea)
- nama_firma / peguam (who filed)
- alamat_pemohon (textarea)
- Additional MS 26 fields: tarikh_nikah, alamat_nikah, ada_anak (yes/no)

## PDF Format Rules
- Font: Arial/Helvetica 11.5pt, justified
- A4: margin top 22mm, right 20mm, bottom 20mm, left 25mm
- Kes Mal No — center aligned, dotted if empty
- Names — NO underline
- PLAINTIF/PEMOHON right-aligned beside name
- DEFENDAN/RESPONDEN right-aligned
- Tarikh sidang — blank (filled by officer)
- Bahagian Pernyataan Tuntutan — removed from PDF
- "Saman difailkan..." — italic, name & address filled

## Stack
- React + Vite + Tailwind CSS v4
- Hono (Cloudflare Workers)
- Cloudflare D1 + Drizzle ORM
- jsPDF (native text, NOT html2canvas)

## Design
- Navy Blue #1a2e5a + Gold #c8a84b + White
- Fonts: Playfair Display + Source Sans 3
- Formal, legal, professional

## Pages
1. / - Home (hero, feature cards)
2. /borang - Form input
3. /pratonton/:id - Preview + PDF download
4. /rekod - Records list

## Database Schema (borang_ms2 - name kept from spec)
- id, kes_no, nama_pemohon, kp_pemohon, nama_responden, kp_responden
- alamat_responden, nama_pemohon_filing (firma/peguam), alamat_pemohon
- tarikh_nikah, alamat_nikah, ada_anak
- created_at, status

## Progress
- [x] website_init done (port 5169)
- [x] jspdf installed
- [x] design.md
- [x] database schema + migrations
- [x] API routes (GET all, GET one, POST, PATCH, DELETE)
- [x] pages (home, borang, pratonton, rekod)
- [x] PDF generator (MS 3 + MS 26 + MS 27) via jsPDF native
- [x] build passes
- [x] tested all pages with mb
- [x] DONE — ready to deliver

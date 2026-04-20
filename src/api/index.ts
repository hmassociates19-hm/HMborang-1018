import { Hono } from 'hono';
import { cors } from "hono/cors";
import { drizzle } from "drizzle-orm/d1";
import { borangMs2, butirPeribadi, borangMs2Saman, borangAdlitem } from "./database/schema";
import { eq, desc } from "drizzle-orm";

type Bindings = { DB: D1Database };
const app = new Hono<{ Bindings: Bindings }>().basePath('api');
app.use(cors({ origin: "*" }));

// ── Borang MS3/26/27 ──────────────────────────────────────
app.get('/borang', async (c) => {
  const db = drizzle(c.env.DB);
  return c.json(await db.select().from(borangMs2).orderBy(desc(borangMs2.created_at)));
});
app.get('/borang/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  const db = drizzle(c.env.DB);
  const r = await db.select().from(borangMs2).where(eq(borangMs2.id, id)).limit(1);
  if (!r.length) return c.json({ error: 'Not found' }, 404);
  return c.json(r[0]);
});
app.post('/borang', async (c) => {
  const b = await c.req.json();
  if (!b.nama_pemohon || !b.kp_pemohon || !b.nama_responden || !b.kp_responden || !b.alamat_responden || !b.nama_pemohon_filing || !b.alamat_pemohon) {
    return c.json({ error: 'Medan wajib tidak lengkap' }, 400);
  }
  const db = drizzle(c.env.DB);
  const r = await db.insert(borangMs2).values({
    kes_no: b.kes_no || '',
    nama_pemohon: String(b.nama_pemohon).toUpperCase(),
    kp_pemohon: b.kp_pemohon,
    nama_responden: String(b.nama_responden).toUpperCase(),
    kp_responden: b.kp_responden,
    alamat_responden: b.alamat_responden,
    nama_pemohon_filing: b.nama_pemohon_filing,
    alamat_pemohon: b.alamat_pemohon,
    tarikh_nikah: b.tarikh_nikah || '',
    alamat_nikah: b.alamat_nikah || '',
    ada_anak: b.ada_anak || 'tidak',
    status: 'Baru',
  }).returning();
  return c.json(r[0], 201);
});
app.patch('/borang/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  const db = drizzle(c.env.DB);
  const r = await db.update(borangMs2).set(await c.req.json()).where(eq(borangMs2.id, id)).returning();
  if (!r.length) return c.json({ error: 'Not found' }, 404);
  return c.json(r[0]);
});
app.delete('/borang/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  await drizzle(c.env.DB).delete(borangMs2).where(eq(borangMs2.id, id));
  return c.json({ success: true });
});

// ── Butir Peribadi ────────────────────────────────────────
app.get('/butir', async (c) => {
  const db = drizzle(c.env.DB);
  return c.json(await db.select().from(butirPeribadi).orderBy(desc(butirPeribadi.created_at)));
});
app.get('/butir/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  const db = drizzle(c.env.DB);
  const r = await db.select().from(butirPeribadi).where(eq(butirPeribadi.id, id)).limit(1);
  if (!r.length) return c.json({ error: 'Not found' }, 404);
  return c.json(r[0]);
});
app.post('/butir', async (c) => {
  const b = await c.req.json();
  if (!b.nama_pemohon || !b.kp_pemohon || !b.alamat_pemohon || !b.nama_responden || !b.kp_responden || !b.alamat_responden) {
    return c.json({ error: 'Medan wajib tidak lengkap' }, 400);
  }
  const db = drizzle(c.env.DB);
  const r = await db.insert(butirPeribadi).values({
    nama_pemohon: String(b.nama_pemohon).toUpperCase(),
    kp_pemohon: b.kp_pemohon,
    alamat_pemohon: b.alamat_pemohon,
    pekerjaan_pemohon: b.pekerjaan_pemohon || '',
    hp_pemohon: b.hp_pemohon || '',
    nama_peguam_pemohon: b.nama_peguam_pemohon || '',
    alamat_peguam_pemohon: b.alamat_peguam_pemohon || '',
    nama_responden: String(b.nama_responden).toUpperCase(),
    kp_responden: b.kp_responden,
    alamat_responden: b.alamat_responden,
    pekerjaan_responden: b.pekerjaan_responden || '',
    hp_responden: b.hp_responden || '',
    nama_peguam_responden: b.nama_peguam_responden || '',
    alamat_peguam_responden: b.alamat_peguam_responden || '',
    status: 'Baru',
  }).returning();
  return c.json(r[0], 201);
});
app.patch('/butir/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  const db = drizzle(c.env.DB);
  const r = await db.update(butirPeribadi).set(await c.req.json()).where(eq(butirPeribadi.id, id)).returning();
  if (!r.length) return c.json({ error: 'Not found' }, 404);
  return c.json(r[0]);
});
app.delete('/butir/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  await drizzle(c.env.DB).delete(butirPeribadi).where(eq(butirPeribadi.id, id));
  return c.json({ success: true });
});

// ── Borang MS 2 (Saman) ──────────────────────────────────
app.get('/ms2', async (c) => {
  const db = drizzle(c.env.DB);
  return c.json(await db.select().from(borangMs2Saman).orderBy(desc(borangMs2Saman.created_at)));
});
app.get('/ms2/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  const db = drizzle(c.env.DB);
  const r = await db.select().from(borangMs2Saman).where(eq(borangMs2Saman.id, id)).limit(1);
  if (!r.length) return c.json({ error: 'Not found' }, 404);
  return c.json(r[0]);
});
app.post('/ms2', async (c) => {
  const b = await c.req.json();
  if (!b.nama_pemohon || !b.kp_pemohon || !b.nama_responden || !b.kp_responden || !b.alamat_responden || !b.nama_pemohon_filing || !b.alamat_pemohon_filing) {
    return c.json({ error: 'Medan wajib tidak lengkap' }, 400);
  }
  const db = drizzle(c.env.DB);
  const r = await db.insert(borangMs2Saman).values({
    kes_no: b.kes_no || '',
    nama_pemohon: String(b.nama_pemohon).toUpperCase(),
    kp_pemohon: b.kp_pemohon,
    nama_responden: String(b.nama_responden).toUpperCase(),
    kp_responden: b.kp_responden,
    alamat_responden: b.alamat_responden,
    nama_pemohon_filing: b.nama_pemohon_filing,
    alamat_pemohon_filing: b.alamat_pemohon_filing,
    status: 'Baru',
  }).returning();
  return c.json(r[0], 201);
});
app.patch('/ms2/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  const db = drizzle(c.env.DB);
  const r = await db.update(borangMs2Saman).set(await c.req.json()).where(eq(borangMs2Saman.id, id)).returning();
  if (!r.length) return c.json({ error: 'Not found' }, 404);
  return c.json(r[0]);
});
app.delete('/ms2/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  await drizzle(c.env.DB).delete(borangMs2Saman).where(eq(borangMs2Saman.id, id));
  return c.json({ success: true });
});

// ── Borang Ad Litem ───────────────────────────────────────
app.get('/adlitem', async (c) => {
  const db = drizzle(c.env.DB);
  return c.json(await db.select().from(borangAdlitem).orderBy(desc(borangAdlitem.created_at)));
});
app.get('/adlitem/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  const db = drizzle(c.env.DB);
  const r = await db.select().from(borangAdlitem).where(eq(borangAdlitem.id, id)).limit(1);
  if (!r.length) return c.json({ error: 'Not found' }, 404);
  return c.json(r[0]);
});
app.post('/adlitem', async (c) => {
  const b = await c.req.json();
  if (!b.nama_pemohon || !b.kp_pemohon || !b.alamat_pemohon || !b.bilangan_anak || !b.senarai_anak) {
    return c.json({ error: 'Medan wajib tidak lengkap' }, 400);
  }
  const db = drizzle(c.env.DB);
  const r = await db.insert(borangAdlitem).values({
    kes_no: b.kes_no || '',
    nama_pemohon: String(b.nama_pemohon).toUpperCase(),
    kp_pemohon: b.kp_pemohon,
    alamat_pemohon: b.alamat_pemohon,
    bilangan_anak: b.bilangan_anak,
    senarai_anak: typeof b.senarai_anak === 'string' ? b.senarai_anak : JSON.stringify(b.senarai_anak),
    tarikh_nikah: b.tarikh_nikah || '',
    tarikh_cerai: b.tarikh_cerai || '',
    tempat_cerai: b.tempat_cerai || '',
    status: 'Baru',
  }).returning();
  return c.json(r[0], 201);
});
app.patch('/adlitem/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  const db = drizzle(c.env.DB);
  const r = await db.update(borangAdlitem).set(await c.req.json()).where(eq(borangAdlitem.id, id)).returning();
  if (!r.length) return c.json({ error: 'Not found' }, 404);
  return c.json(r[0]);
});
app.delete('/adlitem/:id', async (c) => {
  const id = parseInt(c.req.param('id'));
  if (isNaN(id)) return c.json({ error: 'Invalid ID' }, 400);
  await drizzle(c.env.DB).delete(borangAdlitem).where(eq(borangAdlitem.id, id));
  return c.json({ success: true });
});

app.get('/ping', (c) => c.json({ message: `Pong! ${Date.now()}` }));
export default app;

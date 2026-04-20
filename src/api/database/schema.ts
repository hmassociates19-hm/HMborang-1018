import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const butirPeribadi = sqliteTable("butir_peribadi", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nama_pemohon: text("nama_pemohon").notNull(),
  kp_pemohon: text("kp_pemohon").notNull(),
  alamat_pemohon: text("alamat_pemohon").notNull(),
  pekerjaan_pemohon: text("pekerjaan_pemohon").default(""),
  hp_pemohon: text("hp_pemohon").default(""),
  nama_peguam_pemohon: text("nama_peguam_pemohon").default(""),
  alamat_peguam_pemohon: text("alamat_peguam_pemohon").default(""),
  nama_responden: text("nama_responden").notNull(),
  kp_responden: text("kp_responden").notNull(),
  alamat_responden: text("alamat_responden").notNull(),
  pekerjaan_responden: text("pekerjaan_responden").default(""),
  hp_responden: text("hp_responden").default(""),
  nama_peguam_responden: text("nama_peguam_responden").default(""),
  alamat_peguam_responden: text("alamat_peguam_responden").default(""),
  created_at: text("created_at").default(sql`(datetime('now','localtime'))`),
  status: text("status").default("Baru"),
});

export const borangMs2 = sqliteTable("borang_ms2", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kes_no: text("kes_no").default(""),
  nama_pemohon: text("nama_pemohon").notNull(),
  kp_pemohon: text("kp_pemohon").notNull(),
  nama_responden: text("nama_responden").notNull(),
  kp_responden: text("kp_responden").notNull(),
  alamat_responden: text("alamat_responden").notNull(),
  nama_pemohon_filing: text("nama_pemohon_filing").notNull(),
  alamat_pemohon: text("alamat_pemohon").notNull(),
  tarikh_nikah: text("tarikh_nikah").default(""),
  alamat_nikah: text("alamat_nikah").default(""),
  ada_anak: text("ada_anak").default("tidak"),
  created_at: text("created_at").default(sql`(datetime('now','localtime'))`),
  status: text("status").default("Baru"),
});

export const borangMs2Saman = sqliteTable("borang_ms2_saman", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kes_no: text("kes_no").default(""),
  nama_pemohon: text("nama_pemohon").notNull(),
  kp_pemohon: text("kp_pemohon").notNull(),
  nama_responden: text("nama_responden").notNull(),
  kp_responden: text("kp_responden").notNull(),
  alamat_responden: text("alamat_responden").notNull(),
  nama_pemohon_filing: text("nama_pemohon_filing").notNull(),
  alamat_pemohon_filing: text("alamat_pemohon_filing").notNull(),
  created_at: text("created_at").default(sql`(datetime('now','localtime'))`),
  status: text("status").default("Baru"),
});


export const borangAdlitem = sqliteTable("borang_adlitem", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kes_no: text("kes_no").default(""),
  nama_pemohon: text("nama_pemohon").notNull(),
  kp_pemohon: text("kp_pemohon").notNull(),
  alamat_pemohon: text("alamat_pemohon").notNull(),
  bilangan_anak: text("bilangan_anak").notNull(),
  senarai_anak: text("senarai_anak").notNull(), // JSON array: [{nama, no_sijil}]
  tarikh_nikah: text("tarikh_nikah").default(""),
  tarikh_cerai: text("tarikh_cerai").default(""),
  tempat_cerai: text("tempat_cerai").default(""),
  created_at: text("created_at").default(sql`(datetime('now','localtime'))`),
  status: text("status").default("Baru"),
});

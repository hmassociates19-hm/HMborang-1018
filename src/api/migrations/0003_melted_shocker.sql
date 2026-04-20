CREATE TABLE `borang_adlitem` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kes_no` text DEFAULT '',
	`nama_pemohon` text NOT NULL,
	`kp_pemohon` text NOT NULL,
	`alamat_pemohon` text NOT NULL,
	`bilangan_anak` text NOT NULL,
	`senarai_anak` text NOT NULL,
	`tarikh_nikah` text DEFAULT '',
	`tarikh_cerai` text DEFAULT '',
	`tempat_cerai` text DEFAULT '',
	`created_at` text DEFAULT (datetime('now','localtime')),
	`status` text DEFAULT 'Baru'
);

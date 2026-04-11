CREATE TABLE `borang_ms2` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kes_no` text DEFAULT '',
	`nama_pemohon` text NOT NULL,
	`kp_pemohon` text NOT NULL,
	`nama_responden` text NOT NULL,
	`kp_responden` text NOT NULL,
	`alamat_responden` text NOT NULL,
	`nama_pemohon_filing` text NOT NULL,
	`alamat_pemohon` text NOT NULL,
	`tarikh_nikah` text DEFAULT '',
	`alamat_nikah` text DEFAULT '',
	`ada_anak` text DEFAULT 'tidak',
	`created_at` text DEFAULT (datetime('now','localtime')),
	`status` text DEFAULT 'Baru'
);

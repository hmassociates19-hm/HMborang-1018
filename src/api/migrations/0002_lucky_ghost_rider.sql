CREATE TABLE `borang_ms2_saman` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`kes_no` text DEFAULT '',
	`nama_pemohon` text NOT NULL,
	`kp_pemohon` text NOT NULL,
	`nama_responden` text NOT NULL,
	`kp_responden` text NOT NULL,
	`alamat_responden` text NOT NULL,
	`nama_pemohon_filing` text NOT NULL,
	`alamat_pemohon_filing` text NOT NULL,
	`created_at` text DEFAULT (datetime('now','localtime')),
	`status` text DEFAULT 'Baru'
);

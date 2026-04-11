CREATE TABLE `butir_peribadi` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`nama_pemohon` text NOT NULL,
	`kp_pemohon` text NOT NULL,
	`alamat_pemohon` text NOT NULL,
	`pekerjaan_pemohon` text DEFAULT '',
	`hp_pemohon` text DEFAULT '',
	`nama_peguam_pemohon` text DEFAULT '',
	`alamat_peguam_pemohon` text DEFAULT '',
	`nama_responden` text NOT NULL,
	`kp_responden` text NOT NULL,
	`alamat_responden` text NOT NULL,
	`pekerjaan_responden` text DEFAULT '',
	`hp_responden` text DEFAULT '',
	`nama_peguam_responden` text DEFAULT '',
	`alamat_peguam_responden` text DEFAULT '',
	`created_at` text DEFAULT (datetime('now','localtime')),
	`status` text DEFAULT 'Baru'
);

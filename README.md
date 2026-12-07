# Marketing Sejati

Aplikasi laporan kunjungan harian tim marketing PT. Sejahtera Tani Indonesia (versi uji coba).

- Check-in kunjungan: GPS asli + akurasi, nama desa/kecamatan/kabupaten otomatis (OpenStreetMap), foto kamera dengan watermark lokasi.
- Data pelanggan, saringan data belum lengkap, tombol Telepon/WhatsApp.
- Kalkulator Pupuk Pintar (tautan ke https://kalkulator-pupuk-sejati.vercel.app/).
- Login per akun dan kelola akun untuk supervisor.

Batasan versi uji coba: data tersimpan di browser HP masing-masing (localStorage), belum ada server;
login hanya peragaan (kata sandi awal `sejati`); kirim ke Google Sheets belum aktif.

Situs statis tanpa build. Deploy: Vercel.

## Penyimpanan laporan (uji coba)

- `POST /api/report` menyimpan laporan + foto ke Vercel Blob (store privat).
- `GET /api/reports` dan `GET /api/photo` hanya bisa dibuka dengan kode akses (`REPORT_KEY`).
- Variabel lingkungan: `BLOB_READ_WRITE_TOKEN` (otomatis dari Vercel Blob), `REPORT_KEY`.

## Pasang sebagai aplikasi (PWA)
- `manifest.webmanifest` dan `icons/` membuat aplikasi bisa dipasang ke layar utama.
- `sw.js` menyimpan salinan aplikasi supaya tetap terbuka tanpa sinyal. Saat online selalu mengambil versi terbaru. Panggilan `/api` tidak pernah disimpan.
- Android (Chrome): kartu "Pasang aplikasi" muncul di Beranda. iPhone: Safari → Bagikan → Tambahkan ke Layar Utama.

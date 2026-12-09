# Mawaris Learning Portal — PAI-BP Kelas XII

**Interactive Islamic Learning – Mawaris and Family Justice**
SMA Pesantren Terpadu Hayatan Thayyibah, Sukabumi
- **Pengampu PAI-BP**: Muliayawan Gumilar, M.Pd.
- **Pengampu KKA**: Muhammad Ridwan Saputra, S.Kom.

## Fitur Utama
1. **Autentikasi & Hak Akses Terpisah (Guru & Siswa)** — Kata sandi guru di-hash dengan `scrypt` di sisi server; siswa tidak dapat mengakses halaman administrasi guru, mengubah nilai, atau melihat data kelompok lain.
2. **Dashboard Guru & Siswa Profesional** — Statistik aktual, grafik Chart.js, jadwal 5 tahap pembelajaran, aktivitas terbaru, dan pengumuman.
3. **Timer Pembelajaran 50 Menit Tersinkronisasi Server** — Pendahuluan (7m), Memahami (10m), Mengaplikasi (18m), Merefleksi (10m), Penutup (5m).
4. **10 Modul Materi Lengkap + Teks Arab RTL** — Dilengkapi QS. An-Nisa ayat 7, 11, 12, 176, tabel 6 pecahan Ashabul Furudh beserta syaratnya, diagram alur tirkah, studi kasus Pak Hendra, materi aset digital & etika AI, pseudocode & flowchart KKA, serta 7 nilai karakter.
5. **Presentasi Pembelajaran (Upload PPTX/PDF/Google Slides)** — Mendukung ekstraksi slide `.pptx` langsung di dalam aplikasi, viewer PDF, slide bawaan Bab 9, kontrol navigasi, dan mode layar penuh.
6. **Kalkulator Waris Umum** — Mendukung Tirkah, Harta Bersama, Biaya Jenazah, Utang, batas Wasiat 1/3, Ashabul Furudh, Ashabah, Hijab, `'Aul`, `Radd`, dan peringatan verifikasi ahli faraid.
7. **LKPD Kelompok, Kuis HOTS 15 Soal (A–E), Penilaian Rubrik 1–4, Refleksi, Laporan & Ekspor Excel/CSV/Cetak PDF**.
8. **Integrasi Google Sheets (17 Sheet Otomatis)** — URL Web App Google Apps Script dikonfigurasi langsung melalui menu **Pengaturan** oleh guru.

## Panduan Menghubungkan Google Sheets & Google Apps Script
1. Buat Google Spreadsheet baru di Google Drive Anda dan salin ID Spreadsheet dari URL-nya.
2. Buka **Extensions > Apps Script**, tempel isi file `google-apps-script/Code.gs`, lalu klik **Save**.
3. Pilih fungsi `setupDatabase` lalu klik **Run** (izinkan akses spreadsheet). Sebanyak 17 sheet beserta header akan otomatis dibuat.
4. Klik **Deploy > New deployment > Web app**:
   - *Execute as*: **Me**
   - *Who has access*: **Anyone**
5. Salin **Web App URL** (`https://script.google.com/macros/s/.../exec`), masuk sebagai Guru, buka menu **Pengaturan**, tempel URL tersebut, lalu klik **Simpan Konfigurasi**, **Tes Koneksi**, dan **Sinkronisasi**.

## Panduan Menjalankan Lokal & Deployment Hosting / cPanel (Node.js)
1. Pastikan Node.js 20+ tersedia.
2. Jalankan `npm install` lalu salin `.env.example` menjadi `.env`.
3. Untuk development lokal: `npm run dev` (berjalan di `http://localhost:3000`).
4. Untuk produksi / cPanel Node.js App:
   - Jalankan `npm run build`.
   - Atur Startup File ke `server.ts` (atau jalankan `npm start`).
   - Pastikan direktori `data/` dan `uploads/presentations/` memiliki izin tulis.
   - Atur variabel lingkungan `TEACHER_PASSWORD` jika ingin mengunci akun guru sejak awal; jika dikosongkan, halaman login guru menyediakan aktivasi kata sandi awal satu kali.

# Struktur Database Google Sheets — Mawaris Learning Portal

Seluruh 17 sheet di bawah ini dibuat secara otomatis oleh fungsi `setupDatabase()` di `google-apps-script/Code.gs`.

| No | Nama Sheet | Kolom Utama | Fungsi |
|---|---|---|---|
| 1 | `Users` | `id, username, name, title, role, passwordHash, salt, createdAt` | Akun guru (kata sandi disimpan dalam bentuk hash + salt, bukan teks biasa). |
| 2 | `Students` | `id, name, kelas, groupId, groupName, isLeader, lastLoginAt` | Daftar siswa aktif dan relasi kelompoknya. |
| 3 | `Groups` | `id, name, kelas, leaderId, leaderName, status, createdAt` | Master kelompok belajar kelas XII. |
| 4 | `GroupMembers` | `id, groupId, studentId, name, kelas, role, joinedAt` | Keanggotaan siswa per kelompok (validasi 1 siswa = 1 kelompok). |
| 5 | `Sessions` | `sessionId, sessionName, status, durationSec, startedAt, accumulatedSec, updatedAt` | Sinkronisasi timer pembelajaran 50 menit (waktu server). |
| 6 | `Materials` | `id, number, title, category, updatedAt` | Daftar 10 modul materi Bab 9 Mawaris & KKA. |
| 7 | `Presentations` | `id, title, description, order, type, fileName, fileUrl, embedUrl, uploadedBy, uploadedAt` | Metadata file PPT/PPTX, PDF, atau Google Slides yang diunggah guru. |
| 8 | `LKPD` | `id, groupId, groupName, kelas, leaderName, judulPermasalahan, identifikasiMasalah, analisisKasus, identifikasiAhliWaris, perhitunganPembagian, analisisKeadilan, berpikirKomputasional, kesimpulan, refleksiKelompok, status, teacherFeedback, updatedAt, submittedAt` | Lembar Kerja Peserta Didik kelompok beserta umpan balik guru. |
| 9 | `CalculatorHistory` | `id, savedBy, role, groupName, caseLabel, netEstate, heirSummary, statusNote, createdAt` | Riwayat simulasi Kalkulator Waris Umum. |
| 10 | `QuizQuestions` | `id, category, difficulty, question, correctKey` | Bank 15 soal HOTS pilihan ganda A–E. |
| 11 | `QuizResults` | `id, studentId, studentName, kelas, groupId, groupName, score, correctCount, wrongCount, totalQuestions, passed, durationSec, submittedAt` | Nilai kuis, jumlah benar/salah, ketuntasan KKM 75, dan durasi. |
| 12 | `GroupAssessments` | `id, groupId, groupName, pemahamanMateri, ketepatanAhliWaris, ketepatanPerhitungan, berpikirKomputasional, kerjaSamaKelompok, komunikasiPresentasi, sikapAmanah, totalScore, finalScore, predicate, teacherNotes, gradedBy, gradedAt` | Penilaian rubrik 7 aspek skala 1–4 per kelompok. |
| 13 | `IndividualAssessments` | `id, groupId, studentName, bonusScore, note, gradedBy, gradedAt` | Nilai tambahan/individu opsional dari guru. |
| 14 | `Reflections` | `id, studentId, studentName, kelas, groupId, groupName, q1Penting, q2Keadilan, q3Tantangan, q4KerjaSama, q5TeknologiKka, q6Karakter, submittedAt` | 6 butir refleksi pembelajaran individu siswa. |
| 15 | `Announcements` | `id, title, content, date, priority, author, createdAt` | Pengumuman kelas dari guru. |
| 16 | `Settings` | `key, value, updatedAt` | Pengaturan integrasi dan konfigurasi sesi. |
| 17 | `ActivityLogs` | `id, actor, role, action, detail, timestamp` | Riwayat aktivitas pembelajaran siswa dan guru. |

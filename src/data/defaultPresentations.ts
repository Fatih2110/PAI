import { PresentationItem } from '../types/portal';

export const DEFAULT_PRESENTATIONS: PresentationItem[] = [
  {
    id: 'pres-bab9-utama',
    title: 'Bab 9: Mawaris dan Keadilan dalam Keluarga (STEAM-R & KKA)',
    description:
      'Slide pembelajaran utama PAI-BP Kelas XII SMA Pesantren Terpadu Hayatan Thayyibah. Mencakup dalil, rukun, hijab, urutan tirkah, studi kasus Pak Hendra, dan pemodelan algoritma KKA.',
    order: 1,
    type: 'builtin',
    uploadedBy: 'Muliayawan Gumilar, M.Pd.',
    uploadedAt: '2026-12-08T08:00:00.000Z',
    slides: [
      {
        title: 'Mawaris dan Keadilan dalam Keluarga',
        subtitle: 'PAI-BP Kelas XII · Fase F · Pendekatan Kolaboratif STEAM-R & KKA',
        bullets: [
          'Sekolah: SMA Pesantren Terpadu Hayatan Thayyibah, Sukabumi',
          'Pengampu PAI-BP: Muliayawan Gumilar, M.Pd. · Pengampu KKA: Muhammad Ridwan Saputra, S.Kom.',
          'Durasi Pembelajaran: 50 Menit (Pendahuluan, Memahami, Mengaplikasi, Merefleksi, Penutup)',
        ],
        arabic: 'العِلْمُ أَمَانَةٌ وَالعَدْلُ أَسَاسُ السَّكِينَةِ',
        arabicRef: 'Ilmu adalah amanah, dan keadilan adalah fondasi ketenteraman keluarga',
        notes: 'Ajak siswa merenungkan mengapa harta peninggalan sering memicu perselisihan jika tanpa ilmu.',
      },
      {
        title: 'Tujuan Pembelajaran Hari Ini',
        subtitle: 'Integrasi Pemahaman Fikih, Karakter Amanah, dan Berpikir Komputasional',
        bullets: [
          'Menganalisis landasan hukum mawaris (QS. An-Nisa: 7, 11, 12, 176) beserta hikmah keadilan proporsional.',
          'Mengidentifikasi rukun, syarat, penghalang waris, Ashabul Furudh, Ashabah, dan hukum Hijab.',
          'Menghitung pembagian warisan melalui urutan pengelolaan tirkah secara akurat.',
          'Memodelkan logika faraid menggunakan dekomposisi dan percabangan IF-THEN serta etika penggunaan AI.',
        ],
      },
      {
        title: 'Landasan Hukum Utama: QS. An-Nisa Ayat 7',
        subtitle: 'Jaminan Hak Laki-laki dan Perempuan atas Peninggalan Keluarga',
        arabic: 'لِلرِّجَالِ نَصِيبٌ مِّمَّا تَرَكَ الْوَالِدَانِ وَالْأَقْرَبُونَ وَلِلنِّسَاءِ نَصِيبٌ مِّمَّا تَرَكَ الْوَالِدَانِ وَالْأَقْرَبُونَ مِمَّا قَلَّ مِنْهُ أَوْ كَثُرَ ۚ نَصِيبًا مَّفْرُوضًا',
        arabicRef: 'QS. An-Nisa: 7',
        bullets: [
          'Islam mengangkat martabat perempuan dan anak-anak dengan menetapkan bagian waris yang pasti.',
          'Ketentuan faraid berasal langsung dari Allah SWT untuk mencegah kesewenang-wenangan.',
          'Porsi berbeda (seperti 2:1 pada anak) selaras dengan beban tanggung jawab nafkah keluarga.',
        ],
      },
      {
        title: 'Urutan Wajib Pengelolaan Harta Peninggalan (Tirkah)',
        subtitle: 'Jangan langsung membagi harta sebelum 5 langkah ini tuntas!',
        bullets: [
          '1. Inventarisasi seluruh harta peninggalan secara jujur (fisik maupun aset digital).',
          '2. Pisahkan harta bersama pasangan (gono-gini) bila relevan.',
          '3. Lunasi biaya pengurusan jenazah secara wajar.',
          '4. Lunasi seluruh utang pewaris (utang bank, kerabat, zakat/nazar).',
          '5. Tunaikan wasiat sah kepada non-ahli waris (maksimal 1/3 harta bersih).',
          '6. Bagikan harta warisan bersih (mauruts) kepada ahli waris yang berhak.',
        ],
      },
      {
        title: 'Peta 6 Pecahan Pasti (Ashabul Furudh)',
        subtitle: 'Selalu periksa syarat keberlakuan setiap pecahan',
        bullets: [
          '1/2 → Suami (tanpa anak), 1 Anak Perempuan (tanpa anak laki-laki), 1 Saudara Pr (kalalah).',
          '1/4 → Suami (ada anak), Istri (tanpa anak).',
          '1/8 → Istri (ada anak/cucu dari anak laki-laki).',
          '2/3 → 2+ Anak Perempuan (tanpa anak laki-laki), 2+ Saudara Pr (kalalah).',
          '1/3 → Ibu (tanpa anak & saudara < 2), 2+ Saudara Seibu (kalalah).',
          '1/6 → Ayah/Kakek (ada anak), Ibu (ada anak atau ≥2 saudara), Nenek (tanpa Ibu), 1 Saudara Seibu.',
        ],
      },
      {
        title: 'Kaidah Hijab (Penghalangan) & Kasus Khusus',
        subtitle: 'Memahami siapa yang menggugurkan atau mengurangi bagian pihak lain',
        bullets: [
          'Hijab Nuqshan (mengurangi): keberadaan anak menurunkan suami (1/2 → 1/4) dan istri (1/4 → 1/8).',
          'Hijab Hirman (menggugurkan): Ayah menghijab Kakek & Saudara; Anak Laki-laki menghijab Cucu & Saudara; Ibu menghijab Nenek.',
          'Kaidah \'Aul: diterapkan ketika total pecahan fardh > 1 (penyebut dinaikkan proporsional).',
          'Kaidah Radd: sisa harta dikembalikan ke Ashabul Furudh nasab (selain pasangan) bila tidak ada Ashabah.',
        ],
      },
      {
        title: 'Studi Kasus Ilustratif: Keluarga Pak Hendra',
        subtitle: 'Harta Warisan Bersih: Rp160.000.000 · Ahli Waris: Istri, 2 Anak Laki-laki, 1 Anak Perempuan',
        bullets: [
          'Bagian Istri (Ashabul Furudh, ada anak): 1/8 × Rp160.000.000 = Rp20.000.000.',
          'Sisa untuk Ashabah (Anak-anak): Rp160.000.000 − Rp20.000.000 = Rp140.000.000.',
          'Total Bobot Rasio 2:1 = (2 × 2) + (1 × 1) = 5 bagian → 1 bagian = Rp28.000.000.',
          'Tiap Anak Laki-laki = Rp56.000.000 · Anak Perempuan = Rp28.000.000.',
          'Total terverifikasi = Rp20jt + Rp56jt + Rp56jt + Rp28jt = Rp160.000.000 (100%).',
        ],
      },
      {
        title: 'Berpikir Komputasional & KKA pada Mawaris',
        subtitle: 'Mengubah aturan fikih menjadi alur logika IF-THEN yang terverifikasi',
        bullets: [
          'Dekomposisi: memecah masalah menjadi Tirkah → Validasi Penghalang → Hijab → Furudh → Ashabah.',
          'Pengenalan Pola: pola perubahan pecahan akibat ada/tidaknya keturunan atau saudara.',
          'Logika IF-THEN: JIKA (ada_keturunan) MAKA istri = 1/8 SELAIN ITU istri = 1/4.',
          'Etika AI: Kalkulator dan AI adalah alat bantu belajar; pembagian nyata tetap wajib diverifikasi ahli faraid.',
        ],
      },
      {
        title: 'Misi Kolaborasi Kelompok (LKPD & Kuis)',
        subtitle: 'Mari berdiskusi dengan adab, amanah, dan ketelitian!',
        bullets: [
          'Buka menu LKPD Kelompok: diskusikan studi kasus, isi analisis ahli waris, dan rumuskan algoritma IF-THEN.',
          'Uji perhitungan kelompok menggunakan menu Kalkulator Waris Umum.',
          'Selesaikan 15 soal Kuis Interaktif dan tulis Refleksi Pembelajaran individu.',
          'Ingat: Mawaris menjaga hak dengan ilmu, dan menjaga persaudaraan dengan amanah.',
        ],
      },
    ],
  },
];

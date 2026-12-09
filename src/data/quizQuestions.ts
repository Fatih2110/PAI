import { QuizQuestion } from '../types/portal';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    category: 'Pengertian Mawaris',
    difficulty: 'Dasar',
    question:
      'Sebelum wafat, Pak Karim menyerahkan sebuah sepeda motor kepada keponakannya secara langsung dan diserahterimakan hari itu juga. Dalam fikih Islam, peralihan kepemilikan harta tersebut termasuk kategori...',
    options: [
      { key: 'A', text: 'Warisan (Mawaris) karena diberikan kepada kerabat dekat' },
      { key: 'B', text: 'Hibah karena diberikan secara sukarela saat pemberi masih hidup' },
      { key: 'C', text: 'Wasiat karena nilainya tidak melebihi sepertiga kekayaan' },
      { key: 'D', text: 'Tirkah karena termasuk harta yang ditinggalkan keluarga' },
      { key: 'E', text: 'Ashabah karena keponakan merupakan kerabat laki-laki' },
    ],
    correctKey: 'B',
    explanation:
      'Hibah adalah pemberian kepemilikan harta secara sukarela yang langsung berlaku saat pemberi masih hidup, berbeda dengan wasiat dan warisan yang baru berlaku setelah pemilik wafat.',
  },
  {
    id: 2,
    category: 'Dalil Al-Qur\'an',
    difficulty: 'Dasar',
    arabic: 'لِلرِّجَالِ نَصِيبٌ مِّمَّا تَرَكَ الْوَالِدَانِ وَالْأَقْرَبُونَ وَلِلنِّسَاءِ نَصِيبٌ',
    question:
      'Potongan QS. An-Nisa ayat 7 di atas menegaskan prinsip keadilan mendasar dalam hukum waris Islam, yaitu...',
    options: [
      { key: 'A', text: 'Hanya anak sulung laki-laki yang berhak mengelola harta orang tua' },
      { key: 'B', text: 'Perempuan hanya memperoleh bagian apabila harta peninggalan berjumlah besar' },
      { key: 'C', text: 'Baik laki-laki maupun perempuan memiliki hak waris pasti atas harta orang tua dan kerabat' },
      { key: 'D', text: 'Seluruh harta peninggalan harus dibagi sama rata tanpa membedakan peran' },
      { key: 'E', text: 'Kerabat jauh lebih diutamakan daripada anak kandung yang masih kecil' },
    ],
    correctKey: 'C',
    explanation:
      'QS. An-Nisa ayat 7 secara tegas menjamin hak waris bagi laki-laki maupun perempuan dari harta peninggalan orang tua dan kerabat, baik sedikit maupun banyak.',
  },
  {
    id: 3,
    category: 'Rukun & Syarat Waris',
    difficulty: 'Menengah',
    question:
      'Bu Ratna merawat seorang anak angkat bernama Dika sejak bayi dengan penuh kasih sayang. Saat Bu Ratna wafat, bagaimana status hak Dika terhadap harta warisan Bu Ratna menurut fikih mawaris?',
    options: [
      { key: 'A', text: 'Mendapat bagian penuh sebagai Ashabah setara anak kandung laki-laki' },
      { key: 'B', text: 'Mendapat bagian pasti 1/6 dari total harta peninggalan' },
      { key: 'C', text: 'Bukan ahli waris nasab, namun dapat menerima bagian melalui wasiat (maksimal 1/3) atau hibah saat hidup' },
      { key: 'D', text: 'Menghijab hak saudara kandung Bu Ratna secara penuh' },
      { key: 'E', text: 'Sama sekali tidak boleh menerima pemberian apa pun dari harta Bu Ratna' },
    ],
    correctKey: 'C',
    explanation:
      'Sebab mewarisi adalah nasab, pernikahan sah, atau wala\'. Anak angkat tidak termasuk ahli waris nasab, tetapi Islam membuka jalan keadilan melalui hibah saat hidup atau wasiat (maksimal 1/3 harta).',
  },
  {
    id: 4,
    category: 'Penghalang Waris',
    difficulty: 'Menengah',
    question:
      'Seorang pewaris wafat meninggalkan tiga orang anak. Diketahui salah satu anak terbukti secara hukum membunuh pewaris secara sengaja demi segera menguasai hartanya. Status hukum anak tersebut adalah...',
    options: [
      { key: 'A', text: 'Tetap mendapat bagian karena ikatan darah tidak dapat putus' },
      { key: 'B', text: 'Bagiannya dikurangi separuh sebagai bentuk sanksi moral' },
      { key: 'C', text: 'Gugur hak warisnya karena pembunuhan merupakan penghalang waris (mawani\'ul irts)' },
      { key: 'D', text: 'Hanya terhalang jika ahli waris lain mengajukan keberatan tertulis' },
      { key: 'E', text: 'Dialihkan haknya menjadi penerima wasiat wajibah sebesar 1/3' },
    ],
    correctKey: 'C',
    explanation:
      'Pembunuhan merupakan salah satu penghalang waris (mawani\'ul irts). Berdasarkan hadis Nabi SAW, pembunuh tidak berhak mendapatkan warisan sedikit pun dari orang yang dibunuhnya.',
  },
  {
    id: 5,
    category: 'Tata Cara Tirkah',
    difficulty: 'Menengah',
    question:
      'Almarhum Pak Sulaiman meninggalkan harta pribadi Rp150.000.000, biaya pemakaman wajar Rp5.000.000, utang usaha Rp25.000.000, dan wasiat untuk panti asuhan Rp50.000.000. Jika seluruh ahli waris tidak menyetujui wasiat melebihi batas syariat, berapakah harta warisan bersih yang dibagikan?',
    options: [
      { key: 'A', text: 'Rp70.000.000' },
      { key: 'B', text: 'Rp80.000.000' },
      { key: 'C', text: 'Rp100.000.000' },
      { key: 'D', text: 'Rp120.000.000' },
      { key: 'E', text: 'Rp90.000.000' },
    ],
    correctKey: 'B',
    explanation:
      'Sisa setelah biaya jenazah dan utang = Rp150jt − Rp5jt − Rp25jt = Rp120jt. Batas maksimal wasiat syariat adalah 1/3 × Rp120jt = Rp40jt. Maka harta warisan bersih = Rp120jt − Rp40jt = Rp80.000.000.',
  },
  {
    id: 6,
    category: 'Ashabul Furudh',
    difficulty: 'Menengah',
    question:
      'Seorang istri wafat meninggalkan seorang suami, ayah, ibu, dan satu anak perempuan. Berapakah bagian pasti (fardh) yang diterima oleh suami berdasarkan QS. An-Nisa ayat 12?',
    options: [
      { key: 'A', text: '1/2 karena tidak memiliki anak laki-laki' },
      { key: 'B', text: '1/4 karena istri yang wafat meninggalkan keturunan (anak perempuan)' },
      { key: 'C', text: '1/8 karena terdapat ayah dan ibu yang masih hidup' },
      { key: 'D', text: '1/6 sebagai Ashabul Furudh bersama kedua orang tua' },
      { key: 'E', text: 'Ashabah mengambil sisa harta setelah bagian anak perempuan' },
    ],
    correctKey: 'B',
    explanation:
      'Menurut QS. An-Nisa ayat 12, bagian suami adalah 1/2 jika istri tidak punya keturunan, dan turun menjadi 1/4 (Hijab Nuqshan) jika istri memiliki anak (baik laki-laki maupun perempuan).',
  },
  {
    id: 7,
    category: 'Ashabul Furudh & Syarat',
    difficulty: 'HOTS',
    question:
      'Seorang pewaris wafat tanpa meninggalkan anak dan cucu, namun meninggalkan Ayah, Ibu, dan tiga orang saudara kandung. Berapakah bagian Ibu pada kasus tersebut?',
    options: [
      { key: 'A', text: '1/3 karena pewaris tidak memiliki anak' },
      { key: 'B', text: '1/6 karena terdapat dua orang atau lebih saudara pewaris meskipun saudara terhijab oleh Ayah' },
      { key: 'C', text: '1/2 karena Ibu satu-satunya ahli waris perempuan' },
      { key: 'D', text: '1/4 karena bersama Ayah sebagai pasangan' },
      { key: 'E', text: 'Terhijab penuh oleh keberadaan Ayah' },
    ],
    correctKey: 'B',
    explanation:
      'Berdasarkan QS. An-Nisa: 11, kehadiran dua saudara atau lebih menurunkan bagian Ibu dari 1/3 menjadi 1/6 (Hijab Nuqshan), meskipun para saudara tersebut terhijab hirman oleh Ayah.',
  },
  {
    id: 8,
    category: 'Hukum Hijab',
    difficulty: 'Menengah',
    question:
      'Ketika seorang ayah wafat meninggalkan Istri, Anak Laki-laki, Kakek (ayah dari pewaris), dan dua Saudara Laki-laki Kandung, siapakah ahli waris yang berstatus Mahjub Hirman (terhalang penuh)?',
    options: [
      { key: 'A', text: 'Istri dan Kakek' },
      { key: 'B', text: 'Kakek saja' },
      { key: 'C', text: 'Dua Saudara Laki-laki Kandung karena terhalang oleh Anak Laki-laki' },
      { key: 'D', text: 'Anak Laki-laki karena masih ada Kakek' },
      { key: 'E', text: 'Tidak ada yang terhalang karena semuanya kerabat dekat' },
    ],
    correctKey: 'C',
    explanation:
      'Anak laki-laki menghijab hirman seluruh saudara (kandung, seayah, seibu). Adapun Kakek tidak terhalang oleh anak laki-laki (ia hanya terhalang oleh Ayah), sehingga Kakek tetap memperoleh 1/6.',
  },
  {
    id: 9,
    category: 'Perhitungan Waris',
    difficulty: 'HOTS',
    question:
      'Almarhum Pak Hendra meninggalkan harta warisan bersih Rp160.000.000 dengan ahli waris Istri, 2 Anak Laki-laki, dan 1 Anak Perempuan. Berapakah besar bagian yang diterima oleh masing-masing Anak Laki-laki?',
    options: [
      { key: 'A', text: 'Rp20.000.000' },
      { key: 'B', text: 'Rp28.000.000' },
      { key: 'C', text: 'Rp40.000.000' },
      { key: 'D', text: 'Rp56.000.000' },
      { key: 'E', text: 'Rp70.000.000' },
    ],
    correctKey: 'D',
    explanation:
      'Istri mendapat 1/8 × Rp160jt = Rp20jt. Sisa = Rp140jt dibagi 5 bagian bobot (2+2+1). 1 bobot = Rp28jt (Anak Perempuan), sehingga tiap Anak Laki-laki mendapat 2 × Rp28jt = Rp56.000.000.',
  },
  {
    id: 10,
    category: 'Konsep Aul & Radd',
    difficulty: 'HOTS',
    question:
      'Dalam suatu kasus waris, seorang istri wafat meninggalkan Suami (1/2), dua Saudara Perempuan Kandung (2/3), dan Ibu (1/6). Total pecahan menjadi 3/6 + 4/6 + 1/6 = 8/6 (melebihi 1). Mekanisme penyelesaian faraid yang tepat adalah...',
    options: [
      { key: 'A', text: 'Menggugurkan bagian Ibu karena paling kecil' },
      { key: 'B', text: 'Menerapkan kaidah \'Aul dengan menaikkan asal masalah dari 6 menjadi 8 secara proporsional' },
      { key: 'C', text: 'Menerapkan kaidah Radd dengan menambahkan bagian Suami' },
      { key: 'D', text: 'Membagi rata harta kepada seluruh ahli waris masing-masing 1/4' },
      { key: 'E', text: 'Menyerahkan seluruh harta ke Baitul Mal karena tidak bisa dihitung' },
    ],
    correctKey: 'B',
    explanation:
      'Ketika jumlah pecahan Ashabul Furudh melebihi 1, diterapkan kaidah \'Aul: asal masalah (penyebut) dinaikkan sesuai jumlah pembilang (6 menjadi 8), sehingga Suami 3/8, 2 Saudara Perempuan 4/8, dan Ibu 1/8.',
  },
  {
    id: 11,
    category: 'Konsep Ashabah',
    difficulty: 'Menengah',
    question:
      'Seorang pewaris meninggalkan 1 Anak Perempuan, 1 Ibu, dan 1 Saudara Perempuan Kandung (tanpa ayah dan tanpa anak laki-laki). Status Saudara Perempuan Kandung dalam kondisi bersama Anak Perempuan ini adalah...',
    options: [
      { key: 'A', text: 'Mahjub Hirman oleh Anak Perempuan' },
      { key: 'B', text: 'Ashabul Furudh dengan bagian tetap 1/2' },
      { key: 'C', text: 'Ashabah ma\'a ghairih yang menerima sisa harta setelah fardh Anak Perempuan (1/2) dan Ibu (1/6)' },
      { key: 'D', text: 'Ashabah bi-ghairih dengan rasio 1:2 bersama Ibu' },
      { key: 'E', text: 'Hanya menerima bagian 1/8 sebagai kerabat jauh' },
    ],
    correctKey: 'C',
    explanation:
      'Saudara perempuan kandung/seayah ketika bersama anak perempuan atau cucu perempuan (tanpa ayah dan tanpa saudara laki-laki sederajat) menjadi Ashabah ma\'a ghairih dan mengambil sisa (di sini sisa 2/6 = 1/3).',
  },
  {
    id: 12,
    category: 'Prinsip Keadilan Keluarga',
    difficulty: 'HOTS',
    question:
      'Setelah dihitung secara syariat, seluruh ahli waris mengetahui hak masing-masing. Namun karena adik bungsu masih kuliah dan membutuhkan biaya pendidikan, para kakak secara ikhlas dan sadar sepakat memberikan sebagian hak mereka kepada adik bungsu. Dalam Islam, sikap ini menunjukkan...',
    options: [
      { key: 'A', text: 'Pelanggaran terhadap hukum waris Al-Qur\'an' },
      { key: 'B', text: 'Bentuk musyawarah (tashaluh/hibah sukarela) yang dibolehkan setelah setiap ahli waris mengetahui haknya secara transparan' },
      { key: 'C', text: 'Pembatalan status ahli waris para kakak secara permanen' },
      { key: 'D', text: 'Kewajiban hukum yang harus dipaksakan oleh ketua keluarga' },
      { key: 'E', text: 'Penggantian ilmu faraid dengan adat lokal sepenuhnya' },
    ],
    correctKey: 'B',
    explanation:
      'Syariat menjamin transparansi hak masing-masing terlebih dahulu. Setelah hak diketahui secara jelas, ahli waris yang dewasa boleh merelakan/menghibahkan sebagian haknya secara sukarela (tashaluh/takharuj) demi kemaslahatan keluarga.',
  },
  {
    id: 13,
    category: 'Mawaris Modern & Etika AI',
    difficulty: 'HOTS',
    question:
      'Sebuah keluarga menggunakan chatbot AI untuk menghitung pembagian waris yang melibatkan harta bersama, aset saham digital, dan kakek bersama saudara. Sikap literasi digital dan etika keislaman yang paling tepat adalah...',
    options: [
      { key: 'A', text: 'Langsung mengeksekusi hasil AI karena komputer tidak pernah keliru' },
      { key: 'B', text: 'Menolak segala bentuk teknologi dan kalkulator dalam belajar faraid' },
      { key: 'C', text: 'Menjadikan hasil AI sebagai simulasi awal belajar, lalu memverifikasi data dan hukumnya kepada ahli faraid atau Pengadilan Agama' },
      { key: 'D', text: 'Mengabaikan aset saham digital karena tidak disebut pada masa klasik' },
      { key: 'E', text: 'Mengunggah dokumen pribadi keluarga dan PIN rekening ke AI publik' },
    ],
    correctKey: 'C',
    explanation:
      'AI dan kalkulator digital sangat bermanfaat sebagai alat bantu belajar dan simulasi, tetapi tidak boleh menggantikan otoritas ahli faraid/ulama/Pengadilan Agama terutama pada kasus kompleks atau khilafiyah, serta privasi data harus dijaga.',
  },
  {
    id: 14,
    category: 'Berpikir Komputasional (KKA)',
    difficulty: 'HOTS',
    question:
      'Saat merancang program kalkulator waris, seorang siswa memecah sistem menjadi 4 modul terpisah: (1) Hitung Tirkah Bersih, (2) Cek Penghalang & Hijab, (3) Hitung Furudh, dan (4) Hitung Ashabah/Aul/Radd. Pendekatan berpikir komputasional yang diterapkan adalah...',
    options: [
      { key: 'A', text: 'Enkripsi Data' },
      { key: 'B', text: 'Dekomposisi (Decomposition)' },
      { key: 'C', text: 'Debugging Acak' },
      { key: 'D', text: 'Overfitting Model' },
      { key: 'E', text: 'Kompresi Memori' },
    ],
    correctKey: 'B',
    explanation:
      'Dekomposisi adalah keterampilan memecah masalah kompleks menjadi bagian-bagian kecil yang lebih terstruktur dan mudah dipecahkan maupun diuji satu per satu.',
  },
  {
    id: 15,
    category: 'Logika Algoritma IF-THEN',
    difficulty: 'HOTS',
    question:
      'Perhatikan pseudocode berikut:\nJIKA (istri > 0) MAKA\n  JIKA (anak_laki > 0 ATAU anak_perempuan > 0 ATAU cucu_dari_anak_laki > 0) MAKA bagian = 1/8\n  SELAIN ITU bagian = 1/4\nAKHIR JIKA\nJika pewaris meninggalkan 2 orang istri dan 1 anak perempuan (tanpa anak laki-laki), hasil yang tepat dari logika di atas adalah...',
    options: [
      { key: 'A', text: 'Masing-masing istri mendapat 1/8 sehingga total 1/4' },
      { key: 'B', text: 'Masing-masing istri mendapat 1/4 sehingga total 1/2' },
      { key: 'C', text: 'Total bagian kedua istri adalah 1/8, sehingga masing-masing menerima 1/16' },
      { key: 'D', text: 'Total bagian kedua istri adalah 1/4 karena tidak ada anak laki-laki' },
      { key: 'E', text: 'Kedua istri menjadi mahjub karena ada anak perempuan' },
    ],
    correctKey: 'C',
    explanation:
      'Karena kondisi anak_perempuan > 0 bernilai TRUE, maka blok THEN dieksekusi: bagian kolektif kategori istri adalah 1/8. Untuk 2 orang istri, porsi 1/8 dibagi rata sehingga masing-masing menerima 1/16.',
  },
];

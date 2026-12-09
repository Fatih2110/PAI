export interface QuranVerseItem {
  surah: string;
  ayah: string;
  arabic: string;
  translation: string;
  contentSummary: string;
  justicePrinciple: string;
}

export interface FurudhRow {
  fraction: string;
  recipients: { heir: string; conditions: string }[];
}

export interface MaterialSection {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  category: 'Dasar Fikih' | 'Dalil & Hukum' | 'Perhitungan' | 'Keadilan & Modern' | 'STEAM-R & KKA';
  estimatedMin: number;
  starterQuestion: string;
  summary: string;
  keyPoints: { heading: string; body: string; example?: string }[];
  comparisonTable?: {
    headers: string[];
    rows: string[][];
  };
  verses?: QuranVerseItem[];
  furudhTable?: FurudhRow[];
  flowSteps?: { step: number; title: string; detail: string }[];
  workedExample?: {
    title: string;
    scenario: string;
    netEstate: string;
    steps: string[];
    table: { heir: string; status: string; fraction: string; amount: string }[];
    cautionNote: string;
  };
  pseudocode?: string;
  flowchartSteps?: { id: string; type: 'start' | 'input' | 'process' | 'decision' | 'output' | 'end'; label: string }[];
  characterValues?: { name: string; description: string; dailyPractice: string }[];
  reflectiveQuestion: string;
}

export const LEARNING_MATERIALS: MaterialSection[] = [
  {
    id: 'materi-1',
    number: 1,
    title: 'Pengertian Mawaris dan Istilah Kunci',
    subtitle: 'Memahami konsep dasar harta peninggalan, ilmu faraid, serta perbedaan hibah, wasiat, dan warisan.',
    category: 'Dasar Fikih',
    estimatedMin: 6,
    starterQuestion:
      'Mengapa peralihan harta setelah seseorang wafat sering memicu perselisihan jika keluarga tidak memahami perbedaan antara hibah, wasiat, dan warisan?',
    summary:
      'Mawaris adalah aturan syariat Islam yang mengatur perpindahan hak kepemilikan harta dari seseorang yang telah wafat kepada anggota keluarga yang berhak menerimanya secara adil, transparan, dan terukur.',
    keyPoints: [
      {
        heading: 'Mawaris & Ilmu Faraid',
        body: 'Secara bahasa, mawaris adalah bentuk jamak dari mirats yang berarti harta yang diwariskan. Ilmu yang mempelajari siapa saja yang berhak mewarisi, siapa yang terhalang, serta besaran bagian masing-masing disebut Ilmu Faraid.',
        example: 'Ketika seorang kepala keluarga wafat meninggalkan rumah dan tabungan, Ilmu Faraid menjadi panduan menghitung hak istri, orang tua, dan anak-anaknya.',
      },
      {
        heading: 'Pewaris (Muwarrits) dan Ahli Waris (Warits)',
        body: 'Pewaris adalah orang yang meninggal dunia dan meninggalkan harta atau hak yang dapat diwariskan. Ahli waris adalah orang yang masih hidup saat pewaris wafat dan memiliki hubungan nasab atau pernikahan sah dengan pewaris.',
      },
      {
        heading: 'Harta Peninggalan (Tirkah) dan Harta Warisan (Mauruts)',
        body: 'Tirkah adalah seluruh harta benda dan hak yang ditinggalkan pewaris sebelum dikurangi kewajiban. Setelah dikurangi hak harta bersama, biaya pengurusan jenazah, utang, dan wasiat yang sah, barulah tersisa harta warisan bersih (mauruts) yang siap dibagikan.',
        example: 'Pak Ahmad meninggalkan tabungan Rp100 juta dan utang Rp15 juta. Nilai Rp100 juta disebut tirkah, sedangkan sisa setelah pelunasan utang dan biaya jenazah merupakan harta warisan bersih.',
      },
    ],
    comparisonTable: {
      headers: ['Aspek Pembeda', 'Hibah', 'Wasiat', 'Warisan (Mawaris)'],
      rows: [
        ['Waktu berlaku', 'Saat pemberi masih hidup', 'Setelah pewasiat wafat', 'Setelah pewaris wafat'],
        ['Penerima', 'Siapa saja (keluarga atau orang lain)', 'Bukan ahli waris (kecuali disetujui seluruh ahli waris)', 'Ahli waris yang ditetapkan syariat'],
        ['Batas jumlah', 'Tidak dibatasi selama adil dan tidak merugikan', 'Maksimal 1/3 dari harta bersih setelah utang', 'Seluruh sisa harta warisan bersih sesuai porsi faraid'],
        ['Dasar penentuan', 'Kehendak sukarela pemberi', 'Pesan tertulis/lisan sebelum wafat', 'Ketentuan Al-Qur\'an, Hadis, dan Ijma\''],
      ],
    },
    reflectiveQuestion:
      'Menurut pemahamanmu, mengapa Islam membedakan secara tegas antara hibah saat hidup, wasiat maksimal 1/3, dan pembagian warisan setelah wafat?',
  },
  {
    id: 'materi-2',
    number: 2,
    title: 'Landasan Hukum Mawaris dalam Al-Qur\'an',
    subtitle: 'Menelaah ayat-ayat pokok faraid di Surah An-Nisa beserta nilai keadilan di dalamnya.',
    category: 'Dalil & Hukum',
    estimatedMin: 7,
    starterQuestion:
      'Mengapa Allah SWT merinci ketentuan pembagian warisan langsung di dalam Al-Qur\'an, bukan menyerahkannya sepenuhnya kepada tradisi masyarakat?',
    summary:
      'Hukum mawaris memiliki landasan qath\'i (jelas dan tegas) dalam Al-Qur\'an, khususnya Surah An-Nisa ayat 7, 11, 12, dan 176. Ayat-ayat ini menjadi tonggak revolusi keadilan yang menjamin hak perempuan dan anak-anak.',
    keyPoints: [
      {
        heading: 'Kedudukan Dalil Faraid',
        body: 'Berbeda dengan banyak aturan muamalah yang bersifat garis besar, pembagian waris dijelaskan secara rinci dengan pecahan matematis (1/2, 1/4, 1/8, 2/3, 1/3, 1/6) agar tidak mudah dimanipulasi oleh pihak yang lebih kuat.',
      },
    ],
    verses: [
      {
        surah: 'QS. An-Nisa',
        ayah: 'Ayat 7',
        arabic:
          'لِلرِّجَالِ نَصِيبٌ مِّمَّا تَرَكَ الْوَالِدَانِ وَالْأَقْرَبُونَ وَلِلنِّسَاءِ نَصِيبٌ مِّمَّا تَرَكَ الْوَالِدَانِ وَالْأَقْرَبُونَ مِمَّا قَلَّ مِنْهُ أَوْ كَثُرَ ۚ نَصِيبًا مَّفْرُوضًا',
        translation:
          'Bagi laki-laki ada bagian dari harta peninggalan ibu-bapak dan kerabatnya, dan bagi perempuan juga ada bagian dari harta peninggalan ibu-bapak dan kerabatnya, baik sedikit maupun banyak menurut bagian yang telah ditetapkan.',
        contentSummary:
          'Menegaskan bahwa laki-laki maupun perempuan sama-sama memiliki hak hukum yang pasti atas peninggalan orang tua dan kerabat, tanpa memandang besar kecilnya harta.',
        justicePrinciple:
          'Menghapus tradisi diskriminatif masa jahiliah yang merampas hak waris perempuan dan anak kecil.',
      },
      {
        surah: 'QS. An-Nisa',
        ayah: 'Ayat 11',
        arabic:
          'يُوصِيكُمُ اللَّهُ فِي أَوْلَادِكُمْ ۖ لِلذَّكَرِ مِثْلُ حَظِّ الْأُنثَيَيْنِ ۚ فَإِن كُنَّ نِسَاءً فَوْقَ اثْنَتَيْنِ فَلَهُنَّ ثُلُثَا مَا تَرَكَ ۖ وَإِن كَانَتْ وَاحِدَةً فَلَهَا النِّصْفُ ۚ وَلِأَبَوَيْهِ لِكُلِّ وَاحِدٍ مِّنْهُمَا السُّدُسُ مِمَّا تَرَكَ إِن كَانَ لَهُ وَلَدٌ',
        translation:
          'Allah menetapkan bagimu tentang pembagian warisan untuk anak-anakmu: bagian seorang anak laki-laki sebanding dengan bagian dua anak perempuan. Jika anak semuanya perempuan lebih dari dua, bagi mereka dua pertiga harta yang ditinggalkan; jika seorang saja, ia memperoleh setengah. Untuk kedua ibu-bapak, masing-masing seperenam jika pewaris memiliki anak (dan berlaku syarat lanjutan setelah wasiat dan utang).',
        contentSummary:
          'Merinci bagian anak laki-laki dan anak perempuan, bagian kedua orang tua (ayah dan ibu), serta syarat pelunasan utang dan wasiat sebelum pembagian.',
        justicePrinciple:
          'Keadilan proporsional: porsi bagian diselaraskan dengan beban tanggung jawab nafkah keluarga dalam struktur syariat.',
      },
      {
        surah: 'QS. An-Nisa',
        ayah: 'Ayat 12',
        arabic:
          'وَلَكُمْ نِصْفُ مَا تَرَكَ أَزْوَاجُكُمْ إِن لَّمْ يَكُن لَّهُنَّ وَلَدٌ ۚ فَإِن كَانَ لَهُنَّ وَلَدٌ فَلَكُمُ الرُّبُعُ مِمَّا تَرَكْنَ ۚ مِن بَعْدِ وَصِيَّةٍ يُوصِينَ بِهَا أَوْ دَيْنٍ ۚ وَلَهُنَّ الرُّبُعُ مِمَّا تَرَكْتُمْ إِن لَّمْ يَكُن لَّكُمْ وَلَدٌ ۚ فَإِن كَانَ لَكُمْ وَلَدٌ فَلَهُنَّ الثُّمُنُ مِمَّا تَرَكْتُم',
        translation:
          'Bagimu (para suami) seperdua dari harta peninggalan istri-istrimu jika mereka tidak mempunyai anak; jika mereka mempunyai anak, kamu mendapat seperempat setelah dipenuhi wasiat atau utang. Para istri memperoleh seperempat dari harta peninggalanmu jika kamu tidak mempunyai anak; jika kamu mempunyai anak, para istri memperoleh seperdelapan.',
        contentSummary:
          'Mengatur secara tegas hak waris pasangan (suami dan istri) serta hak saudara seibu dalam kondisi kalalah (tidak memiliki anak dan ayah).',
        justicePrinciple:
          'Menjamin perlindungan ekonomi bagi pasangan yang ditinggalkan sekaligus menjaga porsi generasi penerus (anak).',
      },
      {
        surah: 'QS. An-Nisa',
        ayah: 'Ayat 176',
        arabic:
          'يَسْتَفْتُونَكَ قُلِ اللَّهُ يُفْتِيكُمْ فِي الْكَلَالَةِ ۚ إِنِ امْرُؤٌ هَلَكَ لَيْسَ لَهُ وَلَدٌ وَلَهُ أُخْتٌ فَلَهَا نِصْفُ مَا تَرَكَ ۚ وَهُوَ يَرِثُهَا إِن لَّمْ يَكُن لَّهَا وَلَدٌ',
        translation:
          'Mereka meminta fatwa kepadamu mengenai kalalah. Katakanlah: Allah memberi fatwa kepadamu tentang kalalah; jika seseorang wafat tanpa memiliki anak (dan ayah) lalu ia mempunyai saudara perempuan kandung/seayah, maka baginya setengah harta peninggalan, dan saudara laki-laki mewarisinya jika saudara perempuan itu tidak memiliki anak.',
        contentSummary:
          'Menjelaskan hukum waris bagi saudara kandung dan saudara seayah ketika pewaris berstatus kalalah (tidak meninggalkan keturunan maupun ayah).',
        justicePrinciple:
          'Menjaga ikatan kekerabatan vertikal dan horizontal sehingga harta tetap bermanfaat bagi keluarga terdekat saat tidak ada keturunan.',
      },
    ],
    reflectiveQuestion:
      'Bagaimana cara kita menjelaskan kepada teman atau kerabat bahwa perbedaan porsi waris dalam QS. An-Nisa: 11 mencerminkan keadilan proporsional, bukan ketidakadilan?',
  },
  {
    id: 'materi-3',
    number: 3,
    title: 'Rukun, Sebab, Syarat, dan Penghalang Waris',
    subtitle: 'Memastikan keabsahan proses pewarisan sebelum satu rupiah pun dibagikan.',
    category: 'Dasar Fikih',
    estimatedMin: 6,
    starterQuestion:
      'Apakah setiap orang yang dekat dengan almarhum otomatis berhak menerima warisan? Faktor apa saja yang mengesahkan atau menggugurkan hak tersebut?',
    summary:
      'Sebelum menghitung pecahan faraid, keluarga wajib memeriksa rukun, sebab, syarat, dan penghalang (mawani\'ul irts). Kesalahan pada tahap identifikasi akan membuat seluruh perhitungan meleset.',
    keyPoints: [
      {
        heading: 'Tiga Rukun Waris',
        body: '1) Al-Muwarrits (Pewaris yang telah wafat), 2) Al-Warits (Ahli waris yang masih hidup dan berhak), dan 3) Al-Mauruts (Harta peninggalan bersih yang halal dan bernilai). Jika salah satu rukun tidak terpenuhi, pewarisan tidak terjadi.',
      },
      {
        heading: 'Tiga Sebab Mendapatkan Warisan (Asbabul Irts)',
        body: '1) Hubungan Nasab/Kekerabatan darah yang sah (orang tua, anak, saudara, paman), 2) Pernikahan yang sah secara syariat meski belum berkumpul (suami/istri), dan 3) Wala\' (hubungan memerdekakan budak dalam konteks fikih klasik).',
      },
      {
        heading: 'Tiga Syarat Terjadinya Pewarisan',
        body: '1) Pewaris benar-benar dipastikan wafat (secara hakiki maupun penetapan hakim bagi orang hilang), 2) Ahli waris dipastikan masih hidup ketika pewaris wafat (termasuk janin dalam kandungan yang lahir hidup), dan 3) Diketahui secara jelas hubungan kekerabatan serta tidak ada penghalang waris.',
      },
      {
        heading: 'Penghalang Waris (Mawani\'ul Irts)',
        body: '1) Pembunuhan: ahli waris yang membunuh pewaris secara sengaja/melawan hukum gugur hak warisnya; 2) Perbedaan agama: muslim tidak mewarisi non-muslim dan sebaliknya (namun tetap dapat diberi wasiat wajibah/hibah sesuai ketentuan); 3) Perbudakan (dalam fikih klasik).',
        example: 'Anak angkat bukan ahli waris nasab, sehingga tidak menerima bagian faraid, tetapi dapat diberikan hibah semasa hidup atau wasiat (maksimal 1/3 harta) sebagai bentuk kasih sayang.',
      },
    ],
    reflectiveQuestion:
      'Mengapa syariat Islam melarang pelaku pembunuhan mewarisi harta korbannya, dan nilai moral apa yang dilindungi oleh aturan tersebut?',
  },
  {
    id: 'materi-4',
    number: 4,
    title: 'Golongan Ahli Waris, Hijab, dan Bagian Pasti',
    subtitle: 'Membedakan Ashabul Furudh, Ashabah, Hijab Hirman/Nuqshan, serta 6 pecahan faraid beserta syaratnya.',
    category: 'Dalil & Hukum',
    estimatedMin: 8,
    starterQuestion:
      'Mengapa kehadiran anak laki-laki atau ayah dapat mengubah atau menghalangi bagian ahli waris lain seperti saudara dan kakek?',
    summary:
      'Ahli waris terbagi menjadi penerima bagian pasti (Ashabul Furudh) dan penerima sisa (Ashabah). Besar kecilnya bagian sangat dipengaruhi oleh kaidah Hijab (penghalangan) berdasarkan kedekatan kekerabatan.',
    keyPoints: [
      {
        heading: 'Ashabul Furudh vs Ashabah',
        body: 'Ashabul Furudh adalah ahli waris yang bagian pecahannya telah ditetapkan secara tegas dalam Al-Qur\'an/Hadis (1/2, 1/4, 1/8, 2/3, 1/3, 1/6). Ashabah adalah ahli waris yang menerima sisa harta setelah Ashabul Furudh mengambil bagiannya—terbagi menjadi Ashabah bi-nafsih (laki-laki jalur nasab), Ashabah bi-ghairih (perempuan bersama saudara laki-laki sederajat dengan rasio 1:2), dan Ashabah ma\'a ghairih (saudara perempuan bersama anak/cucu perempuan).',
      },
      {
        heading: 'Daftar Ahli Waris Laki-laki (15 Golongan) & Perempuan (10 Golongan)',
        body: 'Laki-laki: anak laki-laki, cucu laki-laki (dari anak laki-laki), ayah, kakek sahih, saudara laki-laki kandung, seayah, seibu, anak laki-laki saudara kandung/seayah, paman kandung/seayah, anak laki-laki paman kandung/seayah, suami, dan mu\'tiq. Perempuan: anak perempuan, cucu perempuan (dari anak laki-laki), ibu, nenek dari ibu/ayah, saudara perempuan kandung, seayah, seibu, istri, dan mu\'tiqah. Jika seluruhnya ada bersama, yang pasti tidak pernah terhijab hirman hanyalah 5: Suami/Istri, Ayah, Ibu, Anak Laki-laki, dan Anak Perempuan.',
      },
      {
        heading: 'Hijab Nuqshan dan Hijab Hirman',
        body: 'Hijab Nuqshan mengurangi besaran bagian (contoh: kehadiran anak menurunkan bagian suami dari 1/2 menjadi 1/4, dan istri dari 1/4 menjadi 1/8). Hijab Hirman menggugurkan hak waris secara penuh karena ada kerabat lebih dekat (contoh: Ayah menghijab Kakek dan saudara; Anak Laki-laki menghijab Cucu dan saudara; Ibu menghijab Nenek).',
      },
    ],
    furudhTable: [
      {
        fraction: '1/2',
        recipients: [
          { heir: 'Suami', conditions: 'Jika istri yang wafat tidak memiliki keturunan (anak atau cucu dari anak laki-laki).' },
          { heir: 'Anak perempuan (tunggal)', conditions: 'Hanya 1 orang dan tidak ada anak laki-laki.' },
          { heir: 'Cucu perempuan dari anak laki-laki (tunggal)', conditions: 'Hanya 1 orang, tidak ada anak laki-laki, tidak ada anak perempuan, dan tidak ada cucu laki-laki.' },
          { heir: 'Saudara perempuan kandung (tunggal)', conditions: 'Hanya 1 orang, kalalah (tanpa keturunan & ayah), tanpa saudara laki-laki kandung.' },
          { heir: 'Saudara perempuan seayah (tunggal)', conditions: 'Hanya 1 orang, kalalah, tanpa saudara kandung (laki-laki/perempuan) dan tanpa saudara laki-laki seayah.' },
        ],
      },
      {
        fraction: '1/4',
        recipients: [
          { heir: 'Suami', conditions: 'Jika istri yang wafat meninggalkan keturunan (anak atau cucu dari anak laki-laki).' },
          { heir: 'Istri (1 hingga 4 orang, dibagi rata)', conditions: 'Jika suami yang wafat tidak meninggalkan keturunan.' },
        ],
      },
      {
        fraction: '1/8',
        recipients: [
          { heir: 'Istri (1 hingga 4 orang, dibagi rata)', conditions: 'Jika suami yang wafat meninggalkan keturunan (anak atau cucu dari anak laki-laki).' },
        ],
      },
      {
        fraction: '2/3',
        recipients: [
          { heir: 'Anak perempuan (2 orang atau lebih)', conditions: 'Tidak ada anak laki-laki; dibagi rata di antara mereka.' },
          { heir: 'Cucu perempuan dari anak laki-laki (2+)', conditions: 'Tidak ada anak laki-laki, tidak ada anak perempuan, dan tidak ada cucu laki-laki.' },
          { heir: 'Saudara perempuan kandung (2+)', conditions: 'Kalalah (tanpa keturunan & ayah) dan tanpa saudara laki-laki kandung.' },
          { heir: 'Saudara perempuan seayah (2+)', conditions: 'Kalalah, tanpa saudara kandung dan tanpa saudara laki-laki seayah.' },
        ],
      },
      {
        fraction: '1/3',
        recipients: [
          { heir: 'Ibu', conditions: 'Jika pewaris tidak memiliki keturunan, saudara kurang dari 2 orang, dan bukan kasus Umariyyatain.' },
          { heir: 'Saudara seibu (2 orang atau lebih)', conditions: 'Kalalah (tanpa keturunan & ayah/kakek); bagian 1/3 dibagi rata sama besar antara laki-laki dan perempuan.' },
        ],
      },
      {
        fraction: '1/6',
        recipients: [
          { heir: 'Ayah', conditions: 'Jika pewaris memiliki keturunan laki-laki (fardh murni) atau keturunan perempuan saja (1/6 + ashabah sisa).' },
          { heir: 'Ibu', conditions: 'Jika pewaris memiliki keturunan ATAU terdapat 2 orang atau lebih saudara pewaris.' },
          { heir: 'Kakek sahih', conditions: 'Menggantikan posisi ayah ketika tidak ada ayah dan terdapat keturunan.' },
          { heir: 'Nenek sahih (1 atau lebih, dibagi rata)', conditions: 'Ketika tidak ada Ibu.' },
          { heir: 'Cucu perempuan dari anak laki-laki', conditions: 'Sebagai penyempurna 2/3 (takmilah) jika bersama 1 anak perempuan, tanpa anak laki-laki & cucu laki-laki.' },
          { heir: 'Saudara perempuan seayah', conditions: 'Sebagai penyempurna 2/3 jika bersama 1 saudara perempuan kandung dalam kondisi kalalah tanpa saudara laki-laki seayah.' },
          { heir: 'Saudara seibu (tunggal)', conditions: 'Hanya 1 orang dalam kondisi kalalah (tanpa keturunan dan tanpa ayah/kakek).' },
        ],
      },
    ],
    reflectiveQuestion:
      'Mengapa kita tidak boleh menghafal pecahan bagian waris tanpa memeriksa syarat keberlakuannya terlebih dahulu?',
  },
  {
    id: 'materi-5',
    number: 5,
    title: 'Tata Cara & Urutan Pengelolaan Harta Peninggalan',
    subtitle: 'Alur sistematis menyelesaikan kewajiban pewaris sebelum pembagian kepada ahli waris.',
    category: 'Perhitungan',
    estimatedMin: 5,
    starterQuestion:
      'Apa dampak moral dan hukumnya jika keluarga langsung membagi harta peninggalan sebelum melunasi utang pewaris?',
    summary:
      'Dalam Islam, harta peninggalan tidak boleh langsung dibagikan sesaat setelah wafat. Ada urutan kewajiban yang harus ditunaikan terlebih dahulu secara tertib dan transparan.',
    keyPoints: [
      {
        heading: 'Prinsip Prioritas Kewajiban',
        body: 'Hak pihak ketiga (biaya pemakaman yang wajar dan pelunasan utang) selalu didahulukan di atas wasiat dan warisan. Sebagaimana ditegaskan dalam QS. An-Nisa: 11–12, pembagian waris dilaksanakan setelah dipenuhi wasiat atau utang.',
      },
    ],
    flowSteps: [
      {
        step: 1,
        title: 'Identifikasi & Inventarisasi Tirkah',
        detail: 'Mencatat seluruh aset fisik (rumah, tanah, kendaraan, emas) dan aset finansial/digital secara jujur dan terbuka di hadapan keluarga.',
      },
      {
        step: 2,
        title: 'Pemisahan Harta Bersama (Jika Relevan)',
        detail: 'Memisahkan hak milik pribadi pasangan atau porsi harta bersama (gono-gini, umumnya 50% dalam KHI) agar harta pasangan yang masih hidup tidak ikut terbagi sebagai warisan.',
      },
      {
        step: 3,
        title: 'Biaya Pengurusan Jenazah Secara Wajar',
        detail: 'Mengeluarkan biaya memandikan, mengafani, menyalatkan, hingga pemakaman secara wajar tanpa berlebihan.',
      },
      {
        step: 4,
        title: 'Pelunasan Utang Pewaris',
        detail: 'Melunasi utang kepada sesama manusia (bank, kerabat, rekan usaha) maupun kewajiban agama seperti zakat/nazar yang belum tertunaikan.',
      },
      {
        step: 5,
        title: 'Pelaksanaan Wasiat yang Sah',
        detail: 'Menunaikan wasiat kepada non-ahli waris dengan batas maksimal 1/3 dari harta bersih setelah utang, kecuali seluruh ahli waris menyepakati lebih.',
      },
      {
        step: 6,
        title: 'Pembagian kepada Ahli Waris yang Berhak',
        detail: 'Membagikan harta warisan bersih (mauruts) sesuai ketentuan Ashabul Furudh, Ashabah, Hijab, serta kaidah Aul/Radd bila berlaku.',
      },
    ],
    reflectiveQuestion:
      'Langkah mana dalam urutan pengelolaan tirkah yang paling sering terlewat di masyarakat, dan bagaimana cara mengedukasi keluarga dengan bijak?',
  },
  {
    id: 'materi-6',
    number: 6,
    title: 'Contoh Perhitungan Waris Tahap demi Tahap',
    subtitle: 'Studi kasus ilustratif: keluarga Pak Hendra dengan harta bersih Rp160.000.000.',
    category: 'Perhitungan',
    estimatedMin: 7,
    starterQuestion:
      'Bagaimana cara memastikan jumlah seluruh bagian ahli waris tepat 100% tanpa menyisakan selisih yang membingungkan?',
    summary:
      'Memahami perhitungan faraid akan jauh lebih mudah ketika kita memecahnya menjadi tahapan yang runtut: identifikasi ahli waris, tentukan fardh, hitung sisa ashabah, lalu verifikasi totalnya.',
    keyPoints: [
      {
        heading: 'Ketelitian Verifikasi Total',
        body: 'Setelah setiap kategori ahli waris mendapatkan nilainya dalam rupiah, selalu jumlahkan kembali seluruh bagian untuk memastikan hasilnya sama persis dengan total harta warisan bersih.',
      },
    ],
    workedExample: {
      title: 'Studi Kasus Ilustratif: Keluarga Pak Hendra',
      scenario:
        'Pak Hendra wafat meninggalkan ahli waris: 1 orang Istri, 2 orang Anak Laki-laki, dan 1 orang Anak Perempuan. Seluruh kewajiban jenazah, utang, dan wasiat telah selesai sehingga harta warisan bersih sebesar Rp160.000.000.',
      netEstate: 'Rp160.000.000',
      steps: [
        'Identifikasi ahli waris yang berhak: Istri (Ashabul Furudh), 2 Anak Laki-laki dan 1 Anak Perempuan (Ashabah bi-ghairih dengan rasio 2:1).',
        'Hitung bagian Istri: karena pewaris memiliki anak, bagian Istri adalah 1/8 × Rp160.000.000 = Rp20.000.000.',
        'Hitung sisa harta untuk Ashabah: Rp160.000.000 − Rp20.000.000 = Rp140.000.000 (setara 7/8 harta).',
        'Tentukan jumlah bobot Ashabah: (2 anak laki-laki × 2) + (1 anak perempuan × 1) = 4 + 1 = 5 bagian.',
        'Nilai 1 bagian = Rp140.000.000 ÷ 5 = Rp28.000.000. Maka tiap anak laki-laki mendapat 2 × Rp28.000.000 = Rp56.000.000, dan anak perempuan mendapat 1 × Rp28.000.000 = Rp28.000.000.',
        'Verifikasi: Rp20.000.000 + Rp56.000.000 + Rp56.000.000 + Rp28.000.000 = Rp160.000.000 (Tepat 100%).',
      ],
      table: [
        { heir: 'Istri (1 orang)', status: 'Ashabul Furudh', fraction: '1/8', amount: 'Rp20.000.000' },
        { heir: 'Anak Laki-laki 1', status: 'Ashabah (2/5 sisa)', fraction: '7/20', amount: 'Rp56.000.000' },
        { heir: 'Anak Laki-laki 2', status: 'Ashabah (2/5 sisa)', fraction: '7/20', amount: 'Rp56.000.000' },
        { heir: 'Anak Perempuan 1', status: 'Ashabah bi-ghairih (1/5 sisa)', fraction: '7/40', amount: 'Rp28.000.000' },
      ],
      cautionNote:
        'Catatan Penting: Contoh ini merupakan ilustrasi pembelajaran berdasarkan asumsi komposisi keluarga dan harta bersih tertentu, bukan rumus universal untuk semua keluarga. Perubahan keberadaan orang tua, cucu, utang, atau harta bersama akan mengubah hasil perhitungan.',
    },
    reflectiveQuestion:
      'Apa yang akan berubah pada kasus Pak Hendra jika diketahui Ibu Pak Hendra ternyata masih hidup saat beliau wafat? Coba uji di Kalkulator Waris!',
  },
  {
    id: 'materi-7',
    number: 7,
    title: 'Mawaris dan Keadilan dalam Keluarga',
    subtitle: 'Menjaga silaturahmi, memaknai keadilan proporsional, dan menyelesaikan pembagian lewat musyawarah.',
    category: 'Keadilan & Modern',
    estimatedMin: 5,
    starterQuestion:
      'Mengapa banyak keluarga yang rukun semasa orang tua hidup justru merenggang setelah pembagian warisan?',
    summary:
      'Tujuan tertinggi hukum mawaris bukan sekadar pembagian angka, melainkan tegaknya keadilan dan terjaganya keutuhan persaudaraan (silaturahmi) melalui keterbukaan, amanah, dan musyawarah.',
    keyPoints: [
      {
        heading: 'Keadilan Proporsional vs Kesamarataan',
        body: 'Adil dalam Islam bermakna meletakkan sesuatu pada tempatnya (proporsional), bukan selalu sama rata secara nominal. Anak laki-laki memikul kewajiban nafkah terhadap istri, anak, dan kerabat yang membutuhkan, sedangkan harta perempuan menjadi hak penuh dirinya.',
      },
      {
        heading: 'Musyawarah & Perdamaian (Tashaluh / Takharuj)',
        body: 'Setelah setiap ahli waris mengetahui hak syariatnya secara jelas, keluarga tetap diperbolehkan bermusyawarah dengan ridha dan sukarela (misalnya menyepakati pengelolaan rumah bersama atau memberi porsi lebih kepada anggota keluarga yang paling membutuhkan) tanpa paksaan.',
      },
      {
        heading: 'Mencegah Konflik dengan Kejujuran & Empati',
        body: 'Konflik waris umumnya muncul akibat ketertutupan aset, menunda pembagian terlalu lama, atau merasa paling berjasa merawat orang tua. Sikap amanah dan empati mengubah potensi konflik menjadi keberkahan keluarga.',
      },
    ],
    reflectiveQuestion:
      'Bagaimana sikap yang sebaiknya kamu ambil jika kelak menyaksikan anggota keluarga berselisih soal pembagian harta peninggalan?',
  },
  {
    id: 'materi-8',
    number: 8,
    title: 'Mawaris dalam Kehidupan Modern & Etika AI',
    subtitle: 'Menghadapi tantangan aset digital, rekening investasi, dokumen legal, dan batas penggunaan teknologi AI.',
    category: 'Keadilan & Modern',
    estimatedMin: 6,
    starterQuestion:
      'Bagaimana nasib saldo e-wallet, saham digital, atau royalti konten seseorang jika ia wafat tanpa meninggalkan catatan kepada keluarga?',
    summary:
      'Di era ekonomi digital, harta peninggalan tidak lagi terbatas pada tanah dan rumah. Keluarga modern memerlukan literasi finansial, dokumentasi aset yang tertib, serta kebijaksanaan etis saat memanfaatkan teknologi dan AI.',
    keyPoints: [
      {
        heading: 'Aset Digital, Rekening, dan Investasi',
        body: 'Rekening bank, reksa dana, saham, saldo dompet digital, royalti buku/karya digital, hingga aset usaha daring yang bernilai ekonomi dan halal termasuk tirkah yang wajib diinventarisasi dan dibagikan secara transparan.',
      },
      {
        heading: 'Utang Modern & Dokumen Kepemilikan',
        body: 'KPR, cicilan kendaraan, kartu kredit, atau utang usaha berbasis aplikasi harus diperiksa status asuransi jiwa/pelunasannya. Sertifikat tanah, akta nikah, dan kartu keluarga sangat penting agar tidak menimbulkan sengketa hukum.',
      },
      {
        heading: 'Etika Penggunaan Teknologi & Kecerdasan Artifisial (AI)',
        body: 'Kalkulator digital dan Kecerdasan Artifisial (AI) sangat membantu mempercepat simulasi perhitungan dan literasi belajar. Namun, AI dapat keliru menangkap konteks keluarga atau perbedaan mazhab. Oleh karena itu, AI dan aplikasi digital hanyalah alat bantu belajar dan perhitungan—bukan pengganti ulama, ahli faraid, atau Pengadilan Agama yang berwenang.',
      },
    ],
    reflectiveQuestion:
      'Mengapa hasil perhitungan dari aplikasi atau AI dalam urusan warisan tetap wajib diverifikasi oleh ahli faraid sebelum diterapkan di dunia nyata?',
  },
  {
    id: 'materi-9',
    number: 9,
    title: 'Integrasi Koding & Kecerdasan Artifisial (KKA)',
    subtitle: 'Menerapkan berpikir komputasional, pseudocode, flowchart, dan logika IF-THEN pada masalah faraid.',
    category: 'STEAM-R & KKA',
    estimatedMin: 7,
    starterQuestion:
      'Bagaimana struktur aturan faraid yang sangat sistematis dapat dimodelkan menjadi algoritma komputer dengan logika IF-THEN?',
    summary:
      'Ilmu faraid memiliki keteraturan logika yang luar biasa sehingga sangat ideal untuk melatih empat pilar Berpikir Komputasional (Computational Thinking) dalam kolaborasi PAI dan KKA.',
    keyPoints: [
      {
        heading: 'Empat Pilar Berpikir Komputasional pada Mawaris',
        body: '1) Dekomposisi: memecah masalah waris menjadi sub-masalah (tirkah bersih -> cek penghalang -> cek hijab -> hitung fardh -> hitung ashabah/aul/radd). 2) Pengenalan Pola: mengenali pola perubahan bagian (1/2 -> 1/4 untuk suami; 1/4 -> 1/8 untuk istri saat ada anak). 3) Abstraksi: menyaring fakta relevan (status nikah sah, jumlah anak, utang) dan mengabaikan detail non-hukum. 4) Algoritma: menyusun langkah logis terurut dalam pseudocode dan flowchart.',
      },
      {
        heading: 'Penerapan Logika Percabangan IF-THEN-ELSE',
        body: 'Contoh aturan suami: JIKA (ada_keturunan == TRUE) MAKA bagian_suami = 1/4, SELAIN ITU bagian_suami = 1/2. Contoh aturan hijab kakek: JIKA (ada_ayah == TRUE) MAKA status_kakek = "MAHJUB".',
      },
      {
        heading: 'Batas Simulasi Pembelajaran',
        body: 'Algoritma dan pseudocode di bawah ini dirancang sebagai simulasi pembelajaran lintas disiplin PAI–KKA untuk melatih ketelitian logika, bukan mesin penetapan fatwa atau putusan hukum waris.',
      },
    ],
    pseudocode: `MULAI
  INPUT data pewaris (status pernikahan, harta_total, harta_bersama)
  INPUT kewajiban (biaya_jenazah, utang, wasiat)
  INPUT daftar ahli waris beserta jumlah masing-masing

  // Tahap 1: Hitung Tirkah Bersih
  harta_pewaris ← harta_total - (0.5 * harta_bersama jika relevan)
  sisa ← harta_pewaris - biaya_jenazah - utang
  wasiat_sah ← MIN(wasiat, sisa / 3)
  harta_warisan_bersih ← sisa - wasiat_sah

  // Tahap 2: Validasi & Identifikasi Hijab
  PERIKSA syarat dan penghalang waris (pembunuhan, beda agama)
  JIKA (ayah > 0) MAKA kakek ← MAHJUB, saudara ← MAHJUB
  JIKA (anak_laki > 0) MAKA cucu ← MAHJUB, saudara ← MAHJUB

  // Tahap 3: Tentukan Bagian (IF-THEN)
  JIKA (istri > 0) MAKA
      JIKA (ada_keturunan) MAKA bagian_istri ← 1/8
      SELAIN ITU bagian_istri ← 1/4
  AKHIR JIKA

  // Tahap 4: Hitung Pembagian (Normal / Aul / Radd)
  HITUNG total_furudh, sisa_ashabah, dan nilai rupiah
  TAMPILKAN tabel hasil + catatan verifikasi ahli faraid
SELESAI`,
    flowchartSteps: [
      { id: 'f1', type: 'start', label: 'MULAI' },
      { id: 'f2', type: 'input', label: 'Input Tirkah, Kewajiban, & Daftar Ahli Waris' },
      { id: 'f3', type: 'process', label: 'Hitung Harta Warisan Bersih (Jenazah → Utang → Wasiat ≤ 1/3)' },
      { id: 'f4', type: 'decision', label: 'Cek Penghalang & Kaidah Hijab (Ayah/Ibu/Anak?)' },
      { id: 'f5', type: 'process', label: 'Tentukan Fardh (Ashabul Furudh) & Bobot Ashabah' },
      { id: 'f6', type: 'decision', label: 'Total Fardh > 1 (Aul), < 1 Tanpa Ashabah (Radd), atau Normal?' },
      { id: 'f7', type: 'output', label: 'Tampilkan Hasil Rupiah, Penjelasan, & Disclaimer Ahli' },
      { id: 'f8', type: 'end', label: 'SELESAI' },
    ],
    reflectiveQuestion:
      'Bagaimana penerapan dekomposisi dan logika IF-THEN membantu kelompokmu meminimalkan kesalahan saat menganalisis kasus waris yang kompleks?',
  },
  {
    id: 'materi-10',
    number: 10,
    title: 'Nilai Karakter dalam Pembelajaran Mawaris',
    subtitle: 'Menumbuhkan integritas, amanah, empati, dan adab bermusyawarah dalam kehidupan sehari-hari.',
    category: 'Keadilan & Modern',
    estimatedMin: 5,
    starterQuestion:
      'Nilai akhlak apa yang paling menentukan keberhasilan sebuah keluarga menjaga keharmonisan saat mengelola harta bersama?',
    summary:
      'Penguasaan ilmu faraid harus berjalan seiring dengan keluhuran budi pekerti. Ilmu menjaga ketepatan hak, sementara akhlak mulia menjaga kehangatan hati seluruh anggota keluarga.',
    keyPoints: [
      {
        heading: 'Harmoni Ilmu dan Akhlak',
        body: 'Mawaris bukan sekadar pelajaran matematika agama, melainkan latihan nyata menjadi pribadi dewasa yang amanah, jujur mengelola titipan, dan mengutamakan persaudaraan di atas keserakahan materi.',
      },
    ],
    characterValues: [
      {
        name: 'Amanah',
        description: 'Menjaga kepercayaan dalam mencatat dan menyampaikan harta peninggalan tanpa menyembunyikan aset.',
        dailyPractice: 'Jujur saat mengelola kas kelas, uang kelompok, atau titipan orang tua.',
      },
      {
        name: 'Adil',
        description: 'Memberikan hak setiap orang sesuai takaran dan ketentuan tanpa pilih kasih.',
        dailyPractice: 'Membagi tugas proyek kelompok secara proporsional sesuai kemampuan dan peran.',
      },
      {
        name: 'Tanggung Jawab',
        description: 'Menunaikan kewajiban (seperti melunasi utang pewaris) sebelum menuntut hak pribadi.',
        dailyPractice: 'Menyelesaikan tugas LKPD dan kewajiban pribadi tepat waktu.',
      },
      {
        name: 'Empati',
        description: 'Memahami kondisi psikologis dan ekonomi anggota keluarga lain yang mungkin sedang kesulitan.',
        dailyPractice: 'Mendengarkan pendapat teman kelompok dengan sabar dan membantu yang belum paham.',
      },
      {
        name: 'Kejujuran',
        description: 'Transparan terhadap seluruh dokumen, utang-piutang, dan kondisi faktual keluarga.',
        dailyPractice: 'Mengerjakan kuis secara mandiri tanpa menyontek dan menulis data apa adanya.',
      },
      {
        name: 'Musyawarah',
        description: 'Mengutamakan dialog yang santun untuk mencapai kesepakatan terbaik bagi keluarga.',
        dailyPractice: 'Berdiskusi aktif di kelompok untuk mengambil keputusan dengan adab yang baik.',
      },
      {
        name: 'Menghormati Hak Orang Lain',
        description: 'Tidak mengambil bagian yang bukan haknya meskipun memiliki peluang.',
        dailyPractice: 'Menghargai karya teman, tidak memanipulasi hasil kerja kelompok lain.',
      },
    ],
    reflectiveQuestion:
      'Dari tujuh nilai karakter di atas, nilai mana yang paling ingin kamu latih mulai minggu ini di sekolah dan di rumah?',
  },
];

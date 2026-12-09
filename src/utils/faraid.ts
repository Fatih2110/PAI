export interface TirkahInput {
  totalHarta: number;
  hartaBersama: number; // 50% menjadi hak pasangan yang hidup jika berlaku
  biayaJenazah: number;
  utang: number;
  wasiat: number;
}

export interface HeirsInput {
  suami: number; // 0 atau 1
  istri: number; // 0 - 4
  ayah: number; // 0 atau 1
  ibu: number; // 0 atau 1
  kakek: number; // 0 atau 1 (kakek sahih dari pihak ayah)
  nenek: number; // 0 - 2 (nenek sahih)
  anakLaki: number;
  anakPerempuan: number;
  cucuLaki: number; // dari anak laki-laki
  cucuPerempuan: number; // dari anak laki-laki
  saudaraLakiKandung: number;
  saudaraPerempuanKandung: number;
  saudaraLakiSeayah: number;
  saudaraPerempuanSeayah: number;
  saudaraSeibu: number; // laki-laki & perempuan seibu (bagian sama)
}

export interface HeirShareResult {
  key: keyof HeirsInput;
  label: string;
  count: number;
  status: 'Ashabul Furudh' | 'Ashabah' | 'Ashabul Furudh + Ashabah' | 'Mahjub (Terhalang)';
  fractionLabel: string;
  shareRatio: number; // 0..1 of net estate for entire category
  amountTotal: number;
  amountPerPerson: number;
  reason: string;
}

export interface FaraidResult {
  valid: boolean;
  errorMessage?: string;
  warnings: string[];
  tirkah: {
    totalHarta: number;
    bagianHartaBersamaPasangan: number;
    hartaPewaris: number;
    biayaJenazah: number;
    utang: number;
    sisaSebelumWasiat: number;
    maksimalWasiat: number;
    wasiatDiakui: number;
    hartaWarisanBersih: number;
  };
  mechanism: 'Normal' | 'Aul' | 'Radd' | 'Ashabah Penuh' | 'Baitul Mal / Dzawil Arham';
  asalMasalah: number;
  aulDenominator?: number;
  shares: HeirShareResult[];
  totalDistributed: number;
  remainingResidue: number;
  steps: string[];
  disclaimer: string;
}

export const EDUCATIONAL_DISCLAIMER =
  'Perhitungan ini merupakan alat bantu pembelajaran. Hasil perlu diverifikasi oleh ahli faraid atau pihak berwenang sebelum digunakan dalam pembagian warisan nyata.';

export const EMPTY_HEIRS: HeirsInput = {
  suami: 0,
  istri: 0,
  ayah: 0,
  ibu: 0,
  kakek: 0,
  nenek: 0,
  anakLaki: 0,
  anakPerempuan: 0,
  cucuLaki: 0,
  cucuPerempuan: 0,
  saudaraLakiKandung: 0,
  saudaraPerempuanKandung: 0,
  saudaraLakiSeayah: 0,
  saudaraPerempuanSeayah: 0,
  saudaraSeibu: 0,
};

interface Fraction {
  num: number;
  den: number;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function simplify(f: Fraction): Fraction {
  if (f.num === 0) return { num: 0, den: 1 };
  const g = gcd(f.num, f.den);
  return { num: f.num / g, den: f.den / g };
}

function addFrac(a: Fraction, b: Fraction): Fraction {
  return simplify({ num: a.num * b.den + b.num * a.den, den: a.den * b.den });
}

function subFrac(a: Fraction, b: Fraction): Fraction {
  return simplify({ num: a.num * b.den - b.num * a.den, den: a.den * b.den });
}

function mulFrac(a: Fraction, b: Fraction): Fraction {
  return simplify({ num: a.num * b.num, den: a.den * b.den });
}

function formatFrac(f: Fraction): string {
  const s = simplify(f);
  if (s.num <= 0) return '0';
  if (s.den === 1) return `${s.num}`;
  return `${s.num}/${s.den}`;
}

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function calculateFaraid(tirkahInput: TirkahInput, rawHeirs: HeirsInput): FaraidResult {
  const warnings: string[] = [];
  const steps: string[] = [];

  // Normalize non-negative integers
  const h: HeirsInput = {
    suami: Math.max(0, Math.floor(rawHeirs.suami || 0)),
    istri: Math.max(0, Math.floor(rawHeirs.istri || 0)),
    ayah: Math.max(0, Math.floor(rawHeirs.ayah || 0)),
    ibu: Math.max(0, Math.floor(rawHeirs.ibu || 0)),
    kakek: Math.max(0, Math.floor(rawHeirs.kakek || 0)),
    nenek: Math.max(0, Math.floor(rawHeirs.nenek || 0)),
    anakLaki: Math.max(0, Math.floor(rawHeirs.anakLaki || 0)),
    anakPerempuan: Math.max(0, Math.floor(rawHeirs.anakPerempuan || 0)),
    cucuLaki: Math.max(0, Math.floor(rawHeirs.cucuLaki || 0)),
    cucuPerempuan: Math.max(0, Math.floor(rawHeirs.cucuPerempuan || 0)),
    saudaraLakiKandung: Math.max(0, Math.floor(rawHeirs.saudaraLakiKandung || 0)),
    saudaraPerempuanKandung: Math.max(0, Math.floor(rawHeirs.saudaraPerempuanKandung || 0)),
    saudaraLakiSeayah: Math.max(0, Math.floor(rawHeirs.saudaraLakiSeayah || 0)),
    saudaraPerempuanSeayah: Math.max(0, Math.floor(rawHeirs.saudaraPerempuanSeayah || 0)),
    saudaraSeibu: Math.max(0, Math.floor(rawHeirs.saudaraSeibu || 0)),
  };

  // Basic validations
  const totalHarta = Math.max(0, Number(tirkahInput.totalHarta) || 0);
  const hartaBersama = Math.max(0, Number(tirkahInput.hartaBersama) || 0);
  const biayaJenazah = Math.max(0, Number(tirkahInput.biayaJenazah) || 0);
  const utang = Math.max(0, Number(tirkahInput.utang) || 0);
  const wasiatInput = Math.max(0, Number(tirkahInput.wasiat) || 0);

  const emptyTirkah = {
    totalHarta,
    bagianHartaBersamaPasangan: 0,
    hartaPewaris: totalHarta,
    biayaJenazah,
    utang,
    sisaSebelumWasiat: 0,
    maksimalWasiat: 0,
    wasiatDiakui: 0,
    hartaWarisanBersih: 0,
  };

  if (h.suami > 0 && h.istri > 0) {
    return {
      valid: false,
      errorMessage: 'Suami dan Istri tidak dapat dipilih bersamaan karena pewaris hanya memiliki salah satu pasangan.',
      warnings,
      tirkah: emptyTirkah,
      mechanism: 'Normal',
      asalMasalah: 1,
      shares: [],
      totalDistributed: 0,
      remainingResidue: 0,
      steps,
      disclaimer: EDUCATIONAL_DISCLAIMER,
    };
  }
  if (h.suami > 1) {
    return {
      valid: false,
      errorMessage: 'Jumlah suami maksimal 1 orang.',
      warnings,
      tirkah: emptyTirkah,
      mechanism: 'Normal',
      asalMasalah: 1,
      shares: [],
      totalDistributed: 0,
      remainingResidue: 0,
      steps,
      disclaimer: EDUCATIONAL_DISCLAIMER,
    };
  }
  if (h.istri > 4) {
    return {
      valid: false,
      errorMessage: 'Jumlah istri maksimal 4 orang dalam ketentuan fikih mawaris.',
      warnings,
      tirkah: emptyTirkah,
      mechanism: 'Normal',
      asalMasalah: 1,
      shares: [],
      totalDistributed: 0,
      remainingResidue: 0,
      steps,
      disclaimer: EDUCATIONAL_DISCLAIMER,
    };
  }
  if (h.ayah > 1 || h.ibu > 1 || h.kakek > 1 || h.nenek > 2) {
    return {
      valid: false,
      errorMessage: 'Jumlah Ayah/Ibu/Kakek maksimal 1 orang dan Nenek sahih maksimal 2 orang.',
      warnings,
      tirkah: emptyTirkah,
      mechanism: 'Normal',
      asalMasalah: 1,
      shares: [],
      totalDistributed: 0,
      remainingResidue: 0,
      steps,
      disclaimer: EDUCATIONAL_DISCLAIMER,
    };
  }

  const totalHeirCount = Object.values(h).reduce((sum, v) => sum + v, 0);
  if (totalHeirCount === 0) {
    return {
      valid: false,
      errorMessage: 'Masukkan minimal satu kategori ahli waris untuk melakukan perhitungan.',
      warnings,
      tirkah: emptyTirkah,
      mechanism: 'Normal',
      asalMasalah: 1,
      shares: [],
      totalDistributed: 0,
      remainingResidue: 0,
      steps,
      disclaimer: EDUCATIONAL_DISCLAIMER,
    };
  }

  if (hartaBersama > totalHarta) {
    return {
      valid: false,
      errorMessage: 'Nilai harta bersama tidak boleh melebihi total harta peninggalan.',
      warnings,
      tirkah: emptyTirkah,
      mechanism: 'Normal',
      asalMasalah: 1,
      shares: [],
      totalDistributed: 0,
      remainingResidue: 0,
      steps,
      disclaimer: EDUCATIONAL_DISCLAIMER,
    };
  }

  // Step 1: Tirkah calculation (urutan syariat: harta bersama -> biaya jenazah -> utang -> wasiat maks 1/3)
  const hasSpouse = h.suami > 0 || h.istri > 0;
  const bagianHartaBersamaPasangan = hasSpouse && hartaBersama > 0 ? hartaBersama / 2 : 0;
  if (!hasSpouse && hartaBersama > 0) {
    warnings.push('Harta bersama diisi namun tidak ada pasangan (suami/istri); seluruh harta dihitung sebagai harta pewaris.');
  }
  const hartaPewaris = totalHarta - bagianHartaBersamaPasangan;
  const sisaSebelumWasiat = Math.max(0, hartaPewaris - biayaJenazah - utang);
  const maksimalWasiat = sisaSebelumWasiat / 3;
  let wasiatDiakui = wasiatInput;

  if (wasiatInput > maksimalWasiat && sisaSebelumWasiat > 0) {
    wasiatDiakui = maksimalWasiat;
    warnings.push(
      `Wasiat melebihi batas maksimal 1/3 harta (${formatRupiah(maksimalWasiat)}). Dalam fikih, kelebihan wasiat di atas 1/3 hanya sah bila disetujui seluruh ahli waris, sehingga perhitungan ini membatasi wasiat pada 1/3.`
    );
  }
  const hartaWarisanBersih = Math.max(0, sisaSebelumWasiat - wasiatDiakui);

  steps.push(
    `1. Penetapan Harta Warisan Bersih (Tirkah): Total harta ${formatRupiah(totalHarta)}` +
      (bagianHartaBersamaPasangan > 0 ? ` − hak harta bersama pasangan (50%) ${formatRupiah(bagianHartaBersamaPasangan)}` : '') +
      (biayaJenazah > 0 ? ` − biaya pengurusan jenazah ${formatRupiah(biayaJenazah)}` : '') +
      (utang > 0 ? ` − pelunasan utang ${formatRupiah(utang)}` : '') +
      (wasiatDiakui > 0 ? ` − wasiat sah ${formatRupiah(wasiatDiakui)}` : '') +
      ` = ${formatRupiah(hartaWarisanBersih)}.`
  );

  if (hartaWarisanBersih <= 0) {
    warnings.push('Tidak ada sisa harta warisan bersih yang dapat dibagikan setelah dikurangi kewajiban (biaya jenazah, utang, dan wasiat).');
    return {
      valid: true,
      warnings,
      tirkah: {
        totalHarta,
        bagianHartaBersamaPasangan,
        hartaPewaris,
        biayaJenazah,
        utang,
        sisaSebelumWasiat,
        maksimalWasiat,
        wasiatDiakui,
        hartaWarisanBersih: 0,
      },
      mechanism: 'Normal',
      asalMasalah: 1,
      shares: [],
      totalDistributed: 0,
      remainingResidue: 0,
      steps,
      disclaimer: EDUCATIONAL_DISCLAIMER,
    };
  }

  // Step 2: Presence flags & Hijab rules (Jumhur Ulama / Mazhab Syafi'i umum untuk SMA PAI)
  const hasSon = h.anakLaki > 0;
  const hasDaughter = h.anakPerempuan > 0;
  const hasGrandson = !hasSon && h.cucuLaki > 0;
  const hasGranddaughter = !hasSon && h.cucuPerempuan > 0;
  const hasMaleDescendant = hasSon || hasGrandson;
  const hasAnyDescendant = hasSon || hasDaughter || hasGrandson || hasGranddaughter;
  const hasFather = h.ayah > 0;
  const hasMother = h.ibu > 0;
  const hasGrandfather = !hasFather && h.kakek > 0;
  const totalSiblingsAll =
    h.saudaraLakiKandung +
    h.saudaraPerempuanKandung +
    h.saudaraLakiSeayah +
    h.saudaraPerempuanSeayah +
    h.saudaraSeibu;

  if (hasGrandfather && (h.saudaraLakiKandung > 0 || h.saudaraPerempuanKandung > 0 || h.saudaraLakiSeayah > 0 || h.saudaraPerempuanSeayah > 0)) {
    warnings.push(
      'Catatan Khilafiyah (Kakek bersama Saudara Kandung/Seayah): Perhitungan ini mengikuti pendapat Imam Abu Hanifah & sebagian ulama bahwa kakek menghijab saudara (seperti ayah) untuk menjaga konsistensi pembelajaran dasar. Dalam Mazhab Syafi\'i, kakek dapat berbagi (muqasamah) dengan saudara kandung/seayah; konsultasikan dengan ahli faraid untuk kasus nyata.'
    );
  }

  // Check Umariyyatain (Gharrawain): Spouse + Father + Mother only (no descendants, <2 siblings)
  const isUmariyyatain =
    (h.suami === 1 || h.istri > 0) &&
    hasFather &&
    hasMother &&
    !hasAnyDescendant &&
    totalSiblingsAll < 2;

  type WorkingHeir = {
    key: keyof HeirsInput;
    label: string;
    count: number;
    blocked: boolean;
    blockReason?: string;
    fixedFrac?: Fraction;
    fixedReason?: string;
    isSpouse?: boolean;
    ashabahWeight?: number; // total weight units for this group if ashabah
    ashabahReason?: string;
  };

  const working: WorkingHeir[] = [];

  const pushBlocked = (key: keyof HeirsInput, label: string, count: number, blockReason: string) => {
    if (count > 0) {
      working.push({ key, label, count, blocked: true, blockReason });
    }
  };

  // 1. Spouse
  if (h.suami > 0) {
    const frac: Fraction = hasAnyDescendant ? { num: 1, den: 4 } : { num: 1, den: 2 };
    working.push({
      key: 'suami',
      label: 'Suami',
      count: 1,
      blocked: false,
      isSpouse: true,
      fixedFrac: frac,
      fixedReason: hasAnyDescendant
        ? '1/4 karena pewaris meninggalkan keturunan (far\'un warits) — QS. An-Nisa: 12'
        : '1/2 karena pewaris tidak meninggalkan keturunan — QS. An-Nisa: 12',
    });
  }
  if (h.istri > 0) {
    const frac: Fraction = hasAnyDescendant ? { num: 1, den: 8 } : { num: 1, den: 4 };
    working.push({
      key: 'istri',
      label: h.istri > 1 ? `Istri (${h.istri} orang)` : 'Istri',
      count: h.istri,
      blocked: false,
      isSpouse: true,
      fixedFrac: frac,
      fixedReason: hasAnyDescendant
        ? '1/8 (dibagi rata jika lebih dari satu) karena pewaris memiliki keturunan — QS. An-Nisa: 12'
        : '1/4 (dibagi rata jika lebih dari satu) karena pewaris tidak memiliki keturunan — QS. An-Nisa: 12',
    });
  }

  // 2. Mother
  if (h.ibu > 0) {
    if (isUmariyyatain) {
      const spouseFrac: Fraction = h.suami > 0 ? { num: 1, den: 2 } : { num: 1, den: 4 };
      const remAfterSpouse = subFrac({ num: 1, den: 1 }, spouseFrac);
      const motherFrac = mulFrac({ num: 1, den: 3 }, remAfterSpouse);
      warnings.push(
        'Kasus Khusus Umariyyatain (Gharrawain): Ibu memperoleh 1/3 dari sisa setelah bagian pasangan agar bagian ayah tetap dua kali bagian ibu.'
      );
      working.push({
        key: 'ibu',
        label: 'Ibu',
        count: 1,
        blocked: false,
        fixedFrac: motherFrac,
        fixedReason: `1/3 sisa (${formatFrac(motherFrac)} total) — kasus khusus Umariyyatain`,
      });
    } else if (hasAnyDescendant || totalSiblingsAll >= 2) {
      working.push({
        key: 'ibu',
        label: 'Ibu',
        count: 1,
        blocked: false,
        fixedFrac: { num: 1, den: 6 },
        fixedReason: hasAnyDescendant
          ? '1/6 karena pewaris memiliki keturunan — QS. An-Nisa: 11'
          : '1/6 karena terdapat dua orang atau lebih saudara pewaris — QS. An-Nisa: 11',
      });
    } else {
      working.push({
        key: 'ibu',
        label: 'Ibu',
        count: 1,
        blocked: false,
        fixedFrac: { num: 1, den: 3 },
        fixedReason: '1/3 karena tidak ada keturunan dan saudara kurang dari dua — QS. An-Nisa: 11',
      });
    }
  }

  // 3. Father
  if (h.ayah > 0) {
    if (hasMaleDescendant) {
      working.push({
        key: 'ayah',
        label: 'Ayah',
        count: 1,
        blocked: false,
        fixedFrac: { num: 1, den: 6 },
        fixedReason: '1/6 (fardh murni) karena ada keturunan laki-laki — QS. An-Nisa: 11',
      });
    } else if (hasAnyDescendant) {
      working.push({
        key: 'ayah',
        label: 'Ayah',
        count: 1,
        blocked: false,
        fixedFrac: { num: 1, den: 6 },
        fixedReason: '1/6 fardh + Ashabah (sisa) karena ada keturunan perempuan tanpa keturunan laki-laki',
        ashabahWeight: 1,
        ashabahReason: 'Ashabah bi-nafsih mengambil sisa setelah Ashabul Furudh',
      });
    } else {
      working.push({
        key: 'ayah',
        label: 'Ayah',
        count: 1,
        blocked: false,
        ashabahWeight: 1,
        ashabahReason: 'Ashabah bi-nafsih (mengambil seluruh sisa) karena tidak ada keturunan',
      });
    }
  }

  // 4. Grandfather
  if (h.kakek > 0) {
    if (hasFather) {
      pushBlocked('kakek', 'Kakek (Sahih)', h.kakek, 'Terhalang (Mahjub Hirman) oleh keberadaan Ayah.');
    } else if (hasMaleDescendant) {
      working.push({
        key: 'kakek',
        label: 'Kakek (Sahih)',
        count: 1,
        blocked: false,
        fixedFrac: { num: 1, den: 6 },
        fixedReason: '1/6 (menggantikan posisi ayah) karena ada keturunan laki-laki',
      });
    } else if (hasAnyDescendant) {
      working.push({
        key: 'kakek',
        label: 'Kakek (Sahih)',
        count: 1,
        blocked: false,
        fixedFrac: { num: 1, den: 6 },
        fixedReason: '1/6 fardh + Ashabah (sisa) karena ada keturunan perempuan tanpa keturunan laki-laki',
        ashabahWeight: 1,
        ashabahReason: 'Ashabah bi-nafsih menggantikan posisi ayah',
      });
    } else {
      working.push({
        key: 'kakek',
        label: 'Kakek (Sahih)',
        count: 1,
        blocked: false,
        ashabahWeight: 1,
        ashabahReason: 'Ashabah bi-nafsih karena tidak ada ayah dan tidak ada keturunan',
      });
    }
  }

  // 5. Grandmother
  if (h.nenek > 0) {
    if (hasMother) {
      pushBlocked('nenek', 'Nenek (Sahih)', h.nenek, 'Terhalang (Mahjub Hirman) oleh keberadaan Ibu.');
    } else {
      working.push({
        key: 'nenek',
        label: h.nenek > 1 ? `Nenek (${h.nenek} orang)` : 'Nenek (Sahih)',
        count: h.nenek,
        blocked: false,
        fixedFrac: { num: 1, den: 6 },
        fixedReason: '1/6 (dibagi rata jika lebih dari satu) karena tidak ada Ibu',
      });
    }
  }

  // 6. Children (Sons & Daughters)
  if (h.anakLaki > 0) {
    working.push({
      key: 'anakLaki',
      label: h.anakLaki > 1 ? `Anak Laki-laki (${h.anakLaki} orang)` : 'Anak Laki-laki',
      count: h.anakLaki,
      blocked: false,
      ashabahWeight: h.anakLaki * 2,
      ashabahReason:
        h.anakPerempuan > 0
          ? 'Ashabah bersama anak perempuan dengan rasio 2:1 (QS. An-Nisa: 11)'
          : 'Ashabah bi-nafsih mengambil seluruh sisa harta',
    });
    if (h.anakPerempuan > 0) {
      working.push({
        key: 'anakPerempuan',
        label: h.anakPerempuan > 1 ? `Anak Perempuan (${h.anakPerempuan} orang)` : 'Anak Perempuan',
        count: h.anakPerempuan,
        blocked: false,
        ashabahWeight: h.anakPerempuan * 1,
        ashabahReason: 'Ashabah bi-ghairih bersama anak laki-laki dengan rasio 1:2 (QS. An-Nisa: 11)',
      });
    }
  } else if (h.anakPerempuan > 0) {
    const frac: Fraction = h.anakPerempuan === 1 ? { num: 1, den: 2 } : { num: 2, den: 3 };
    working.push({
      key: 'anakPerempuan',
      label: h.anakPerempuan > 1 ? `Anak Perempuan (${h.anakPerempuan} orang)` : 'Anak Perempuan',
      count: h.anakPerempuan,
      blocked: false,
      fixedFrac: frac,
      fixedReason:
        h.anakPerempuan === 1
          ? '1/2 karena anak perempuan tunggal tanpa anak laki-laki — QS. An-Nisa: 11'
          : '2/3 (dibagi rata) karena dua atau lebih anak perempuan tanpa anak laki-laki — QS. An-Nisa: 11',
    });
  }

  // 7. Grandchildren (from Son)
  if (h.cucuLaki > 0 || h.cucuPerempuan > 0) {
    if (hasSon) {
      pushBlocked('cucuLaki', 'Cucu Laki-laki (dari Anak Laki-laki)', h.cucuLaki, 'Terhalang (Mahjub) oleh Anak Laki-laki.');
      pushBlocked('cucuPerempuan', 'Cucu Perempuan (dari Anak Laki-laki)', h.cucuPerempuan, 'Terhalang (Mahjub) oleh Anak Laki-laki.');
    } else if (h.cucuLaki > 0) {
      working.push({
        key: 'cucuLaki',
        label: h.cucuLaki > 1 ? `Cucu Laki-laki (${h.cucuLaki} orang)` : 'Cucu Laki-laki',
        count: h.cucuLaki,
        blocked: false,
        ashabahWeight: h.cucuLaki * 2,
        ashabahReason:
          h.cucuPerempuan > 0
            ? 'Ashabah bersama cucu perempuan dengan rasio 2:1 (tidak ada anak laki-laki)'
            : 'Ashabah bi-nafsih (tidak ada anak laki-laki)',
      });
      if (h.cucuPerempuan > 0) {
        working.push({
          key: 'cucuPerempuan',
          label: h.cucuPerempuan > 1 ? `Cucu Perempuan (${h.cucuPerempuan} orang)` : 'Cucu Perempuan',
          count: h.cucuPerempuan,
          blocked: false,
          ashabahWeight: h.cucuPerempuan * 1,
          ashabahReason: 'Ashabah bi-ghairih bersama cucu laki-laki (rasio 1:2)',
        });
      }
    } else if (h.cucuPerempuan > 0) {
      if (h.anakPerempuan >= 2) {
        pushBlocked(
          'cucuPerempuan',
          'Cucu Perempuan (dari Anak Laki-laki)',
          h.cucuPerempuan,
          'Terhalang (Mahjub) karena dua atau lebih anak perempuan telah memenuhi batas maksimal 2/3 dan tidak ada cucu laki-laki.'
        );
      } else if (h.anakPerempuan === 1) {
        working.push({
          key: 'cucuPerempuan',
          label: h.cucuPerempuan > 1 ? `Cucu Perempuan (${h.cucuPerempuan} orang)` : 'Cucu Perempuan',
          count: h.cucuPerempuan,
          blocked: false,
          fixedFrac: { num: 1, den: 6 },
          fixedReason: '1/6 sebagai penyempurna batas 2/3 bersama satu anak perempuan (takmilah tsulutsain)',
        });
      } else {
        const frac: Fraction = h.cucuPerempuan === 1 ? { num: 1, den: 2 } : { num: 2, den: 3 };
        working.push({
          key: 'cucuPerempuan',
          label: h.cucuPerempuan > 1 ? `Cucu Perempuan (${h.cucuPerempuan} orang)` : 'Cucu Perempuan',
          count: h.cucuPerempuan,
          blocked: false,
          fixedFrac: frac,
          fixedReason:
            h.cucuPerempuan === 1
              ? '1/2 karena tunggal tanpa anak dan tanpa cucu laki-laki'
              : '2/3 (dibagi rata) karena dua atau lebih tanpa anak dan tanpa cucu laki-laki',
        });
      }
    }
  }

  // 8. Siblings (Kalalah rules: blocked by Male Descendant or Father or Grandfather per Hanafi/standard classroom simplification)
  const siblingsBlockedByAscOrDesc = hasMaleDescendant || hasFather || hasGrandfather;
  const siblingBlockerName = hasMaleDescendant
    ? 'keturunan laki-laki (anak/cucu laki-laki)'
    : hasFather
      ? 'Ayah'
      : 'Kakek';

  // Maternal Siblings (Saudara Seibu): blocked by ANY descendant or Father/Grandfather
  if (h.saudaraSeibu > 0) {
    if (hasAnyDescendant || hasFather || hasGrandfather) {
      pushBlocked(
        'saudaraSeibu',
        'Saudara Seibu',
        h.saudaraSeibu,
        `Terhalang (Mahjub) oleh keberadaan ${hasAnyDescendant ? 'keturunan (anak/cucu)' : hasFather ? 'Ayah' : 'Kakek'}.`
      );
    } else {
      const frac: Fraction = h.saudaraSeibu === 1 ? { num: 1, den: 6 } : { num: 1, den: 3 };
      working.push({
        key: 'saudaraSeibu',
        label: h.saudaraSeibu > 1 ? `Saudara Seibu (${h.saudaraSeibu} orang)` : 'Saudara Seibu',
        count: h.saudaraSeibu,
        blocked: false,
        fixedFrac: frac,
        fixedReason:
          h.saudaraSeibu === 1
            ? '1/6 dalam kondisi kalalah — QS. An-Nisa: 12'
            : '1/3 dibagi rata (laki-laki dan perempuan sama besar) dalam kondisi kalalah — QS. An-Nisa: 12',
      });
    }
  }

  // Full Siblings (Saudara Kandung)
  const hasFemaleDescendantOnly = !hasMaleDescendant && (hasDaughter || hasGranddaughter);
  const fullSiblingsActive = !siblingsBlockedByAscOrDesc && (h.saudaraLakiKandung > 0 || h.saudaraPerempuanKandung > 0);
  let fullSisterAsAshabahMaGhairih = false;

  if (h.saudaraLakiKandung > 0 || h.saudaraPerempuanKandung > 0) {
    if (siblingsBlockedByAscOrDesc) {
      pushBlocked('saudaraLakiKandung', 'Saudara Laki-laki Kandung', h.saudaraLakiKandung, `Terhalang (Mahjub) oleh ${siblingBlockerName}.`);
      pushBlocked('saudaraPerempuanKandung', 'Saudara Perempuan Kandung', h.saudaraPerempuanKandung, `Terhalang (Mahjub) oleh ${siblingBlockerName}.`);
    } else if (h.saudaraLakiKandung > 0) {
      working.push({
        key: 'saudaraLakiKandung',
        label: h.saudaraLakiKandung > 1 ? `Saudara Laki-laki Kandung (${h.saudaraLakiKandung} orang)` : 'Saudara Laki-laki Kandung',
        count: h.saudaraLakiKandung,
        blocked: false,
        ashabahWeight: h.saudaraLakiKandung * 2,
        ashabahReason:
          h.saudaraPerempuanKandung > 0
            ? 'Ashabah bersama saudara perempuan kandung (rasio 2:1) — QS. An-Nisa: 176'
            : 'Ashabah bi-nafsih dalam kondisi kalalah — QS. An-Nisa: 176',
      });
      if (h.saudaraPerempuanKandung > 0) {
        working.push({
          key: 'saudaraPerempuanKandung',
          label: h.saudaraPerempuanKandung > 1 ? `Saudara Perempuan Kandung (${h.saudaraPerempuanKandung} orang)` : 'Saudara Perempuan Kandung',
          count: h.saudaraPerempuanKandung,
          blocked: false,
          ashabahWeight: h.saudaraPerempuanKandung * 1,
          ashabahReason: 'Ashabah bi-ghairih bersama saudara laki-laki kandung (rasio 1:2)',
        });
      }
    } else if (h.saudaraPerempuanKandung > 0) {
      if (hasFemaleDescendantOnly) {
        fullSisterAsAshabahMaGhairih = true;
        working.push({
          key: 'saudaraPerempuanKandung',
          label: h.saudaraPerempuanKandung > 1 ? `Saudara Perempuan Kandung (${h.saudaraPerempuanKandung} orang)` : 'Saudara Perempuan Kandung',
          count: h.saudaraPerempuanKandung,
          blocked: false,
          ashabahWeight: h.saudaraPerempuanKandung,
          ashabahReason: 'Ashabah ma\'a ghairih karena bersama keturunan perempuan (anak/cucu perempuan)',
        });
      } else {
        const frac: Fraction = h.saudaraPerempuanKandung === 1 ? { num: 1, den: 2 } : { num: 2, den: 3 };
        working.push({
          key: 'saudaraPerempuanKandung',
          label: h.saudaraPerempuanKandung > 1 ? `Saudara Perempuan Kandung (${h.saudaraPerempuanKandung} orang)` : 'Saudara Perempuan Kandung',
          count: h.saudaraPerempuanKandung,
          blocked: false,
          fixedFrac: frac,
          fixedReason:
            h.saudaraPerempuanKandung === 1
              ? '1/2 karena tunggal dalam kondisi kalalah — QS. An-Nisa: 176'
              : '2/3 (dibagi rata) karena dua atau lebih dalam kondisi kalalah — QS. An-Nisa: 176',
        });
      }
    }
  }

  // Paternal Half-Siblings (Saudara Seayah)
  if (h.saudaraLakiSeayah > 0 || h.saudaraPerempuanSeayah > 0) {
    if (siblingsBlockedByAscOrDesc) {
      pushBlocked('saudaraLakiSeayah', 'Saudara Laki-laki Seayah', h.saudaraLakiSeayah, `Terhalang (Mahjub) oleh ${siblingBlockerName}.`);
      pushBlocked('saudaraPerempuanSeayah', 'Saudara Perempuan Seayah', h.saudaraPerempuanSeayah, `Terhalang (Mahjub) oleh ${siblingBlockerName}.`);
    } else if (h.saudaraLakiKandung > 0 || fullSisterAsAshabahMaGhairih) {
      const reason = h.saudaraLakiKandung > 0
        ? 'Terhalang (Mahjub) oleh Saudara Laki-laki Kandung.'
        : 'Terhalang (Mahjub) oleh Saudara Perempuan Kandung yang menjadi Ashabah ma\'a ghairih.';
      pushBlocked('saudaraLakiSeayah', 'Saudara Laki-laki Seayah', h.saudaraLakiSeayah, reason);
      pushBlocked('saudaraPerempuanSeayah', 'Saudara Perempuan Seayah', h.saudaraPerempuanSeayah, reason);
    } else if (h.saudaraLakiSeayah > 0) {
      working.push({
        key: 'saudaraLakiSeayah',
        label: h.saudaraLakiSeayah > 1 ? `Saudara Laki-laki Seayah (${h.saudaraLakiSeayah} orang)` : 'Saudara Laki-laki Seayah',
        count: h.saudaraLakiSeayah,
        blocked: false,
        ashabahWeight: h.saudaraLakiSeayah * 2,
        ashabahReason:
          h.saudaraPerempuanSeayah > 0
            ? 'Ashabah bersama saudara perempuan seayah (rasio 2:1)'
            : 'Ashabah bi-nafsih (tidak ada saudara laki-laki kandung)',
      });
      if (h.saudaraPerempuanSeayah > 0) {
        working.push({
          key: 'saudaraPerempuanSeayah',
          label: h.saudaraPerempuanSeayah > 1 ? `Saudara Perempuan Seayah (${h.saudaraPerempuanSeayah} orang)` : 'Saudara Perempuan Seayah',
          count: h.saudaraPerempuanSeayah,
          blocked: false,
          ashabahWeight: h.saudaraPerempuanSeayah * 1,
          ashabahReason: 'Ashabah bi-ghairih bersama saudara laki-laki seayah (rasio 1:2)',
        });
      }
    } else if (h.saudaraPerempuanSeayah > 0) {
      if (hasFemaleDescendantOnly && !fullSiblingsActive) {
        working.push({
          key: 'saudaraPerempuanSeayah',
          label: h.saudaraPerempuanSeayah > 1 ? `Saudara Perempuan Seayah (${h.saudaraPerempuanSeayah} orang)` : 'Saudara Perempuan Seayah',
          count: h.saudaraPerempuanSeayah,
          blocked: false,
          ashabahWeight: h.saudaraPerempuanSeayah,
          ashabahReason: 'Ashabah ma\'a ghairih bersama keturunan perempuan',
        });
      } else if (h.saudaraPerempuanKandung >= 2) {
        pushBlocked(
          'saudaraPerempuanSeayah',
          'Saudara Perempuan Seayah',
          h.saudaraPerempuanSeayah,
          'Terhalang (Mahjub) karena dua atau lebih saudara perempuan kandung telah memenuhi batas 2/3.'
        );
      } else if (h.saudaraPerempuanKandung === 1) {
        working.push({
          key: 'saudaraPerempuanSeayah',
          label: h.saudaraPerempuanSeayah > 1 ? `Saudara Perempuan Seayah (${h.saudaraPerempuanSeayah} orang)` : 'Saudara Perempuan Seayah',
          count: h.saudaraPerempuanSeayah,
          blocked: false,
          fixedFrac: { num: 1, den: 6 },
          fixedReason: '1/6 sebagai penyempurna batas 2/3 bersama satu saudara perempuan kandung',
        });
      } else {
        const frac: Fraction = h.saudaraPerempuanSeayah === 1 ? { num: 1, den: 2 } : { num: 2, den: 3 };
        working.push({
          key: 'saudaraPerempuanSeayah',
          label: h.saudaraPerempuanSeayah > 1 ? `Saudara Perempuan Seayah (${h.saudaraPerempuanSeayah} orang)` : 'Saudara Perempuan Seayah',
          count: h.saudaraPerempuanSeayah,
          blocked: false,
          fixedFrac: frac,
          fixedReason:
            h.saudaraPerempuanSeayah === 1
              ? '1/2 karena tunggal tanpa saudara kandung'
              : '2/3 (dibagi rata) karena dua atau lebih tanpa saudara kandung',
        });
      }
    }
  }

  // Step 3: Resolve Asal Masalah, Ashabah, Aul, and Radd
  const activeHeirs = working.filter((w) => !w.blocked);
  const fixedHeirs = activeHeirs.filter((w) => w.fixedFrac);
  const ashabahHeirs = activeHeirs.filter((w) => (w.ashabahWeight || 0) > 0);

  // Only highest-priority Ashabah group takes residue!
  // Priority order: Sons/Daughters > Grandsons/Granddaughters > Father > Grandfather > Full Siblings > Paternal Siblings
  const ashabahPriority: (keyof HeirsInput)[][] = [
    ['anakLaki', 'anakPerempuan'],
    ['cucuLaki', 'cucuPerempuan'],
    ['ayah'],
    ['kakek'],
    ['saudaraLakiKandung', 'saudaraPerempuanKandung'],
    ['saudaraLakiSeayah', 'saudaraPerempuanSeayah'],
  ];

  let winningAshabahKeys: (keyof HeirsInput)[] = [];
  for (const tier of ashabahPriority) {
    if (ashabahHeirs.some((a) => tier.includes(a.key))) {
      winningAshabahKeys = tier;
      break;
    }
  }
  const effectiveAshabah = ashabahHeirs.filter((a) => winningAshabahKeys.includes(a.key));

  // Calculate LCM (Asal Masalah) of fixed fractions
  let asalMasalah = 1;
  let totalFixed: Fraction = { num: 0, den: 1 };
  for (const fh of fixedHeirs) {
    if (fh.fixedFrac) {
      asalMasalah = lcm(asalMasalah, fh.fixedFrac.den);
      totalFixed = addFrac(totalFixed, fh.fixedFrac);
    }
  }

  const fixedSumNumInAM = Math.round((totalFixed.num * asalMasalah) / totalFixed.den);
  steps.push(
    `2. Identifikasi Ahli Waris & Asal Masalah: Terdaftar ${activeHeirs.length} kategori ahli waris berhak` +
      (working.length - activeHeirs.length > 0 ? ` dan ${working.length - activeHeirs.length} kategori terhalang (mahjub)` : '') +
      `. Asal masalah (KPK penyebut fardh) = ${asalMasalah}, jumlah bagian fardh = ${formatFrac(totalFixed)}.`
  );

  let mechanism: FaraidResult['mechanism'] = 'Normal';
  let aulDenominator: number | undefined;
  const finalMap = new Map<keyof HeirsInput, { ratio: number; label: string; status: HeirShareResult['status']; reason: string }>();

  if (totalFixed.num > totalFixed.den) {
    // AUL CASE: sum of fixed shares exceeds 1 -> scale denominator up to sum of numerators
    mechanism = 'Aul';
    aulDenominator = fixedSumNumInAM;
    steps.push(
      `3. Penerapan 'Aul: Total bagian Ashabul Furudh (${fixedSumNumInAM}/${asalMasalah}) melebihi 1. Penyebut dinaikkan (di-'aul-kan) dari ${asalMasalah} menjadi ${aulDenominator} sehingga setiap Ashabul Furudh menerima bagian secara proporsional; ahli waris ashabah tidak memperoleh sisa.`
    );
    for (const fh of fixedHeirs) {
      const f = fh.fixedFrac!;
      const numInAM = Math.round((f.num * asalMasalah) / f.den);
      const aulFrac = simplify({ num: numInAM, den: aulDenominator });
      finalMap.set(fh.key, {
        ratio: numInAM / aulDenominator,
        label: `${formatFrac(f)} → ${formatFrac(aulFrac)} ('Aul)`,
        status: 'Ashabul Furudh',
        reason: `${fh.fixedReason} (disesuaikan secara proporsional melalui 'Aul).`,
      });
    }
    for (const ah of effectiveAshabah) {
      if (!finalMap.has(ah.key)) {
        finalMap.set(ah.key, {
          ratio: 0,
          label: '0 (Habis oleh Furudh)',
          status: 'Ashabah',
          reason: `${ah.ashabahReason}, namun harta telah habis untuk Ashabul Furudh ('Aul).`,
        });
      }
    }
  } else if (effectiveAshabah.length > 0) {
    // NORMAL WITH ASHABAH
    const residue = subFrac({ num: 1, den: 1 }, totalFixed);
    mechanism = fixedHeirs.length === 0 ? 'Ashabah Penuh' : 'Normal';
    const totalWeight = effectiveAshabah.reduce((s, a) => s + (a.ashabahWeight || 0), 0);

    steps.push(
      `3. Pembagian Ashabul Furudh & Sisa (Ashabah): Bagian pasti (fardh) sebesar ${formatFrac(totalFixed)} (${formatRupiah(
        (totalFixed.num / totalFixed.den) * hartaWarisanBersih
      )}), sisa untuk Ashabah sebesar ${formatFrac(residue)} (${formatRupiah(
        (residue.num / residue.den) * hartaWarisanBersih
      )}) dibagi dalam ${totalWeight} porsi bobot.`
    );

    for (const fh of fixedHeirs) {
      const f = fh.fixedFrac!;
      finalMap.set(fh.key, {
        ratio: f.num / f.den,
        label: formatFrac(f),
        status: 'Ashabul Furudh',
        reason: fh.fixedReason || '',
      });
    }

    for (const ah of effectiveAshabah) {
      const weight = ah.ashabahWeight || 0;
      const ashFrac = mulFrac(residue, { num: weight, den: totalWeight });
      const existing = finalMap.get(ah.key);
      if (existing && ah.fixedFrac) {
        const combined = addFrac(ah.fixedFrac, ashFrac);
        finalMap.set(ah.key, {
          ratio: combined.num / combined.den,
          label: `${formatFrac(ah.fixedFrac)} + ${formatFrac(ashFrac)} = ${formatFrac(combined)}`,
          status: 'Ashabul Furudh + Ashabah',
          reason: `${ah.fixedReason}.`,
        });
      } else {
        finalMap.set(ah.key, {
          ratio: ashFrac.num / ashFrac.den,
          label: residue.num > 0 ? `${formatFrac(ashFrac)} (Sisa ${weight}/${totalWeight})` : '0 (Tidak ada sisa)',
          status: 'Ashabah',
          reason: ah.ashabahReason || '',
        });
      }
    }
  } else if (totalFixed.num < totalFixed.den) {
    // RADD CASE: sum < 1 and no Ashabah
    const nonSpouseFixed = fixedHeirs.filter((fh) => !fh.isSpouse);
    const spouseFixed = fixedHeirs.filter((fh) => fh.isSpouse);

    if (nonSpouseFixed.length > 0) {
      mechanism = 'Radd';
      let spouseSum: Fraction = { num: 0, den: 1 };
      for (const sf of spouseFixed) {
        spouseSum = addFrac(spouseSum, sf.fixedFrac!);
        finalMap.set(sf.key, {
          ratio: sf.fixedFrac!.num / sf.fixedFrac!.den,
          label: `${formatFrac(sf.fixedFrac!)} (Tetap)`,
          status: 'Ashabul Furudh',
          reason: `${sf.fixedReason} (Menurut jumhur ulama, pasangan tidak menerima Radd).`,
        });
      }

      const poolForRadd = subFrac({ num: 1, den: 1 }, spouseSum);
      let nonSpouseSum: Fraction = { num: 0, den: 1 };
      for (const nf of nonSpouseFixed) {
        nonSpouseSum = addFrac(nonSpouseSum, nf.fixedFrac!);
      }

      steps.push(
        `3. Penerapan Radd: Jumlah fardh (${formatFrac(totalFixed)}) kurang dari 1 dan tidak ada Ashabah. Sisa harta dikembalikan (Radd) secara proporsional kepada Ashabul Furudh nasab (selain suami/istri).`
      );

      for (const nf of nonSpouseFixed) {
        const proportion = mulFrac(nf.fixedFrac!, { num: nonSpouseSum.den, den: nonSpouseSum.num });
        const finalFrac = mulFrac(poolForRadd, proportion);
        finalMap.set(nf.key, {
          ratio: finalFrac.num / finalFrac.den,
          label: `${formatFrac(nf.fixedFrac!)} → ${formatFrac(finalFrac)} (Radd)`,
          status: 'Ashabul Furudh',
          reason: `${nf.fixedReason} (ditambah pengembalian sisa secara proporsional / Radd).`,
        });
      }
    } else {
      // Only spouse exists!
      mechanism = 'Baitul Mal / Dzawil Arham';
      warnings.push(
        'Hanya terdapat ahli waris pasangan (suami/istri) tanpa kerabat nasab/ashabah. Menurut jumhur ulama, sisa harta diserahkan ke Baitul Mal atau kerabat Dzawil Arham (sebagian ulama kontemporer/KHI memperbolehkan Radd kepada pasangan). Perlu penetapan otoritas keagamaan.'
      );
      steps.push(
        `3. Hanya terdapat ahli waris pasangan dengan bagian ${formatFrac(totalFixed)}; sisa harta (${formatFrac(
          subFrac({ num: 1, den: 1 }, totalFixed)
        )}) memerlukan penetapan lanjutan (Baitul Mal / Dzawil Arham).`
      );
      for (const sf of spouseFixed) {
        finalMap.set(sf.key, {
          ratio: sf.fixedFrac!.num / sf.fixedFrac!.den,
          label: formatFrac(sf.fixedFrac!),
          status: 'Ashabul Furudh',
          reason: sf.fixedReason || '',
        });
      }
    }
  } else {
    // Exact 100% by Ashabul Furudh
    mechanism = 'Normal';
    steps.push('3. Pembagian Pas (Adil): Total bagian Ashabul Furudh tepat 1 (100%) tanpa sisa maupun kekurangan.');
    for (const fh of fixedHeirs) {
      const f = fh.fixedFrac!;
      finalMap.set(fh.key, {
        ratio: f.num / f.den,
        label: formatFrac(f),
        status: 'Ashabul Furudh',
        reason: fh.fixedReason || '',
      });
    }
  }

  // Build final share rows
  const shares: HeirShareResult[] = [];
  let totalDistributed = 0;

  for (const w of working) {
    if (w.blocked) {
      shares.push({
        key: w.key,
        label: w.label,
        count: w.count,
        status: 'Mahjub (Terhalang)',
        fractionLabel: '0',
        shareRatio: 0,
        amountTotal: 0,
        amountPerPerson: 0,
        reason: w.blockReason || 'Terhalang oleh ahli waris yang lebih dekat.',
      });
    } else {
      const entry = finalMap.get(w.key);
      const ratio = entry ? entry.ratio : 0;
      const amountTotal = ratio * hartaWarisanBersih;
      const amountPerPerson = w.count > 0 ? amountTotal / w.count : 0;
      totalDistributed += amountTotal;
      shares.push({
        key: w.key,
        label: w.label,
        count: w.count,
        status: entry ? entry.status : 'Ashabah',
        fractionLabel: entry ? entry.label : '0',
        shareRatio: ratio,
        amountTotal,
        amountPerPerson,
        reason: entry ? entry.reason : '',
      });
    }
  }

  const remainingResidue = Math.max(0, Math.round(hartaWarisanBersih - totalDistributed));
  steps.push(
    `4. Hasil Akhir: Total harta terdistribusi sebesar ${formatRupiah(totalDistributed)}` +
      (remainingResidue > 1 ? ` dengan sisa belum terdistribusi ${formatRupiah(remainingResidue)}.` : ' (100% terdistribusi).')
  );

  return {
    valid: true,
    warnings,
    tirkah: {
      totalHarta,
      bagianHartaBersamaPasangan,
      hartaPewaris,
      biayaJenazah,
      utang,
      sisaSebelumWasiat,
      maksimalWasiat,
      wasiatDiakui,
      hartaWarisanBersih,
    },
    mechanism,
    asalMasalah,
    aulDenominator,
    shares,
    totalDistributed,
    remainingResidue,
    steps,
    disclaimer: EDUCATIONAL_DISCLAIMER,
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateFaraid, EMPTY_HEIRS } from './faraid';

test('Contoh kasus Pak Hendra: Istri + 2 Anak Laki-laki + 1 Anak Perempuan dari Rp160.000.000', () => {
  const res = calculateFaraid(
    { totalHarta: 160_000_000, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 },
    { ...EMPTY_HEIRS, istri: 1, anakLaki: 2, anakPerempuan: 1 }
  );
  assert.equal(res.valid, true);
  assert.equal(res.mechanism, 'Normal');
  assert.equal(res.tirkah.hartaWarisanBersih, 160_000_000);

  const istri = res.shares.find((s) => s.key === 'istri')!;
  const anakLaki = res.shares.find((s) => s.key === 'anakLaki')!;
  const anakPr = res.shares.find((s) => s.key === 'anakPerempuan')!;

  assert.equal(Math.round(istri.amountTotal), 20_000_000);
  assert.equal(Math.round(anakLaki.amountTotal), 112_000_000);
  assert.equal(Math.round(anakLaki.amountPerPerson), 56_000_000);
  assert.equal(Math.round(anakPr.amountTotal), 28_000_000);
  assert.equal(res.remainingResidue, 0);
});

test('Kasus Aul: Suami (1/2) + 2 Saudara Perempuan Kandung (2/3) + Ibu (1/6) -> Aul ke 8', () => {
  const res = calculateFaraid(
    { totalHarta: 80_000_000, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 },
    { ...EMPTY_HEIRS, suami: 1, saudaraPerempuanKandung: 2, ibu: 1 }
  );
  assert.equal(res.valid, true);
  assert.equal(res.mechanism, 'Aul');
  assert.equal(res.aulDenominator, 8);

  const suami = res.shares.find((s) => s.key === 'suami')!;
  const sdrPr = res.shares.find((s) => s.key === 'saudaraPerempuanKandung')!;
  const ibu = res.shares.find((s) => s.key === 'ibu')!;

  assert.equal(Math.round(suami.amountTotal), 30_000_000);
  assert.equal(Math.round(sdrPr.amountTotal), 40_000_000);
  assert.equal(Math.round(sdrPr.amountPerPerson), 20_000_000);
  assert.equal(Math.round(ibu.amountTotal), 10_000_000);
});

test('Kasus Radd tanpa pasangan: Ibu (1/6) + 1 Anak Perempuan (1/2) -> Ibu 1/4, Anak Pr 3/4', () => {
  const res = calculateFaraid(
    { totalHarta: 100_000_000, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 },
    { ...EMPTY_HEIRS, ibu: 1, anakPerempuan: 1 }
  );
  assert.equal(res.valid, true);
  assert.equal(res.mechanism, 'Radd');

  const ibu = res.shares.find((s) => s.key === 'ibu')!;
  const anakPr = res.shares.find((s) => s.key === 'anakPerempuan')!;
  assert.equal(Math.round(ibu.amountTotal), 25_000_000);
  assert.equal(Math.round(anakPr.amountTotal), 75_000_000);
});

test('Kasus Radd dengan pasangan: Istri (1/8) + 1 Anak Perempuan (1/2) -> Istri tetap 1/8, Anak Pr 7/8', () => {
  const res = calculateFaraid(
    { totalHarta: 80_000_000, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 },
    { ...EMPTY_HEIRS, istri: 1, anakPerempuan: 1 }
  );
  assert.equal(res.valid, true);
  assert.equal(res.mechanism, 'Radd');

  const istri = res.shares.find((s) => s.key === 'istri')!;
  const anakPr = res.shares.find((s) => s.key === 'anakPerempuan')!;
  assert.equal(Math.round(istri.amountTotal), 10_000_000);
  assert.equal(Math.round(anakPr.amountTotal), 70_000_000);
});

test('Kasus Hijab: Anak laki-laki dan Ayah menghijab Kakek, Cucu, dan Saudara', () => {
  const res = calculateFaraid(
    { totalHarta: 120_000_000, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 },
    { ...EMPTY_HEIRS, ayah: 1, kakek: 1, anakLaki: 1, cucuLaki: 1, saudaraLakiKandung: 2 }
  );
  assert.equal(res.valid, true);
  assert.equal(res.shares.find((s) => s.key === 'kakek')!.status, 'Mahjub (Terhalang)');
  assert.equal(res.shares.find((s) => s.key === 'cucuLaki')!.status, 'Mahjub (Terhalang)');
  assert.equal(res.shares.find((s) => s.key === 'saudaraLakiKandung')!.status, 'Mahjub (Terhalang)');
  assert.equal(Math.round(res.shares.find((s) => s.key === 'ayah')!.amountTotal), 20_000_000);
  assert.equal(Math.round(res.shares.find((s) => s.key === 'anakLaki')!.amountTotal), 100_000_000);
});

test('Pemotongan Tirkah: Harta Bersama, Biaya Jenazah, Utang, dan batas Wasiat maksimal 1/3', () => {
  const res = calculateFaraid(
    {
      totalHarta: 200_000_000,
      hartaBersama: 100_000_000, // 50jt hak istri sebelum waris -> harta pewaris 150jt
      biayaJenazah: 10_000_000,
      utang: 20_000_000, // sisa sebelum wasiat = 120jt -> maks wasiat 40jt
      wasiat: 60_000_000, // melebihi 1/3 -> dibatasi 40jt -> waris bersih 80jt
    },
    { ...EMPTY_HEIRS, istri: 1, anakLaki: 1 }
  );
  assert.equal(res.valid, true);
  assert.equal(res.tirkah.bagianHartaBersamaPasangan, 50_000_000);
  assert.equal(res.tirkah.wasiatDiakui, 40_000_000);
  assert.equal(res.tirkah.hartaWarisanBersih, 80_000_000);
  assert.ok(res.warnings.length > 0);
  assert.equal(Math.round(res.shares.find((s) => s.key === 'istri')!.amountTotal), 10_000_000);
  assert.equal(Math.round(res.shares.find((s) => s.key === 'anakLaki')!.amountTotal), 70_000_000);
});

test('Validasi error ketika Suami dan Istri dipilih bersamaan', () => {
  const res = calculateFaraid(
    { totalHarta: 100_000_000, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 },
    { ...EMPTY_HEIRS, suami: 1, istri: 1 }
  );
  assert.equal(res.valid, false);
  assert.ok(res.errorMessage && res.errorMessage.includes('Suami dan Istri'));
});

import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calculator,
  History,
  Minus,
  Plus,
  Printer,
  RotateCcw,
  Save,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { CalculatorHistoryEntry } from '../types/portal';
import {
  calculateFaraid,
  EDUCATIONAL_DISCLAIMER,
  EMPTY_HEIRS,
  formatRupiah,
  HeirsInput,
  TirkahInput,
} from '../utils/faraid';
import { ChartCanvas } from './ui/ChartCanvas';

interface CalculatorModuleProps {
  darkMode: boolean;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

const HEIR_FIELDS: { key: keyof HeirsInput; label: string; group: string; max: number }[] = [
  { key: 'suami', label: 'Suami', group: 'Pasangan', max: 1 },
  { key: 'istri', label: 'Istri', group: 'Pasangan', max: 4 },
  { key: 'ayah', label: 'Ayah', group: 'Orang Tua & Leluhur', max: 1 },
  { key: 'ibu', label: 'Ibu', group: 'Orang Tua & Leluhur', max: 1 },
  { key: 'kakek', label: 'Kakek (dari Ayah)', group: 'Orang Tua & Leluhur', max: 1 },
  { key: 'nenek', label: 'Nenek (Sahih)', group: 'Orang Tua & Leluhur', max: 2 },
  { key: 'anakLaki', label: 'Anak Laki-laki', group: 'Keturunan', max: 20 },
  { key: 'anakPerempuan', label: 'Anak Perempuan', group: 'Keturunan', max: 20 },
  { key: 'cucuLaki', label: 'Cucu Laki-laki (dari Anak Lk)', group: 'Keturunan', max: 20 },
  { key: 'cucuPerempuan', label: 'Cucu Perempuan (dari Anak Lk)', group: 'Keturunan', max: 20 },
  { key: 'saudaraLakiKandung', label: 'Saudara Laki-laki Kandung', group: 'Saudara (Kalalah)', max: 20 },
  { key: 'saudaraPerempuanKandung', label: 'Saudara Perempuan Kandung', group: 'Saudara (Kalalah)', max: 20 },
  { key: 'saudaraLakiSeayah', label: 'Saudara Laki-laki Seayah', group: 'Saudara (Kalalah)', max: 20 },
  { key: 'saudaraPerempuanSeayah', label: 'Saudara Perempuan Seayah', group: 'Saudara (Kalalah)', max: 20 },
  { key: 'saudaraSeibu', label: 'Saudara Seibu (Lk/Pr)', group: 'Saudara (Kalalah)', max: 20 },
];

export const CalculatorModule: React.FC<CalculatorModuleProps> = ({ darkMode, onNotify }) => {
  const [caseLabel, setCaseLabel] = useState('Simulasi Umum Keluarga');
  const [tirkah, setTirkah] = useState<TirkahInput>({
    totalHarta: 160_000_000,
    hartaBersama: 0,
    biayaJenazah: 0,
    utang: 0,
    wasiat: 0,
  });
  const [heirs, setHeirs] = useState<HeirsInput>({
    ...EMPTY_HEIRS,
    istri: 1,
    anakLaki: 2,
    anakPerempuan: 1,
  });
  const [result, setResult] = useState(() =>
    calculateFaraid(
      { totalHarta: 160_000_000, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 },
      { ...EMPTY_HEIRS, istri: 1, anakLaki: 2, anakPerempuan: 1 }
    )
  );
  const [history, setHistory] = useState<CalculatorHistoryEntry[]>([]);
  const [saving, setSaving] = useState(false);

  const loadHistory = async () => {
    try {
      const res = await apiRequest<{ history: CalculatorHistoryEntry[] }>('/api/calculator/history');
      setHistory(res.history);
    } catch {
      // Ignore silent history fetch error
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleCalculate = () => {
    const computed = calculateFaraid(tirkah, heirs);
    setResult(computed);
    if (!computed.valid) {
      onNotify('error', computed.errorMessage || 'Periksa kembali data input ahli waris.');
    } else {
      onNotify('success', 'Perhitungan faraid selesai diperbarui.');
    }
  };

  const applyPreset = (preset: 'hendra' | 'aul' | 'radd' | 'hijab') => {
    let nextTirkah: TirkahInput;
    let nextHeirs: HeirsInput;
    let label: string;
    if (preset === 'hendra') {
      label = 'Contoh Buku: Keluarga Pak Hendra (Normal)';
      nextTirkah = { totalHarta: 160_000_000, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 };
      nextHeirs = { ...EMPTY_HEIRS, istri: 1, anakLaki: 2, anakPerempuan: 1 };
    } else if (preset === 'aul') {
      label = "Simulasi Kasus 'Aul (Suami, 2 Sdr Pr, Ibu)";
      nextTirkah = { totalHarta: 80_000_000, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 };
      nextHeirs = { ...EMPTY_HEIRS, suami: 1, saudaraPerempuanKandung: 2, ibu: 1 };
    } else if (preset === 'radd') {
      label = 'Simulasi Kasus Radd (Ibu & 1 Anak Perempuan)';
      nextTirkah = { totalHarta: 100_000_000, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 };
      nextHeirs = { ...EMPTY_HEIRS, ibu: 1, anakPerempuan: 1 };
    } else {
      label = 'Simulasi Hijab & Wasiat (Ayah, Kakek, Anak Lk, Sdr)';
      nextTirkah = {
        totalHarta: 200_000_000,
        hartaBersama: 40_000_000,
        biayaJenazah: 5_000_000,
        utang: 15_000_000,
        wasiat: 20_000_000,
      };
      nextHeirs = { ...EMPTY_HEIRS, istri: 1, ayah: 1, kakek: 1, anakLaki: 1, saudaraLakiKandung: 2 };
    }
    setCaseLabel(label);
    setTirkah(nextTirkah);
    setHeirs(nextHeirs);
    setResult(calculateFaraid(nextTirkah, nextHeirs));
  };

  const handleReset = () => {
    setCaseLabel('Simulasi Baru');
    const zeroTirkah = { totalHarta: 0, hartaBersama: 0, biayaJenazah: 0, utang: 0, wasiat: 0 };
    setTirkah(zeroTirkah);
    setHeirs({ ...EMPTY_HEIRS });
    setResult(calculateFaraid(zeroTirkah, { ...EMPTY_HEIRS }));
  };

  const handleSave = async () => {
    if (!result.valid) {
      onNotify('error', 'Hitung skenario yang valid terlebih dahulu sebelum menyimpan.');
      return;
    }
    setSaving(true);
    try {
      const summary = result.shares
        .filter((s) => s.amountTotal > 0)
        .map((s) => `${s.label}: ${formatRupiah(s.amountTotal)}`)
        .join(' · ');
      await apiRequest('/api/calculator/history', {
        method: 'POST',
        body: {
          caseLabel: caseLabel.trim() || 'Simulasi Kalkulator Waris',
          netEstate: result.tirkah.hartaWarisanBersih,
          heirSummary: summary || 'Tidak ada distribusi',
          statusNote: result.mechanism,
        },
      });
      onNotify('success', 'Hasil perhitungan disimpan ke riwayat server.');
      loadHistory();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan riwayat.');
    } finally {
      setSaving(false);
    }
  };

  const chartConfig = useMemo(() => {
    const active = result.shares.filter((s) => s.amountTotal > 0);
    return {
      type: 'doughnut' as const,
      data: {
        labels: active.length ? active.map((s) => s.label) : ['Belum ada pembagian'],
        datasets: [
          {
            data: active.length ? active.map((s) => Math.round(s.amountTotal)) : [1],
            backgroundColor: ['#155EEF', '#0E6B4E', '#D97706', '#6366F1', '#0891B2', '#DB2777', '#65A30D'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom' as const,
            labels: {
              color: darkMode ? '#CBD5E1' : '#334155',
              usePointStyle: true,
              boxWidth: 8,
            },
          },
        },
      },
    };
  }, [result, darkMode]);

  const updateHeir = (key: keyof HeirsInput, delta: number, max: number) => {
    setHeirs((prev) => {
      const next = Math.min(max, Math.max(0, (prev[key] || 0) + delta));
      const updated = { ...prev, [key]: next };
      if (key === 'suami' && next > 0) updated.istri = 0;
      if (key === 'istri' && next > 0) updated.suami = 0;
      return updated;
    });
  };

  return (
    <div className="space-y-6">
      {/* Educational Disclaimer */}
      <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 flex items-start gap-3 text-amber-950 dark:text-amber-200 text-xs sm:text-sm">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Peringatan Pembelajaran:</strong> {EDUCATIONAL_DISCLAIMER}
        </p>
      </div>

      {/* Preset Scenario Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Skenario Uji Cepat:</span>
          <button
            type="button"
            onClick={() => applyPreset('hendra')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#155EEF]"
          >
            Kasus Pak Hendra
          </button>
          <button
            type="button"
            onClick={() => applyPreset('aul')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#155EEF]"
          >
            Kasus &apos;Aul
          </button>
          <button
            type="button"
            onClick={() => applyPreset('radd')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#155EEF]"
          >
            Kasus Radd
          </button>
          <button
            type="button"
            onClick={() => applyPreset('hijab')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#155EEF]"
          >
            Hijab & Tirkah Lengkap
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Printer className="w-3.5 h-3.5" /> Cetak / PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Inputs Panel */}
        <div className="xl:col-span-5 space-y-5 no-print">
          {/* Estate / Tirkah Card */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">1. Data Harta Peninggalan (Tirkah)</h3>
            <div>
              <label htmlFor="calc-label" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Label Kasus / Skenario
              </label>
              <input
                id="calc-label"
                type="text"
                value={caseLabel}
                onChange={(e) => setCaseLabel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'totalHarta', label: 'Total Harta Peninggalan (Rp)' },
                { id: 'hartaBersama', label: 'Harta Bersama / Gono-gini (Rp)' },
                { id: 'biayaJenazah', label: 'Biaya Pengurusan Jenazah (Rp)' },
                { id: 'utang', label: 'Total Utang Pewaris (Rp)' },
                { id: 'wasiat', label: 'Wasiat Sah Non-Ahli Waris (Rp)' },
              ].map((field) => (
                <div key={field.id} className={field.id === 'totalHarta' ? 'sm:col-span-2' : ''}>
                  <label htmlFor={`tirkah-${field.id}`} className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    {field.label}
                  </label>
                  <input
                    id={`tirkah-${field.id}`}
                    type="number"
                    min={0}
                    step={500000}
                    value={tirkah[field.id as keyof TirkahInput]}
                    onChange={(e) =>
                      setTirkah((prev) => ({ ...prev, [field.id]: Math.max(0, Number(e.target.value) || 0) }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular"
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Heirs Stepper Card */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">2. Daftar Ahli Waris</h3>
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {HEIR_FIELDS.map((hf) => (
                <div
                  key={hf.key}
                  className="flex items-center justify-between gap-2 py-2 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800"
                >
                  <div>
                    <p className="text-xs font-semibold text-slate-900 dark:text-white">{hf.label}</p>
                    <p className="text-[11px] text-slate-500">{hf.group}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={`Kurangi ${hf.label}`}
                      onClick={() => updateHeir(hf.key, -1, hf.max)}
                      className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-7 text-center font-mono-tabular text-sm font-bold text-slate-900 dark:text-white">
                      {heirs[hf.key]}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tambah ${hf.label}`}
                      onClick={() => updateHeir(hf.key, 1, hf.max)}
                      className="w-7 h-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="button"
                onClick={handleCalculate}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white font-semibold text-sm inline-flex items-center justify-center gap-2"
              >
                <Calculator className="w-4 h-4" />
                Hitung Warisan
              </button>
              <button
                type="button"
                disabled={saving || !result.valid}
                onClick={handleSave}
                className="py-2.5 px-4 rounded-xl bg-[#0E6B4E] hover:bg-emerald-800 text-white font-semibold text-sm inline-flex items-center gap-1.5 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                Simpan
              </button>
            </div>
          </section>
        </div>

        {/* Right Output & Visualization Panel */}
        <div className="xl:col-span-7 space-y-5">
          {!result.valid ? (
            <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200 text-sm">
              <strong>Input Belum Valid:</strong> {result.errorMessage}
            </div>
          ) : (
            <>
              {/* Net Estate & Mechanism Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-2xl bg-[#0F2854] text-white">
                  <p className="text-xs text-blue-200">Harta Warisan Bersih</p>
                  <p className="mt-1 font-mono-tabular text-xl font-extrabold">
                    {formatRupiah(result.tirkah.hartaWarisanBersih)}
                  </p>
                  <p className="text-[11px] text-blue-200 mt-0.5">Siap dibagikan sesuai faraid</p>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">Mekanisme Faraid</p>
                  <p className="mt-1 text-lg font-extrabold text-[#0E6B4E] dark:text-emerald-400">{result.mechanism}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Asal Masalah: {result.asalMasalah}
                    {result.aulDenominator ? ` → 'Aul ${result.aulDenominator}` : ''}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <p className="text-xs text-slate-500">Total Terdistribusi</p>
                  <p className="mt-1 font-mono-tabular text-lg font-extrabold text-slate-900 dark:text-white">
                    {formatRupiah(result.totalDistributed)}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Sisa belum terbagi: {formatRupiah(result.remainingResidue)}
                  </p>
                </div>
              </div>

              {/* Warnings if any (Wasiat > 1/3, Umariyyatain, Grandfather + Siblings, Baitul Mal) */}
              {result.warnings.length > 0 && (
                <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 space-y-1.5 text-xs text-amber-950 dark:text-amber-200">
                  {result.warnings.map((w, i) => (
                    <p key={i}>• {w}</p>
                  ))}
                </div>
              )}

              {/* Results Table */}
              <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4">
                  Rincian Bagian Ahli Waris ({caseLabel})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2.5 pr-3 font-semibold">Ahli Waris</th>
                        <th className="py-2.5 pr-3 font-semibold">Status</th>
                        <th className="py-2.5 pr-3 font-semibold">Porsi</th>
                        <th className="py-2.5 pr-3 font-semibold text-right">Total Kategori</th>
                        <th className="py-2.5 font-semibold text-right">Per Orang</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {result.shares.map((s) => (
                        <tr key={s.key} className="align-top">
                          <td className="py-3 pr-3">
                            <p className="font-semibold text-slate-900 dark:text-white">{s.label}</p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{s.reason}</p>
                          </td>
                          <td className="py-3 pr-3 text-xs font-semibold whitespace-nowrap">
                            <span
                              className={
                                s.status === 'Mahjub (Terhalang)'
                                  ? 'text-rose-600'
                                  : s.status === 'Ashabul Furudh'
                                    ? 'text-[#155EEF] dark:text-blue-400'
                                    : 'text-[#0E6B4E] dark:text-emerald-400'
                              }
                            >
                              {s.status}
                            </span>
                          </td>
                          <td className="py-3 pr-3 font-mono-tabular text-xs font-bold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                            {s.fractionLabel}
                          </td>
                          <td className="py-3 pr-3 text-right font-mono-tabular font-bold text-slate-900 dark:text-white whitespace-nowrap">
                            {formatRupiah(s.amountTotal)}
                          </td>
                          <td className="py-3 text-right font-mono-tabular text-xs font-semibold text-[#0E6B4E] dark:text-emerald-400 whitespace-nowrap">
                            {formatRupiah(s.amountPerPerson)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Chart + Juristic Steps */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-3">Diagram Pembagian Warisan</h4>
                  <ChartCanvas config={chartConfig} height={240} ariaLabel="Diagram proporsi pembagian warisan" />
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-3">Penjelasan Proses Perhitungan</h4>
                  <ol className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {result.steps.map((st, idx) => (
                      <li key={idx}>{st}</li>
                    ))}
                  </ol>
                </div>
              </div>
            </>
          )}

          {/* Saved Calculation History */}
          {history.length > 0 && (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 no-print">
              <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                <History className="w-4 h-4 text-[#155EEF]" />
                Riwayat Perhitungan Tersimpan
              </h4>
              <div className="space-y-2">
                {history.slice(0, 5).map((h) => (
                  <div
                    key={h.id}
                    className="p-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white">{h.caseLabel}</p>
                      <p className="text-slate-500 mt-0.5">{h.heirSummary}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono-tabular font-bold text-[#0E6B4E]">{formatRupiah(h.netEstate)}</p>
                      <p className="text-[11px] text-slate-400">
                        {h.savedBy} · {h.statusNote}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  ArrowDown,
  BookOpen,
  Calculator,
  ChevronDown,
  ChevronRight,
  Code2,
  HeartHandshake,
  HelpCircle,
  Scale,
} from 'lucide-react';
import { LEARNING_MATERIALS, MaterialSection } from '../data/materials';

interface MaterialsModuleProps {
  onOpenCalculator: () => void;
}

const CATEGORIES = ['Semua', 'Dasar Fikih', 'Dalil & Hukum', 'Perhitungan', 'Keadilan & Modern', 'STEAM-R & KKA'] as const;

export const MaterialsModule: React.FC<MaterialsModuleProps> = ({ onOpenCalculator }) => {
  const [categoryFilter, setCategoryFilter] = useState<string>('Semua');
  const [activeId, setActiveId] = useState<string>(LEARNING_MATERIALS[0].id);
  const [openAccordion, setOpenAccordion] = useState<number>(0);

  const visibleMaterials =
    categoryFilter === 'Semua'
      ? LEARNING_MATERIALS
      : LEARNING_MATERIALS.filter((m) => m.category === categoryFilter);

  const active: MaterialSection =
    visibleMaterials.find((m) => m.id === activeId) || visibleMaterials[0] || LEARNING_MATERIALS[0];

  const activeIdx = LEARNING_MATERIALS.findIndex((m) => m.id === active.id);

  return (
    <div className="space-y-6">
      {/* Header & Category Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Materi Pembelajaran Lengkap — Bab 9 Mawaris & Keadilan Keluarga
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            10 modul terstruktur PAI-BP Kelas XII dilengkapi dalil Al-Qur&apos;an berbahasa Arab RTL, tabel faraid, dan integrasi KKA.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCalculator}
          className="px-4 py-2 rounded-xl bg-[#0E6B4E] hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap"
        >
          <Calculator className="w-4 h-4" />
          Uji di Kalkulator Waris
        </button>
      </div>

      {/* Interactive Category Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl w-fit">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setCategoryFilter(cat);
              const nextList = cat === 'Semua' ? LEARNING_MATERIALS : LEARNING_MATERIALS.filter((m) => m.category === cat);
              if (nextList.length > 0) {
                setActiveId(nextList[0].id);
                setOpenAccordion(0);
              }
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-[#155EEF] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Module List */}
        <nav aria-label="Daftar 10 Materi Mawaris" className="lg:col-span-4 space-y-2">
          {visibleMaterials.map((m) => {
            const isSelected = m.id === active.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setActiveId(m.id);
                  setOpenAccordion(0);
                }}
                className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 ${
                  isSelected
                    ? 'bg-[#0F2854] text-white border-[#0F2854]'
                    : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-[#155EEF]'
                }`}
              >
                <span
                  className={`font-mono-tabular text-xs font-bold w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                    isSelected ? 'bg-amber-400 text-[#0F2854]' : 'bg-slate-100 dark:bg-slate-800 text-[#155EEF] dark:text-blue-400'
                  }`}
                >
                  {String(m.number).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-sm leading-snug">{m.title}</p>
                  <p className={`text-[11px] mt-0.5 ${isSelected ? 'text-blue-200' : 'text-slate-500 dark:text-slate-400'}`}>
                    {m.category} · {m.estimatedMin} menit
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Right Rich Content Reader */}
        <article className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 lg:p-8 space-y-6">
          {/* Module Header */}
          <div className="pb-5 border-b border-slate-100 dark:border-slate-800">
            <p className="text-xs font-semibold text-[#0E6B4E] dark:text-emerald-400">
              Materi {active.number} dari {LEARNING_MATERIALS.length} · {active.category} · Estimasi {active.estimatedMin} menit
            </p>
            <h3 className="mt-1.5 text-2xl font-extrabold text-slate-900 dark:text-white leading-tight">{active.title}</h3>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{active.subtitle}</p>
          </div>

          {/* Starter Question */}
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-900">
            <p className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4" /> Pertanyaan Pemantik
            </p>
            <p className="mt-1.5 text-sm text-amber-950 dark:text-amber-100 leading-relaxed">{active.starterQuestion}</p>
          </div>

          {/* Overview Paragraph */}
          <p className="text-sm lg:text-[15px] text-slate-700 dark:text-slate-200 leading-relaxed">{active.summary}</p>

          {/* Interactive Accordions for Key Points */}
          {active.keyPoints.length > 0 && (
            <div className="space-y-3">
              {active.keyPoints.map((kp, idx) => {
                const isOpen = openAccordion === idx;
                return (
                  <div key={kp.heading} className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenAccordion(isOpen ? -1 : idx)}
                      className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 bg-[#FAFBFD] dark:bg-slate-950/60 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                    >
                      <span className="font-bold text-sm text-slate-900 dark:text-white">{kp.heading}</span>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 py-4 text-sm text-slate-700 dark:text-slate-200 space-y-2.5 leading-relaxed bg-white dark:bg-slate-900">
                        <p>{kp.body}</p>
                        {kp.example && (
                          <p className="text-xs p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-200 border border-emerald-100 dark:border-emerald-900">
                            <strong>Contoh Kehidupan Sehari-hari:</strong> {kp.example}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Comparison Table (Hibah vs Wasiat vs Warisan) */}
          {active.comparisonTable && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-xs sm:text-sm text-left">
                <thead className="bg-[#0F2854] text-white">
                  <tr>
                    {active.comparisonTable.headers.map((h) => (
                      <th key={h} className="py-3 px-4 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {active.comparisonTable.rows.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      {row.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`py-3 px-4 ${cIdx === 0 ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'}`}
                        >
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Arabic Quranic Verses Cards (RTL Amiri) */}
          {active.verses && (
            <div className="space-y-5">
              {active.verses.map((v) => (
                <div
                  key={`${v.surah}-${v.ayah}`}
                  className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-[#F7FCF9] dark:bg-emerald-950/20 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between text-xs font-bold text-[#0E6B4E] dark:text-emerald-400">
                    <span className="flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4" />
                      {v.surah} · {v.ayah}
                    </span>
                    <span>Dalil Al-Qur&apos;an</span>
                  </div>
                  <p
                    dir="rtl"
                    lang="ar"
                    className="font-arabic text-2xl sm:text-3xl text-slate-900 dark:text-white text-right leading-[2.3] py-2"
                  >
                    ﴿{v.arabic}﴾
                  </p>
                  <p className="text-sm italic text-slate-700 dark:text-slate-200 leading-relaxed">
                    &ldquo;{v.translation}&rdquo;
                  </p>
                  <div className="pt-3 border-t border-emerald-200/70 dark:border-emerald-900 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">Isi Kandungan Ayat</p>
                      <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">{v.contentSummary}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[#0E6B4E] dark:text-emerald-400">Prinsip Keadilan</p>
                      <p className="mt-1 text-slate-600 dark:text-slate-300 leading-relaxed">{v.justicePrinciple}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Complete 6-Fraction Ashabul Furudh Table */}
          {active.furudhTable && (
            <div className="space-y-3">
              <h4 className="font-bold text-base text-slate-900 dark:text-white flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#0E6B4E]" />
                Tabel Bagian Pasti (Ashabul Furudh) Beserta Syarat Keberlakuannya
              </h4>
              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-xs sm:text-sm text-left">
                  <thead className="bg-[#0E6B4E] text-white">
                    <tr>
                      <th className="py-3 px-4 font-semibold w-20">Bagian</th>
                      <th className="py-3 px-4 font-semibold w-52">Ahli Waris Berhak</th>
                      <th className="py-3 px-4 font-semibold">Syarat Keberlakuan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {active.furudhTable.map((group) =>
                      group.recipients.map((rec, rIdx) => (
                        <tr key={`${group.fraction}-${rec.heir}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                          {rIdx === 0 && (
                            <td
                              rowSpan={group.recipients.length}
                              className="py-3 px-4 font-mono-tabular font-extrabold text-base text-[#0F2854] dark:text-blue-300 align-top bg-slate-50/70 dark:bg-slate-950/60"
                            >
                              {group.fraction}
                            </td>
                          )}
                          <td className="py-3 px-4 font-semibold text-slate-900 dark:text-white align-top">{rec.heir}</td>
                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300 leading-relaxed">{rec.conditions}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tirkah Flow Steps Diagram */}
          {active.flowSteps && (
            <div className="space-y-3">
              <h4 className="font-bold text-base text-slate-900 dark:text-white">
                Diagram Alur Urutan Pengelolaan Tirkah
              </h4>
              <div className="space-y-2">
                {active.flowSteps.map((s, idx) => (
                  <React.Fragment key={s.step}>
                    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/50 flex items-start gap-4">
                      <span className="w-8 h-8 rounded-full bg-[#155EEF] text-white font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0">
                        {s.step}
                      </span>
                      <div>
                        <h5 className="font-bold text-sm text-slate-900 dark:text-white">{s.title}</h5>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{s.detail}</p>
                      </div>
                    </div>
                    {idx < active.flowSteps!.length - 1 && (
                      <div className="flex justify-center">
                        <ArrowDown className="w-4 h-4 text-[#155EEF]" />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          {/* Worked Example (Pak Hendra) */}
          {active.workedExample && (
            <div className="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/40 dark:bg-blue-950/20 p-5 space-y-4">
              <div>
                <h4 className="font-bold text-base text-[#0F2854] dark:text-blue-200">{active.workedExample.title}</h4>
                <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {active.workedExample.scenario}
                </p>
              </div>

              <ol className="list-decimal list-inside space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                {active.workedExample.steps.map((st, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {st}
                  </li>
                ))}
              </ol>

              <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#0F2854] text-white text-xs">
                    <tr>
                      <th className="py-2.5 px-4">Ahli Waris</th>
                      <th className="py-2.5 px-4">Status</th>
                      <th className="py-2.5 px-4">Bagian</th>
                      <th className="py-2.5 px-4 text-right">Nominal Rupiah</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {active.workedExample.table.map((row) => (
                      <tr key={row.heir}>
                        <td className="py-2.5 px-4 font-semibold text-slate-900 dark:text-white">{row.heir}</td>
                        <td className="py-2.5 px-4 text-xs text-slate-600 dark:text-slate-300">{row.status}</td>
                        <td className="py-2.5 px-4 font-mono-tabular text-xs font-semibold text-[#155EEF] dark:text-blue-400">
                          {row.fraction}
                        </td>
                        <td className="py-2.5 px-4 text-right font-mono-tabular font-bold text-[#0E6B4E] dark:text-emerald-400">
                          {row.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <p className="text-xs text-amber-900 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 p-3 rounded-xl">
                {active.workedExample.cautionNote}
              </p>
            </div>
          )}

          {/* KKA Pseudocode & Flowchart */}
          {active.pseudocode && (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-2">
                  <Code2 className="w-4 h-4 text-[#155EEF]" />
                  Pseudocode Simulasi Identifikasi & Perhitungan Waris
                </h4>
                <pre className="p-4 rounded-xl bg-slate-950 text-emerald-300 font-mono-tabular text-xs overflow-x-auto leading-relaxed">
                  {active.pseudocode}
                </pre>
              </div>

              {active.flowchartSteps && (
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-3">Flowchart Alur Algoritma Faraid</h4>
                  <div className="flex flex-col items-center gap-2">
                    {active.flowchartSteps.map((node, idx) => (
                      <React.Fragment key={node.id}>
                        <div
                          className={`px-4 py-2.5 text-xs font-semibold text-center max-w-md w-full border ${
                            node.type === 'start' || node.type === 'end'
                              ? 'rounded-full bg-[#0F2854] text-white border-[#0F2854] max-w-[180px]'
                              : node.type === 'decision'
                                ? 'rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200 border-amber-300 dark:border-amber-800'
                                : 'rounded-xl bg-blue-50 dark:bg-blue-950/40 text-slate-900 dark:text-blue-100 border-blue-200 dark:border-blue-900'
                          }`}
                        >
                          {node.label}
                        </div>
                        {idx < active.flowchartSteps!.length - 1 && <ArrowDown className="w-4 h-4 text-slate-400" />}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Character Values Grid */}
          {active.characterValues && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {active.characterValues.map((cv) => (
                <div
                  key={cv.name}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/40"
                >
                  <h5 className="font-bold text-sm text-[#0E6B4E] dark:text-emerald-400 flex items-center gap-1.5">
                    <HeartHandshake className="w-4 h-4" />
                    {cv.name}
                  </h5>
                  <p className="mt-1.5 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{cv.description}</p>
                  <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <strong>Praktik Nyata:</strong> {cv.dailyPractice}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Reflective Question */}
          <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900">
            <p className="text-xs font-bold text-[#155EEF] dark:text-blue-300">Pertanyaan Reflektif</p>
            <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{active.reflectiveQuestion}</p>
          </div>

          {/* Prev / Next Module Navigation */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              disabled={activeIdx <= 0}
              onClick={() => {
                if (activeIdx > 0) {
                  setCategoryFilter('Semua');
                  setActiveId(LEARNING_MATERIALS[activeIdx - 1].id);
                  setOpenAccordion(0);
                }
              }}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold disabled:opacity-40"
            >
              Materi Sebelumnya
            </button>
            <button
              type="button"
              disabled={activeIdx >= LEARNING_MATERIALS.length - 1}
              onClick={() => {
                if (activeIdx < LEARNING_MATERIALS.length - 1) {
                  setCategoryFilter('Semua');
                  setActiveId(LEARNING_MATERIALS[activeIdx + 1].id);
                  setOpenAccordion(0);
                }
              }}
              className="px-4 py-2 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white text-xs font-semibold disabled:opacity-40"
            >
              Materi Berikutnya
            </button>
          </div>
        </article>
      </div>
    </div>
  );
};

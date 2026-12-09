import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileSpreadsheet, Printer, Search } from 'lucide-react';
import { apiRequest } from '../api/client';
import { GroupAssessment, LkpdSubmission, QuizResult, ReflectionSubmission, StudyGroup } from '../types/portal';
import { ChartCanvas } from './ui/ChartCanvas';

interface ReportStudentRow {
  id: string;
  name: string;
  kelas: string;
  groupId: string;
  groupName: string;
  role: string;
  lkpdStatus: string;
  quizScore: number | null;
  quizPassed: boolean | null;
  groupScore: number | null;
  groupPredicate: string | null;
  reflectionDone: boolean;
  progress: number;
}

interface ReportSummaryPayload {
  students: ReportStudentRow[];
  groups: StudyGroup[];
  lkpds: LkpdSubmission[];
  quizResults: QuizResult[];
  quizStats: { count: number; highest: number; lowest: number; average: number; passRate: number };
  assessments: GroupAssessment[];
  reflections: ReflectionSubmission[];
}

interface ReportsModuleProps {
  darkMode: boolean;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

const PAGE_SIZE = 8;

export const ReportsModule: React.FC<ReportsModuleProps> = ({ darkMode, onNotify }) => {
  const [report, setReport] = useState<ReportSummaryPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [page, setPage] = useState(1);

  useEffect(() => {
    apiRequest<ReportSummaryPayload>('/api/reports/summary')
      .then((res) => setReport(res))
      .catch((err) => onNotify('error', err instanceof Error ? err.message : 'Gagal memuat laporan.'))
      .finally(() => setLoading(false));
  }, []);

  const filteredStudents = useMemo(() => {
    if (!report) return [];
    return report.students.filter((s) => {
      const matchGroup = groupFilter === 'all' || s.groupId === groupFilter;
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.groupName.toLowerCase().includes(q) ||
        s.kelas.toLowerCase().includes(q);
      return matchGroup && matchSearch;
    });
  }, [report, groupFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredStudents.length / PAGE_SIZE));
  const paginatedStudents = filteredStudents.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const exportCsv = () => {
    const header = ['Nama Siswa', 'Kelas', 'Kelompok', 'Peran', 'Status LKPD', 'Nilai Kuis', 'Nilai Kelompok', 'Predikat', 'Refleksi', 'Progres (%)'];
    const rows = filteredStudents.map((s) => [
      s.name,
      s.kelas,
      s.groupName,
      s.role,
      s.lkpdStatus,
      s.quizScore !== null ? String(s.quizScore) : '-',
      s.groupScore !== null ? String(s.groupScore) : '-',
      s.groupPredicate || '-',
      s.reflectionDone ? 'Selesai' : 'Belum',
      String(s.progress),
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-mawaris-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('success', 'Laporan CSV berhasil diunduh.');
  };

  const exportExcel = () => {
    const escapeXml = (s: string) =>
      String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const rowsXml = filteredStudents
      .map(
        (s) =>
          `<Row>` +
          [
            s.name,
            s.kelas,
            s.groupName,
            s.role,
            s.lkpdStatus,
            s.quizScore !== null ? String(s.quizScore) : '-',
            s.groupScore !== null ? String(s.groupScore) : '-',
            s.reflectionDone ? 'Selesai' : 'Belum',
            `${s.progress}%`,
          ]
            .map((v) => `<Cell><Data ss:Type="String">${escapeXml(v)}</Data></Cell>`)
            .join('') +
          `</Row>`
      )
      .join('');

    const headerXml = `<Row>${[
      'Nama Siswa',
      'Kelas',
      'Kelompok',
      'Peran',
      'LKPD',
      'Nilai Kuis',
      'Nilai Kelompok',
      'Refleksi',
      'Progres',
    ]
      .map((h) => `<Cell><Data ss:Type="String">${h}</Data></Cell>`)
      .join('')}</Row>`;

    const workbook = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="Laporan Mawaris">
    <Table>${headerXml}${rowsXml}</Table>
  </Worksheet>
</Workbook>`;

    const blob = new Blob([workbook], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `laporan-mawaris-${new Date().toISOString().slice(0, 10)}.xls`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('success', 'Laporan Excel (.xls) berhasil diunduh.');
  };

  const progressChartConfig = useMemo(() => {
    if (!report) {
      return { type: 'bar' as const, data: { labels: [], datasets: [] } };
    }
    const labels = report.groups.map((g) => g.name.replace(/^Kelompok\s+\d+\s*[—-]\s*/i, ''));
    const groupScores = report.groups.map((g) => report.assessments.find((a) => a.groupId === g.id)?.finalScore || 0);
    const quizAvgs = report.groups.map((g) => {
      const qr = report.quizResults.filter((r) => r.groupId === g.id);
      return qr.length ? Math.round(qr.reduce((s, r) => s + r.score, 0) / qr.length) : 0;
    });
    return {
      type: 'bar' as const,
      data: {
        labels,
        datasets: [
          { label: 'Nilai Rubrik Kelompok', data: groupScores, backgroundColor: '#155EEF', borderRadius: 6 },
          { label: 'Rata-rata Kuis', data: quizAvgs, backgroundColor: '#0E6B4E', borderRadius: 6 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: { color: darkMode ? '#94A3B8' : '#64748B' },
            grid: { color: darkMode ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)' },
          },
          x: { ticks: { color: darkMode ? '#94A3B8' : '#64748B' }, grid: { display: false } },
        },
        plugins: {
          legend: { labels: { color: darkMode ? '#CBD5E1' : '#334155' } },
        },
      },
    };
  }, [report, darkMode]);

  if (loading || !report) {
    return <div className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />;
  }

  const submittedLkpdCount = report.lkpds.filter((l) => l.status !== 'draft').length;
  const incompleteStudents = report.students.filter((s) => s.progress < 100).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Laporan & Rekap Hasil Pembelajaran</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Rekap terpadu peserta, LKPD, kuis, penilaian rubrik kelompok, dan refleksi siswa.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={exportExcel}
            className="px-3.5 py-2 rounded-xl bg-[#0E6B4E] hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4" /> Export Excel
          </button>
          <button
            type="button"
            onClick={exportCsv}
            className="px-3.5 py-2 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" /> Download CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Printer className="w-4 h-4" /> Cetak / PDF
          </button>
        </div>
      </div>

      {/* 4 Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Rekap Peserta</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
            {report.students.length} Siswa
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {report.groups.length} kelompok · {incompleteStudents} belum 100%
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Rekap LKPD</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#0E6B4E]">
            {submittedLkpdCount} / {report.groups.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Kelompok mengumpulkan LKPD</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Rekap Kuis</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#155EEF]">
            Rata-rata {report.quizStats.average}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Tertinggi {report.quizStats.highest} · Terendah {report.quizStats.lowest} · Tuntas {report.quizStats.passRate}%
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-500">Penilaian & Refleksi</p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums text-amber-600">
            {report.assessments.length} / {report.groups.length}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Kelompok dinilai · {report.reflections.length} refleksi masuk
          </p>
        </div>
      </div>

      {/* Group Comparison Chart */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-3">
          Perbandingan Nilai Rubrik & Rata-rata Kuis per Kelompok
        </h3>
        <ChartCanvas config={progressChartConfig} height={240} ariaLabel="Grafik perbandingan nilai kelompok dan kuis" />
      </section>

      {/* Unified Filterable Table with Pagination */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 no-print">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">Rekap Keseluruhan per Siswa</h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                aria-label="Cari siswa pada laporan"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama siswa..."
                className="pl-9 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
            <select
              aria-label="Filter kelompok pada laporan"
              value={groupFilter}
              onChange={(e) => {
                setGroupFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              <option value="all">Semua Kelompok</option>
              {report.groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-3 font-semibold">Siswa</th>
                <th className="py-2.5 pr-3 font-semibold">Kelompok</th>
                <th className="py-2.5 pr-3 font-semibold">LKPD</th>
                <th className="py-2.5 pr-3 font-semibold text-right">Kuis</th>
                <th className="py-2.5 pr-3 font-semibold text-right">Kelompok</th>
                <th className="py-2.5 pr-3 font-semibold">Refleksi</th>
                <th className="py-2.5 font-semibold text-right">Progres</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paginatedStudents.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-3 pr-3 font-semibold text-slate-900 dark:text-white">
                    {s.name}
                    <span className="block text-[11px] font-normal text-slate-500">
                      {s.kelas} · {s.role === 'ketua' ? 'Ketua' : 'Anggota'}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-xs text-slate-600 dark:text-slate-300">{s.groupName}</td>
                  <td className="py-3 pr-3 text-xs font-semibold">
                    <span className={s.lkpdStatus === 'submitted' || s.lkpdStatus === 'reviewed' ? 'text-[#0E6B4E]' : 'text-slate-400'}>
                      {s.lkpdStatus === 'reviewed'
                        ? 'Diulas'
                        : s.lkpdStatus === 'submitted'
                          ? 'Terkirim'
                          : s.lkpdStatus === 'draft'
                            ? 'Draf'
                            : 'Belum'}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-right font-mono-tabular font-bold text-[#155EEF]">
                    {s.quizScore !== null ? s.quizScore : '—'}
                  </td>
                  <td className="py-3 pr-3 text-right font-mono-tabular font-bold text-[#0E6B4E]">
                    {s.groupScore !== null ? `${s.groupScore} (${s.groupPredicate})` : '—'}
                  </td>
                  <td className="py-3 pr-3 text-xs">
                    {s.reflectionDone ? (
                      <span className="text-[#0E6B4E] font-semibold">Selesai</span>
                    ) : (
                      <span className="text-slate-400">Belum</span>
                    )}
                  </td>
                  <td className="py-3 text-right font-mono-tabular font-bold text-slate-900 dark:text-white">
                    {s.progress}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs no-print">
            <span className="text-slate-500">
              Menampilkan {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, filteredStudents.length)} dari{' '}
              {filteredStudents.length} siswa
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              >
                Sebelumnya
              </button>
              <span className="font-mono-tabular font-semibold">
                {page} / {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 disabled:opacity-40"
              >
                Berikutnya
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};

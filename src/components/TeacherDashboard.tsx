import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  FolderKanban,
  Megaphone,
  Presentation,
  Users,
} from 'lucide-react';
import { ActivityLog, Announcement, AuthUser, GroupAssessment, QuizResult, SheetsConfig, TimerState } from '../types/portal';
import { ComputedTimer, LEARNING_STAGES } from '../utils/timer';
import { ChartCanvas } from './ui/ChartCanvas';

export interface TeacherOverviewData {
  stats: {
    totalStudents: number;
    totalGroups: number;
    studentsWithLkpd: number;
    submittedLkpdGroups: number;
    avgQuizScore: number;
    gradedGroupsCount: number;
    reflectionCount: number;
    overallProgress: number;
    quizParticipants: number;
  };
  groups: {
    id: string;
    name: string;
    kelas: string;
    leaderName: string;
    memberCount: number;
    lkpdStatus: string;
    assessmentScore: number | null;
  }[];
  quizResults: QuizResult[];
  assessments: GroupAssessment[];
  announcements: Announcement[];
  activityLogs: ActivityLog[];
  sheetsConfig: SheetsConfig;
}

interface TeacherDashboardProps {
  user: AuthUser;
  data: TeacherOverviewData | null;
  loading: boolean;
  timerState: TimerState | null;
  computedTimer: ComputedTimer | null;
  darkMode: boolean;
  onNavigate: (tab: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  user,
  data,
  loading,
  timerState,
  computedTimer,
  darkMode,
  onNavigate,
}) => {
  const todayFormatted = useMemo(
    () =>
      new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date()),
    []
  );

  const quizTrendConfig = useMemo(() => {
    const items = (data?.quizResults || []).slice(0, 8).reverse();
    const labels = items.length ? items.map((r) => r.studentName.split(' ')[0]) : ['Belum ada'];
    const values = items.length ? items.map((r) => r.score) : [0];
    return {
      type: 'line' as const,
      data: {
        labels,
        datasets: [
          {
            label: 'Nilai Kuis Siswa',
            data: values,
            borderColor: '#155EEF',
            backgroundColor: 'rgba(21, 94, 239, 0.14)',
            fill: true,
            tension: 0.35,
            pointRadius: 4,
            pointBackgroundColor: '#155EEF',
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          y: {
            min: 0,
            max: 100,
            ticks: { color: darkMode ? '#94A3B8' : '#64748B' },
            grid: { color: darkMode ? 'rgba(148,163,184,0.12)' : 'rgba(15,23,42,0.06)' },
          },
          x: {
            ticks: { color: darkMode ? '#94A3B8' : '#64748B' },
            grid: { display: false },
          },
        },
      },
    };
  }, [data, darkMode]);

  const groupChartConfig = useMemo(() => {
    const groups = data?.groups || [];
    const labels = groups.length ? groups.map((g) => g.name.replace(/^Kelompok\s+\d+\s*[—-]\s*/i, '')) : ['Belum ada'];
    const values = groups.length ? groups.map((g) => g.assessmentScore ?? 0) : [0];
    return {
      type: 'doughnut' as const,
      data: {
        labels,
        datasets: [
          {
            data: values.some((v) => v > 0) ? values : [1],
            backgroundColor: ['#155EEF', '#0E6B4E', '#D97706', '#6366F1', '#0891B2'],
            borderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: {
            position: 'right' as const,
            labels: {
              color: darkMode ? '#CBD5E1' : '#334155',
              usePointStyle: true,
              boxWidth: 8,
            },
          },
        },
      },
    };
  }, [data, darkMode]);

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-36 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  const { stats } = data;
  const sessionLabel =
    timerState?.status === 'running'
      ? 'Sesi Berlangsung'
      : timerState?.status === 'paused'
        ? 'Sesi Dijeda'
        : timerState?.status === 'completed'
          ? 'Sesi Selesai'
          : 'Siap Dimulai';

  return (
    <div className="space-y-6">
      {/* Main Grid matching Reference Layout (Left 8 cols + Right 4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-8 space-y-6">
          {/* Signature Navy-to-Royal Hero Banner */}
          <section className="rounded-2xl bg-gradient-to-r from-[#0B2545] via-[#0F2854] to-[#155EEF] text-white p-6 lg:p-7 relative overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7">
                <p className="text-xs text-blue-200 font-medium">
                  {todayFormatted} · {sessionLabel}
                </p>
                <h2 className="mt-2 text-2xl lg:text-3xl font-extrabold tracking-tight leading-tight">
                  Selamat datang, Bapak/Ibu Guru
                </h2>
                <p className="mt-1.5 text-sm text-blue-100 leading-relaxed">
                  {user.name} · Kelola sesi 50 menit Bab 9 Mawaris, pantau aktivitas kelompok, LKPD, dan nilai kuis
                  secara langsung.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('timer')}
                    className="px-4 py-2.5 rounded-xl bg-white text-[#0F2854] font-semibold text-sm hover:bg-blue-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Clock className="w-4 h-4 text-[#155EEF]" />
                    Kelola Timer 50 Menit
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('presentasi')}
                    className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                  >
                    <Presentation className="w-4 h-4" />
                    Buka Presentasi
                  </button>
                </div>
              </div>

              {/* Floating Live Timer & Progress Summary Widget */}
              <div className="md:col-span-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-3">
                <div className="rounded-xl bg-white/12 backdrop-blur-xs border border-white/15 p-4">
                  <div className="flex items-center justify-between text-xs text-blue-200">
                    <span>Sisa Waktu Sesi</span>
                    <span className="font-semibold text-amber-300">{computedTimer?.currentStage.name || 'Pendahuluan'}</span>
                  </div>
                  <p className="mt-1 font-mono-tabular text-3xl font-extrabold text-white">
                    {computedTimer?.formattedRemaining || '50:00'}
                  </p>
                  <div className="mt-2.5 h-1.5 w-full bg-white/20 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all"
                      style={{ width: `${computedTimer?.progressPercent || 0}%` }}
                    />
                  </div>
                </div>
                <div className="rounded-xl bg-white text-slate-900 p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Progres Pembelajaran</p>
                    <p className="text-xl font-extrabold tabular-nums text-[#0F2854]">{stats.overallProgress}%</p>
                  </div>
                  <div className="text-right text-xs text-[#0E6B4E] font-semibold">
                    {stats.submittedLkpdGroups}/{stats.totalGroups} LKPD
                    <div className="text-slate-500 font-normal">Rata-rata kuis {stats.avgQuizScore}</div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 4 Color-Coded Quick Action Cards (matching reference image) */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-[#EEF4FF] dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 p-4 flex flex-col justify-between">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 text-[#155EEF] flex items-center justify-center shrink-0 shadow-xs">
                  <Presentation className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Presentasi PPT</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">Unggah & tampilkan slide</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('presentasi')}
                className="mt-4 w-full py-2 px-3 rounded-lg bg-[#155EEF] hover:bg-[#0F3D91] text-white text-xs font-semibold flex items-center justify-between transition-colors"
              >
                <span>Buka Slide</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#ECFDF5] dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 p-4 flex flex-col justify-between">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 text-[#0E6B4E] flex items-center justify-center shrink-0 shadow-xs">
                  <FolderKanban className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">LKPD Kelompok</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">Pantau & beri umpan balik</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('lkpd')}
                className="mt-4 w-full py-2 px-3 rounded-lg bg-[#0E6B4E] hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between transition-colors"
              >
                <span>Periksa LKPD</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F3F0FF] dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 p-4 flex flex-col justify-between">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 text-indigo-600 flex items-center justify-center shrink-0 shadow-xs">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Penilaian Rubrik</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">Nilai 7 aspek skala 1–4</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('penilaian')}
                className="mt-4 w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-between transition-colors"
              >
                <span>Nilai Kelompok</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#FEF9EC] dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/60 p-4 flex flex-col justify-between">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 text-amber-600 flex items-center justify-center shrink-0 shadow-xs">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">Laporan & Sheets</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">Rekap & ekspor nilai</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('laporan')}
                className="mt-4 w-full py-2 px-3 rounded-lg bg-[#D97706] hover:bg-amber-700 text-white text-xs font-semibold flex items-center justify-between transition-colors"
              >
                <span>Buka Laporan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </section>

          {/* Performance Overview — 6 Real KPI Cards */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">Ringkasan Kinerja Pembelajaran</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Data aktual terhitung langsung dari aktivitas siswa dan kelompok
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('laporan')}
                className="text-xs font-semibold text-[#155EEF] hover:underline"
              >
                Lihat Rekap Lengkap
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {[
                { label: 'Total Siswa', value: String(stats.totalStudents), sub: 'Terdaftar aktif', icon: Users, color: 'text-[#155EEF] bg-blue-50 dark:bg-blue-950/60' },
                { label: 'Total Kelompok', value: String(stats.totalGroups), sub: 'Kelompok belajar', icon: BookOpen, color: 'text-[#0E6B4E] bg-emerald-50 dark:bg-emerald-950/60' },
                { label: 'Siswa Isi LKPD', value: `${stats.studentsWithLkpd}/${stats.totalStudents}`, sub: `${stats.submittedLkpdGroups} kelompok terkirim`, icon: ClipboardCheck, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60' },
                { label: 'Rata-rata Kuis', value: `${stats.avgQuizScore}`, sub: `${stats.quizParticipants} peserta kuis`, icon: BarChart3, color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60' },
                { label: 'Kelompok Dinilai', value: `${stats.gradedGroupsCount}/${stats.totalGroups}`, sub: 'Rubrik 1–4 terisi', icon: CheckCircle2, color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/60' },
                { label: 'Progres Kelas', value: `${stats.overallProgress}%`, sub: `${stats.reflectionCount} refleksi terkirim`, icon: Award, color: 'text-rose-600 bg-rose-50 dark:bg-rose-950/60' },
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div
                    key={kpi.label}
                    className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/50 flex items-start gap-3"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${kpi.color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xl font-extrabold tabular-nums text-slate-900 dark:text-white">{kpi.value}</p>
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{kpi.label}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{kpi.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Charts Row (Chart.js) */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Tren Nilai Kuis Siswa</h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">KKM 75</span>
              </div>
              <ChartCanvas config={quizTrendConfig} height={220} ariaLabel="Grafik tren nilai kuis siswa" />
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Nilai Penilaian Kelompok</h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">Skala 0–100</span>
              </div>
              <ChartCanvas config={groupChartConfig} height={220} ariaLabel="Grafik nilai setiap kelompok belajar" />
            </div>
          </section>

          {/* Group Task Status Table */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Status Kelompok Belajar</h3>
              <button
                type="button"
                onClick={() => onNavigate('kelompok')}
                className="text-xs font-semibold text-[#155EEF] hover:underline"
              >
                Kelola Semua Kelompok
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 pr-4 font-semibold">Kelompok</th>
                    <th className="py-2.5 pr-4 font-semibold">Ketua</th>
                    <th className="py-2.5 pr-4 font-semibold text-right">Anggota</th>
                    <th className="py-2.5 pr-4 font-semibold">LKPD</th>
                    <th className="py-2.5 font-semibold text-right">Nilai Rubrik</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.groups.map((g) => (
                    <tr key={g.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                        {g.name}
                        <span className="block text-xs font-normal text-slate-500">{g.kelas}</span>
                      </td>
                      <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{g.leaderName}</td>
                      <td className="py-3 pr-4 text-right tabular-nums text-slate-700 dark:text-slate-300">{g.memberCount}</td>
                      <td className="py-3 pr-4 text-xs font-medium">
                        <span
                          className={
                            g.lkpdStatus === 'submitted' || g.lkpdStatus === 'reviewed'
                              ? 'text-[#0E6B4E] dark:text-emerald-400'
                              : g.lkpdStatus === 'draft'
                                ? 'text-amber-600'
                                : 'text-slate-400'
                          }
                        >
                          {g.lkpdStatus === 'reviewed'
                            ? 'Sudah Diulas'
                            : g.lkpdStatus === 'submitted'
                              ? 'Terkirim'
                              : g.lkpdStatus === 'draft'
                                ? 'Draf'
                                : 'Belum Mengisi'}
                        </span>
                      </td>
                      <td className="py-3 text-right font-bold tabular-nums text-[#0F2854] dark:text-blue-300">
                        {g.assessmentScore !== null ? g.assessmentScore : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* Right Rail (Profile, 50-Min Stages, Announcements, Recent Activity) */}
        <aside className="xl:col-span-4 space-y-6">
          {/* Teacher Profile & Google Sheets Status Card */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0F2854] to-[#155EEF] text-white flex items-center justify-center font-extrabold text-xl shrink-0">
                {user.name.charAt(0)}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-slate-900 dark:text-white truncate">{user.name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.title || 'Pengampu PAI-BP'}</p>
                <p className="text-xs text-[#0E6B4E] dark:text-emerald-400 mt-0.5">SMA Pesantren Terpadu Hayatan Thayyibah</p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-600 dark:text-slate-400">Progres Penyelesaian Kelas</span>
                <span className="font-bold tabular-nums text-slate-900 dark:text-white">{stats.overallProgress}%</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-[#155EEF] rounded-full transition-all"
                  style={{ width: `${stats.overallProgress}%` }}
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">
                  Google Sheets:{' '}
                  <strong
                    className={
                      data.sheetsConfig.lastTestStatus === 'connected'
                        ? 'text-[#0E6B4E]'
                        : data.sheetsConfig.lastTestStatus === 'error'
                          ? 'text-rose-600'
                          : 'text-amber-600'
                    }
                  >
                    {data.sheetsConfig.lastTestStatus === 'connected'
                      ? 'Terhubung'
                      : data.sheetsConfig.lastTestStatus === 'error'
                        ? 'Perlu Periksa'
                        : 'Server Lokal'}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('pengaturan')}
                  className="text-[#155EEF] font-semibold hover:underline"
                >
                  Atur
                </button>
              </div>
            </div>
          </div>

          {/* 50-Minute Learning Stages Schedule */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Tahapan Pembelajaran (50 Menit)</h3>
              <button
                type="button"
                onClick={() => onNavigate('timer')}
                className="text-xs font-semibold text-[#155EEF] hover:underline"
              >
                Timer
              </button>
            </div>
            <div className="space-y-2.5">
              {LEARNING_STAGES.map((stage, idx) => {
                const isActive = computedTimer?.stageIndex === idx && timerState?.status === 'running';
                return (
                  <div
                    key={stage.id}
                    className={`p-3 rounded-xl border transition-colors ${
                      isActive
                        ? 'bg-blue-50 dark:bg-blue-950/50 border-[#155EEF]'
                        : 'bg-[#FAFBFD] dark:bg-slate-950/40 border-slate-100 dark:border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900 dark:text-white">
                        0{idx + 1}. {stage.name}
                      </span>
                      <span className="font-mono-tabular font-semibold text-[#155EEF] dark:text-blue-400">
                        {stage.durationMin} menit
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{stage.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Announcements */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                <Megaphone className="w-4 h-4 text-[#D97706]" />
                Pengumuman Kelas
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('pengumuman')}
                className="text-xs font-semibold text-[#155EEF] hover:underline"
              >
                Kelola
              </button>
            </div>
            <div className="space-y-3">
              {data.announcements.slice(0, 3).map((ann) => (
                <div key={ann.id} className="pb-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{ann.date}</span>
                    <span className={ann.priority === 'tinggi' ? 'text-rose-600 font-semibold' : 'text-slate-500'}>
                      {ann.priority === 'tinggi' ? 'Prioritas Tinggi' : 'Informasi'}
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm text-slate-900 dark:text-white mt-0.5">{ann.title}</h4>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 line-clamp-2">{ann.content}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Student Activity */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-3">
              <Bell className="w-4 h-4 text-[#155EEF]" />
              Aktivitas Terbaru
            </h3>
            <div className="space-y-3">
              {data.activityLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="text-xs pb-2.5 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white">{log.actor}</span>
                    <span className="text-slate-400 tabular-nums">
                      {new Date(log.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300 mt-0.5">{log.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

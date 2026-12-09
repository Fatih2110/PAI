import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Megaphone,
  MessageSquareHeart,
  Presentation,
  Users,
} from 'lucide-react';
import {
  Announcement,
  AuthUser,
  GroupAssessment,
  QuizResult,
  ReflectionSubmission,
  StudyGroup,
  TimerState,
} from '../types/portal';
import { ComputedTimer, LEARNING_STAGES } from '../utils/timer';

export interface StudentOverviewData {
  myGroup: StudyGroup | null;
  myLkpdStatus: string;
  myQuiz: QuizResult | null;
  myAssessment: GroupAssessment | null;
  myReflection: ReflectionSubmission | null;
  studentProgress: number;
  announcements: Announcement[];
  presentationCount: number;
}

interface StudentDashboardProps {
  user: AuthUser;
  data: StudentOverviewData | null;
  loading: boolean;
  timerState: TimerState | null;
  computedTimer: ComputedTimer | null;
  onNavigate: (tab: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  user,
  data,
  loading,
  timerState,
  computedTimer,
  onNavigate,
}) => {
  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-44 rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-32 rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <div className="xl:col-span-8 space-y-6">
        {/* Hero Banner */}
        <section className="rounded-2xl bg-gradient-to-r from-[#0B2545] via-[#0F2854] to-[#155EEF] text-white p-6 lg:p-7">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7">
              <p className="text-xs text-amber-300 font-semibold">
                {user.kelas} · {user.groupName} · {user.isLeader ? 'Ketua Kelompok' : 'Anggota Kelompok'}
              </p>
              <h2 className="mt-2 text-2xl lg:text-3xl font-extrabold leading-tight">
                Selamat datang, {user.name}
              </h2>
              <p className="mt-1.5 text-sm text-blue-100 leading-relaxed">
                Siap memahami Bab 9 Mawaris dan Keadilan Keluarga? Pelajari materi, uji perhitungan di Kalkulator Waris,
                dan selesaikan misi kelompok bersama.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('materi')}
                  className="px-4 py-2.5 rounded-xl bg-white text-[#0F2854] font-semibold text-sm hover:bg-blue-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4 text-[#155EEF]" />
                  Mulai Belajar
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('lkpd')}
                  className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm transition-colors inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <FileText className="w-4 h-4" />
                  Buka LKPD Kelompok
                </button>
              </div>
            </div>

            <div className="md:col-span-5 space-y-3">
              <div className="rounded-xl bg-white/12 backdrop-blur-xs border border-white/15 p-4">
                <div className="flex items-center justify-between text-xs text-blue-200">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-300" /> Sisa Waktu Sesi
                  </span>
                  <span className="font-semibold text-amber-300">
                    {timerState?.status === 'running'
                      ? computedTimer?.currentStage.name
                      : timerState?.status === 'paused'
                        ? 'Dijeda Guru'
                        : timerState?.status === 'completed'
                          ? 'Selesai'
                          : 'Menunggu Guru'}
                  </span>
                </div>
                <p className="mt-1 font-mono-tabular text-3xl font-extrabold">
                  {computedTimer?.formattedRemaining || '50:00'}
                </p>
                <div className="mt-2 h-1.5 bg-white/20 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-400 rounded-full transition-all"
                    style={{ width: `${computedTimer?.progressPercent || 0}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl bg-white text-slate-900 p-3.5 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Nilai Kuis Anda</p>
                  <p className="text-xl font-extrabold tabular-nums text-[#0F2854]">
                    {data.myQuiz ? `${data.myQuiz.score}%` : 'Belum'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Nilai Kelompok</p>
                  <p className="text-xl font-extrabold tabular-nums text-[#0E6B4E]">
                    {data.myAssessment ? `${data.myAssessment.finalScore} (${data.myAssessment.predicate})` : '—'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4 Primary Color-Coded Action Cards (matching reference image) */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#EEF4FF] dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/60 p-4 flex flex-col justify-between">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 text-[#155EEF] flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Materi Bab 9</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">10 modul + dalil Arab</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('materi')}
              className="mt-4 w-full py-2 px-3 rounded-lg bg-[#155EEF] hover:bg-[#0F3D91] text-white text-xs font-semibold flex items-center justify-between"
            >
              <span>Pelajari</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-2xl bg-[#ECFDF5] dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/60 p-4 flex flex-col justify-between">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 text-[#0E6B4E] flex items-center justify-center shrink-0">
                <Calculator className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Kalkulator Waris</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">Simulasi Faraid umum</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('kalkulator')}
              className="mt-4 w-full py-2 px-3 rounded-lg bg-[#0E6B4E] hover:bg-emerald-800 text-white text-xs font-semibold flex items-center justify-between"
            >
              <span>Hitung</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-2xl bg-[#F3F0FF] dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/60 p-4 flex flex-col justify-between">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 text-indigo-600 flex items-center justify-center shrink-0">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Kuis Interaktif</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">15 soal HOTS (A–E)</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('kuis')}
              className="mt-4 w-full py-2 px-3 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-between"
            >
              <span>{data.myQuiz ? 'Lihat Hasil' : 'Mulai Kuis'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-2xl bg-[#FEF9EC] dark:bg-amber-950/40 border border-amber-100 dark:border-amber-900/60 p-4 flex flex-col justify-between">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 text-amber-600 flex items-center justify-center shrink-0">
                <Presentation className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white">Presentasi PPT</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{data.presentationCount} slide guru</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('presentasi')}
              className="mt-4 w-full py-2 px-3 rounded-lg bg-[#D97706] hover:bg-amber-700 text-white text-xs font-semibold flex items-center justify-between"
            >
              <span>Lihat Slide</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

        {/* Status Aktivitas & Navigasi Cepat Lengkap */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4">Status Tugas & Navigasi Cepat</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                tab: 'lkpd',
                title: 'LKPD Kelompok',
                status:
                  data.myLkpdStatus === 'reviewed'
                    ? 'Sudah Diulas Guru'
                    : data.myLkpdStatus === 'submitted'
                      ? 'Sudah Dikirim'
                      : data.myLkpdStatus === 'draft'
                        ? 'Draf Tersimpan'
                        : 'Belum Diisi',
                done: data.myLkpdStatus === 'submitted' || data.myLkpdStatus === 'reviewed',
                icon: FileText,
              },
              {
                tab: 'kuis',
                title: 'Kuis Interaktif (15 Soal)',
                status: data.myQuiz
                  ? `Skor ${data.myQuiz.score} (${data.myQuiz.passed ? 'Tuntas' : 'Perlu Penguatan'})`
                  : 'Belum Dikerjakan',
                done: Boolean(data.myQuiz),
                icon: ClipboardCheck,
              },
              {
                tab: 'refleksi',
                title: 'Refleksi Pembelajaran',
                status: data.myReflection ? 'Sudah Dikirim' : 'Belum Diisi',
                done: Boolean(data.myReflection),
                icon: MessageSquareHeart,
              },
              {
                tab: 'penilaian',
                title: 'Hasil Penilaian Kelompok',
                status: data.myAssessment
                  ? `Nilai ${data.myAssessment.finalScore} (Predikat ${data.myAssessment.predicate})`
                  : 'Menunggu Penilaian Guru',
                done: Boolean(data.myAssessment),
                icon: Award,
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => onNavigate(item.tab)}
                  className="text-left p-4 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-[#155EEF] dark:hover:border-blue-500 transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        item.done
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-[#0E6B4E]'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{item.title}</p>
                      <p
                        className={`text-xs mt-0.5 truncate ${
                          item.done ? 'text-[#0E6B4E] dark:text-emerald-400 font-medium' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.status}
                      </p>
                    </div>
                  </div>
                  {item.done ? (
                    <CheckCircle2 className="w-5 h-5 text-[#0E6B4E] shrink-0" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* 50-Min Stages Tracker */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h3 className="font-bold text-base text-slate-900 dark:text-white mb-4">Alur Belajar 50 Menit</h3>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
            {LEARNING_STAGES.map((stage, idx) => {
              const active = computedTimer?.stageIndex === idx && timerState?.status === 'running';
              return (
                <div
                  key={stage.id}
                  className={`p-3 rounded-xl border ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-950/60 border-[#155EEF]'
                      : 'bg-[#FAFBFD] dark:bg-slate-950/40 border-slate-100 dark:border-slate-800'
                  }`}
                >
                  <p className="text-[11px] font-mono-tabular text-[#155EEF] dark:text-blue-400 font-semibold">
                    {stage.durationMin} menit
                  </p>
                  <p className="font-bold text-xs text-slate-900 dark:text-white mt-0.5">
                    {idx + 1}. {stage.name}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Right Rail: Student Profile, My Group Members, Announcements */}
      <aside className="xl:col-span-4 space-y-6">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center gap-3.5">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#155EEF] to-[#0E6B4E] text-white flex items-center justify-center font-extrabold text-xl shrink-0">
              {user.name.charAt(0)}
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-slate-900 dark:text-white truncate">{user.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user.kelas} · {user.isLeader ? 'Ketua Kelompok' : 'Anggota Kelompok'}
              </p>
              <p className="text-xs font-semibold text-[#155EEF] dark:text-blue-400 truncate mt-0.5">{user.groupName}</p>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-600 dark:text-slate-400">Progres Pembelajaran Saya</span>
              <span className="font-bold tabular-nums text-slate-900 dark:text-white">{data.studentProgress}%</span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-[#0E6B4E] rounded-full transition-all"
                style={{ width: `${data.studentProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* My Group Members */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-[#155EEF]" />
              Anggota Kelompok Saya
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('kelompok')}
              className="text-xs font-semibold text-[#155EEF] hover:underline"
            >
              {user.isLeader ? 'Kelola' : 'Detail'}
            </button>
          </div>
          {data.myGroup ? (
            <ul className="space-y-2.5">
              {data.myGroup.members.map((m) => (
                <li
                  key={m.id}
                  className="flex items-center justify-between text-xs py-2 px-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{m.name}</p>
                    <p className="text-slate-500">{m.kelas}</p>
                  </div>
                  <span
                    className={`font-semibold ${
                      m.role === 'ketua' ? 'text-[#D97706]' : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {m.role === 'ketua' ? 'Ketua' : 'Anggota'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-slate-500">Belum tergabung dalam kelompok.</p>
          )}
        </div>

        {/* Teacher Announcements */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-3">
            <Megaphone className="w-4 h-4 text-[#D97706]" />
            Pengumuman Guru
          </h3>
          <div className="space-y-3">
            {data.announcements.map((ann) => (
              <div key={ann.id} className="pb-3 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span>{ann.date}</span>
                  <span>{ann.author}</span>
                </div>
                <h4 className="font-semibold text-sm text-slate-900 dark:text-white mt-0.5">{ann.title}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">{ann.content}</p>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};

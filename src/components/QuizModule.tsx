import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  HelpCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { QUIZ_QUESTIONS } from '../data/quizQuestions';
import { AuthUser, QuizResult } from '../types/portal';
import { KKM_SCORE } from '../utils/assessment';
import { formatClock } from '../utils/timer';
import { ChartCanvas } from './ui/ChartCanvas';
import { ConfirmModal } from './ui/ToastAndModal';

interface QuizModuleProps {
  user: AuthUser;
  darkMode: boolean;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const QuizModule: React.FC<QuizModuleProps> = ({ user, darkMode, onNotify }) => {
  const [results, setResults] = useState<QuizResult[]>([]);
  const [loading, setLoading] = useState(true);

  // Student quiz runner state
  const [inProgress, setInProgress] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [elapsedSec, setElapsedSec] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [selectedDetailId, setSelectedDetailId] = useState<string>('');

  const loadResults = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ results: QuizResult[] }>('/api/quiz/results');
      setResults(res.results);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat hasil kuis.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResults();
  }, []);

  useEffect(() => {
    if (!inProgress) return;
    const interval = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [inProgress]);

  const handleSubmitQuiz = async () => {
    setConfirmOpen(false);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ result: QuizResult }>('/api/quiz/submit', {
        method: 'POST',
        body: { answers, durationSec: Math.max(1, elapsedSec) },
      });
      setInProgress(false);
      onNotify(
        'success',
        `Kuis selesai! Skor Anda: ${res.result.score} (${res.result.passed ? 'Tuntas KKM' : 'Perlu Penguatan'}).`
      );
      loadResults();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengirim jawaban kuis.');
    } finally {
      setSubmitting(false);
    }
  };

  const exportQuizCsv = () => {
    const header = ['Nama Siswa', 'Kelas', 'Kelompok', 'Skor', 'Benar', 'Salah', 'Status', 'Durasi (detik)', 'Waktu'];
    const rows = results.map((r) => [
      r.studentName,
      r.kelas,
      r.groupName,
      String(r.score),
      String(r.correctCount),
      String(r.wrongCount),
      r.passed ? 'Tuntas' : 'Belum Tuntas',
      String(r.durationSec),
      new Date(r.submittedAt).toLocaleString('id-ID'),
    ]);
    const csv = [header, ...rows]
      .map((line) => line.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `hasil-kuis-mawaris-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const teacherChartConfig = useMemo(() => {
    const labels = results.length ? results.map((r) => r.studentName.split(' ')[0]) : ['Belum ada'];
    const data = results.length ? results.map((r) => r.score) : [0];
    return {
      type: 'bar' as const,
      data: {
        labels,
        datasets: [
          {
            label: 'Skor Kuis',
            data,
            backgroundColor: data.map((s) => (s >= KKM_SCORE ? '#0E6B4E' : '#D97706')),
            borderRadius: 6,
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
          x: { ticks: { color: darkMode ? '#94A3B8' : '#64748B' }, grid: { display: false } },
        },
      },
    };
  }, [results, darkMode]);

  if (loading) {
    return <div className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />;
  }

  // TEACHER VIEW
  if (user.role === 'guru') {
    const avg = results.length ? Math.round(results.reduce((s, r) => s + r.score, 0) / results.length) : 0;
    const passCount = results.filter((r) => r.passed).length;
    const selectedDetail = results.find((r) => r.id === selectedDetailId) || null;

    // Question accuracy statistics
    const questionStats = QUIZ_QUESTIONS.map((q) => {
      const correct = results.filter((r) => r.answers?.[q.id] === q.correctKey).length;
      const pct = results.length ? Math.round((correct / results.length) * 100) : 0;
      return { id: q.id, category: q.category, difficulty: q.difficulty, correct, pct };
    });

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Hasil & Analisis Kuis Interaktif (15 Soal HOTS)</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Rekap nilai seluruh siswa, tingkat ketuntasan (KKM {KKM_SCORE}), dan statistik ketepatan setiap soal.
            </p>
          </div>
          <button
            type="button"
            onClick={exportQuizCsv}
            className="px-4 py-2 rounded-xl bg-[#0E6B4E] hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Download className="w-4 h-4" />
            Unduh Hasil Kuis (CSV)
          </button>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500">Peserta Kuis</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">{results.length}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500">Rata-rata Kelas</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#155EEF]">{avg}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500">Tuntas (≥ {KKM_SCORE})</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#0E6B4E]">
              {passCount} / {results.length}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <p className="text-xs text-slate-500">Persentase Ketuntasan</p>
            <p className="mt-1 text-2xl font-extrabold tabular-nums text-amber-600">
              {results.length ? Math.round((passCount / results.length) * 100) : 0}%
            </p>
          </div>
        </div>

        {/* Chart & Results Table */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-3">Distribusi Skor Siswa</h3>
            <ChartCanvas config={teacherChartConfig} height={240} ariaLabel="Grafik batang nilai kuis siswa" />
          </div>

          <div className="xl:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
            <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-3">Tabel Nilai Kuis Siswa</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Siswa</th>
                    <th className="py-2 pr-3 font-semibold">Kelompok</th>
                    <th className="py-2 pr-3 font-semibold text-right">Skor</th>
                    <th className="py-2 pr-3 font-semibold text-right">Benar</th>
                    <th className="py-2 pr-3 font-semibold">Status</th>
                    <th className="py-2 text-right font-semibold">Durasi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {results.map((r) => (
                    <tr
                      key={r.id}
                      onClick={() => setSelectedDetailId(r.id === selectedDetailId ? '' : r.id)}
                      className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    >
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">
                        {r.studentName}
                        <span className="block text-[11px] font-normal text-slate-500">{r.kelas}</span>
                      </td>
                      <td className="py-2.5 pr-3 text-xs text-slate-600 dark:text-slate-300">{r.groupName}</td>
                      <td className="py-2.5 pr-3 text-right font-mono-tabular font-bold text-[#0F2854] dark:text-blue-300">
                        {r.score}
                      </td>
                      <td className="py-2.5 pr-3 text-right font-mono-tabular text-xs">
                        {r.correctCount}/{r.totalQuestions}
                      </td>
                      <td className="py-2.5 pr-3 text-xs font-semibold">
                        <span className={r.passed ? 'text-[#0E6B4E]' : 'text-rose-600'}>
                          {r.passed ? 'Tuntas' : 'Belum Tuntas'}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono-tabular text-xs text-slate-500">
                        {formatClock(r.durationSec)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {selectedDetail && (
              <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                <p className="font-bold text-slate-900 dark:text-white">
                  Detail Jawaban: {selectedDetail.studentName} (Skor {selectedDetail.score})
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUIZ_QUESTIONS.map((q) => {
                    const ans = selectedDetail.answers?.[q.id] || '—';
                    const ok = ans === q.correctKey;
                    return (
                      <span
                        key={q.id}
                        className={`px-2 py-1 rounded-md font-mono-tabular font-semibold ${
                          ok ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                        }`}
                      >
                        #{q.id}: {ans} {!ok && `(Kunci ${q.correctKey})`}
                      </span>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Question Accuracy Statistics */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white mb-4">Statistik Ketepatan per Soal</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {questionStats.map((qs) => (
              <div
                key={qs.id}
                className="p-3 rounded-xl bg-[#FAFBFD] dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono-tabular font-bold text-[#0F2854] dark:text-blue-300">Soal #{qs.id}</span>
                  <span className="font-mono-tabular font-bold text-[#0E6B4E]">{qs.pct}%</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 truncate">{qs.category}</p>
                <div className="mt-2 h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-[#155EEF] rounded-full" style={{ width: `${qs.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // STUDENT VIEW: Existing Result OR Active Quiz Runner
  const myResult = results[0] || null;
  const answeredCount = Object.keys(answers).length;
  const unansweredNumbers = QUIZ_QUESTIONS.filter((q) => !answers[q.id]).map((q) => q.id);

  if (!inProgress && myResult) {
    return (
      <div className="space-y-6">
        <section className="rounded-2xl bg-gradient-to-r from-[#0B2545] to-[#155EEF] text-white p-6 lg:p-8 flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="text-xs text-amber-300 font-semibold">Hasil Kuis Interaktif Bab 9 Mawaris</p>
            <h2 className="mt-1 text-3xl font-extrabold tabular-nums">
              Skor Anda: {myResult.score} / 100
            </h2>
            <p className="mt-1 text-sm text-blue-100">
              Benar: {myResult.correctCount} · Salah: {myResult.wrongCount} · Durasi: {formatClock(myResult.durationSec)} ·{' '}
              Status:{' '}
              <strong className={myResult.passed ? 'text-emerald-300' : 'text-amber-300'}>
                {myResult.passed ? `Tuntas (≥ KKM ${KKM_SCORE})` : `Belum Tuntas (KKM ${KKM_SCORE})`}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setAnswers({});
              setCurrentIdx(0);
              setElapsedSec(0);
              setInProgress(true);
            }}
            className="px-4 py-2.5 rounded-xl bg-white text-[#0F2854] font-semibold text-sm inline-flex items-center gap-2 hover:bg-blue-50"
          >
            <RotateCcw className="w-4 h-4" />
            Kerjakan Ulang Kuis
          </button>
        </section>

        {/* Detailed Explanations */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">Pembahasan Seluruh 15 Soal</h3>
          <div className="space-y-4">
            {QUIZ_QUESTIONS.map((q) => {
              const userAns = myResult.answers?.[q.id];
              const isCorrect = userAns === q.correctKey;
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-950/40 space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                      <span className="font-mono-tabular text-[#155EEF] mr-1.5">{q.id}.</span>
                      {q.question}
                    </p>
                    {isCorrect ? (
                      <CheckCircle2 className="w-5 h-5 text-[#0E6B4E] shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    Jawaban Anda: <strong>{userAns || 'Tidak dijawab'}</strong> · Kunci Jawaban:{' '}
                    <strong className="text-[#0E6B4E]">{q.correctKey}</strong>
                  </p>
                  <p className="text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-100 dark:border-slate-800 leading-relaxed">
                    <strong>Pembahasan:</strong> {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  if (!inProgress) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-8 max-w-2xl mx-auto text-center space-y-5">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-[#155EEF] flex items-center justify-center mx-auto">
          <HelpCircle className="w-7 h-7" />
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">Kuis Interaktif Mawaris & KKA</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            15 soal pilihan ganda (A–E) berbasis studi kasus dan HOTS yang mencakup dalil Al-Qur&apos;an, rukun & syarat,
            Ashabul Furudh, Hijab, perhitungan waris, keadilan keluarga, etika AI, dan logika IF-THEN.
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3 text-xs pt-2">
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <p className="font-bold text-slate-900 dark:text-white">15 Soal</p>
            <p className="text-slate-500">Pilihan Ganda A–E</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <p className="font-bold text-slate-900 dark:text-white">KKM {KKM_SCORE}</p>
            <p className="text-slate-500">Pembahasan Otomatis</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800">
            <p className="font-bold text-slate-900 dark:text-white">Tersimpan</p>
            <p className="text-slate-500">Masuk Rekap Guru</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setAnswers({});
            setCurrentIdx(0);
            setElapsedSec(0);
            setInProgress(true);
          }}
          className="px-6 py-3 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white font-semibold text-sm"
        >
          Mulai Mengerjakan Kuis Sekarang
        </button>
      </div>
    );
  }

  // ACTIVE QUIZ VIEW (1 Question per Screen)
  const q = QUIZ_QUESTIONS[currentIdx];
  const progressPct = Math.round((answeredCount / QUIZ_QUESTIONS.length) * 100);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold text-[#155EEF] dark:text-blue-400">
              Soal {currentIdx + 1} dari {QUIZ_QUESTIONS.length} · {q.category} · Tingkat {q.difficulty}
            </p>
            <div className="mt-2 w-56 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div className="h-full bg-[#155EEF] transition-all" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
          <div className="flex items-center gap-2 font-mono-tabular text-sm font-bold text-slate-700 dark:text-slate-200">
            <Clock className="w-4 h-4 text-amber-600" />
            {formatClock(elapsedSec)}
          </div>
        </div>

        {q.arabic && (
          <p
            dir="rtl"
            lang="ar"
            className="font-arabic text-2xl text-right p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-slate-900 dark:text-white"
          >
            ﴿{q.arabic}﴾
          </p>
        )}

        <p className="text-base font-semibold text-slate-900 dark:text-white whitespace-pre-line leading-relaxed">
          {q.question}
        </p>

        <div className="space-y-2.5">
          {q.options.map((opt) => {
            const selected = answers[q.id] === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.key }))}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 ${
                  selected
                    ? 'bg-blue-50 dark:bg-blue-950/60 border-[#155EEF] text-[#0F2854] dark:text-white'
                    : 'bg-[#FAFBFD] dark:bg-slate-950/50 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-slate-300'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-lg font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 ${
                    selected ? 'bg-[#155EEF] text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {opt.key}
                </span>
                <span className="text-sm leading-relaxed pt-0.5">{opt.text}</span>
              </button>
            );
          })}
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
            className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" /> Sebelumnya
          </button>

          {currentIdx < QUIZ_QUESTIONS.length - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIdx((i) => Math.min(QUIZ_QUESTIONS.length - 1, i + 1))}
              className="px-4 py-2 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              Berikutnya <ChevronRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => setConfirmOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#0E6B4E] hover:bg-emerald-800 text-white text-xs font-semibold"
            >
              Selesai & Kirim Kuis
            </button>
          )}
        </div>
      </div>

      {/* Right Question Navigator */}
      <aside className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-center justify-between text-xs">
          <h3 className="font-bold text-slate-900 dark:text-white">Navigasi Nomor Soal</h3>
          <span className="font-mono-tabular text-slate-500">
            {answeredCount}/{QUIZ_QUESTIONS.length} terjawab
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {QUIZ_QUESTIONS.map((item, idx) => {
            const done = Boolean(answers[item.id]);
            const active = idx === currentIdx;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setCurrentIdx(idx)}
                className={`h-10 rounded-xl font-mono-tabular text-xs font-bold border transition-colors ${
                  active
                    ? 'bg-[#0F2854] text-white border-[#0F2854]'
                    : done
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 text-[#0E6B4E] dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                      : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                }`}
              >
                {item.id}
              </button>
            );
          })}
        </div>
        {unansweredNumbers.length > 0 && (
          <p className="text-xs text-amber-700 dark:text-amber-300">
            Belum dijawab: Soal nomor {unansweredNumbers.join(', ')}
          </p>
        )}
        <button
          type="button"
          disabled={submitting}
          onClick={() => setConfirmOpen(true)}
          className="w-full py-2.5 px-4 rounded-xl bg-[#0E6B4E] hover:bg-emerald-800 text-white text-xs font-semibold"
        >
          Akhiri & Kirim Jawaban
        </button>
      </aside>

      <ConfirmModal
        open={confirmOpen}
        title="Akhiri Kuis Interaktif?"
        description={
          unansweredNumbers.length > 0
            ? `Masih ada ${unansweredNumbers.length} soal yang belum dijawab (${unansweredNumbers.join(', ')}). Yakin ingin mengirim jawaban sekarang?`
            : 'Seluruh 15 soal sudah terjawab. Kirim jawaban sekarang untuk melihat skor dan pembahasan?'
        }
        confirmLabel="Ya, Kirim Jawaban"
        onConfirm={handleSubmitQuiz}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
};

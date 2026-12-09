import React, { useState } from 'react';
import { CheckCircle2, Clock, Pause, Play, RotateCcw, Square } from 'lucide-react';
import { apiRequest } from '../api/client';
import { AuthUser, TimerState } from '../types/portal';
import { ComputedTimer, formatClock, LEARNING_STAGES } from '../utils/timer';

interface TimerModuleProps {
  user: AuthUser;
  timerState: TimerState | null;
  computedTimer: ComputedTimer | null;
  onTimerUpdated: (next: TimerState) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const TimerModule: React.FC<TimerModuleProps> = ({
  user,
  timerState,
  computedTimer,
  onTimerUpdated,
  onNotify,
}) => {
  const [sessionName, setSessionName] = useState(
    timerState?.sessionName || 'Bab 9: Mawaris & Keadilan Keluarga (Kelas XII)'
  );
  const [busy, setBusy] = useState(false);

  const sendAction = async (action: 'start' | 'pause' | 'resume' | 'end' | 'reset') => {
    setBusy(true);
    try {
      const updated = await apiRequest<TimerState>('/api/timer/control', {
        method: 'POST',
        body: { action, sessionName },
      });
      onTimerUpdated(updated);
      const labelMap = {
        start: 'Sesi pembelajaran 50 menit dimulai dan disinkronkan ke semua siswa.',
        pause: 'Timer sesi dijeda. Timer siswa ikut berhenti.',
        resume: 'Timer sesi dilanjutkan kembali.',
        end: 'Sesi pembelajaran telah diakhiri.',
        reset: 'Timer direset ke 50:00.',
      };
      onNotify('success', labelMap[action]);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memperbarui timer.');
    } finally {
      setBusy(false);
    }
  };

  const status = timerState?.status || 'idle';
  const progress = computedTimer?.progressPercent || 0;

  return (
    <div className="space-y-6">
      {computedTimer?.isCompleted && (
        <div
          role="status"
          className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3 text-emerald-900 dark:text-emerald-200"
        >
          <CheckCircle2 className="w-5 h-5 text-[#0E6B4E] shrink-0" />
          <div className="text-sm">
            <strong className="font-bold">Waktu pembelajaran 50 menit telah selesai.</strong> Pastikan seluruh kelompok
            mengumpulkan LKPD dan mengisi refleksi pembelajaran.
          </div>
        </div>
      )}

      {/* Main Synchronized Clock Card */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0B2545] via-[#0F2854] to-[#155EEF] text-white p-6 lg:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6">
          <div>
            <p className="text-xs text-amber-300 font-semibold">
              Timer Pembelajaran 50 Menit · Sinkronisasi Waktu Server
            </p>
            <h2 className="mt-1.5 text-2xl font-extrabold">{timerState?.sessionName || sessionName}</h2>
            <p className="mt-1 text-sm text-blue-100">
              Status:{' '}
              <strong className="text-white">
                {status === 'running'
                  ? 'Berjalan Aktif'
                  : status === 'paused'
                    ? 'Dijeda Sementara'
                    : status === 'completed'
                      ? 'Pembelajaran Selesai'
                      : 'Siap Dimulai'}
              </strong>{' '}
              · Tahap Aktif:{' '}
              <strong className="text-amber-300">{computedTimer?.currentStage.name || 'Pendahuluan'}</strong>
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs text-blue-200">Sisa Waktu Pembelajaran</p>
            <p className="font-mono-tabular text-5xl lg:text-6xl font-extrabold tracking-tight mt-1">
              {computedTimer?.formattedRemaining || '50:00'}
            </p>
            <p className="text-xs text-blue-200 mt-1 font-mono-tabular">
              Berjalan: {computedTimer?.formattedElapsed || '00:00'} / 50:00 · Sisa tahap ini:{' '}
              {formatClock(computedTimer?.stageRemainingSec || 420)}
            </p>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6">
          <div className="h-3 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full bg-amber-400 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Teacher Control Deck */}
        {user.role === 'guru' && (
          <div className="mt-6 pt-6 border-t border-white/15 space-y-4">
            <div className="max-w-lg">
              <label htmlFor="session-name-input" className="block text-xs text-blue-200 mb-1.5">
                Nama Sesi Pembelajaran
              </label>
              <input
                id="session-name-input"
                type="text"
                value={sessionName}
                onChange={(e) => setSessionName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-white/10 border border-white/20 text-white placeholder-blue-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
            </div>

            <div className="flex flex-wrap gap-3">
              {(status === 'idle' || status === 'completed') && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => sendAction('start')}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors disabled:opacity-60"
                >
                  <Play className="w-4 h-4" />
                  Mulai Sesi
                </button>
              )}
              {status === 'running' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => sendAction('pause')}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-sm inline-flex items-center gap-2 transition-colors disabled:opacity-60"
                >
                  <Pause className="w-4 h-4" />
                  Jeda
                </button>
              )}
              {status === 'paused' && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => sendAction('resume')}
                  className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors disabled:opacity-60"
                >
                  <Play className="w-4 h-4" />
                  Lanjutkan
                </button>
              )}
              {(status === 'running' || status === 'paused') && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => sendAction('end')}
                  className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors disabled:opacity-60"
                >
                  <Square className="w-4 h-4" />
                  Akhiri Sesi
                </button>
              )}
              <button
                type="button"
                disabled={busy}
                onClick={() => sendAction('reset')}
                className="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors disabled:opacity-60"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Timer
              </button>
            </div>
          </div>
        )}
      </section>

      {/* 5 Stages Breakdown */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">Struktur 5 Tahapan Pembelajaran (50 Menit)</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Indikator tahap otomatis berpindah mengikuti waktu sesi yang tersimpan di server
            </p>
          </div>
          <span className="font-mono-tabular text-xs font-semibold text-[#155EEF] dark:text-blue-400">Total 50 Menit</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {LEARNING_STAGES.map((stage, idx) => {
            const elapsed = computedTimer?.elapsedSec || 0;
            const isPast = elapsed >= stage.endSec && status !== 'idle';
            const isCurrent = computedTimer?.stageIndex === idx && (status === 'running' || status === 'paused');
            return (
              <div
                key={stage.id}
                className={`p-4 rounded-xl border transition-all ${
                  isCurrent
                    ? 'bg-blue-50 dark:bg-blue-950/60 border-[#155EEF] shadow-xs'
                    : isPast
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-900'
                      : 'bg-[#FAFBFD] dark:bg-slate-950/40 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono-tabular font-bold text-[#155EEF] dark:text-blue-400">
                    {stage.durationMin} mnt
                  </span>
                  <span className="text-[11px] font-semibold">
                    {isCurrent ? (
                      <span className="text-[#155EEF] dark:text-blue-300">Sedang Berjalan</span>
                    ) : isPast ? (
                      <span className="text-[#0E6B4E] dark:text-emerald-400">Selesai</span>
                    ) : (
                      <span className="text-slate-400">Menunggu</span>
                    )}
                  </span>
                </div>
                <h4 className="mt-2 font-bold text-sm text-slate-900 dark:text-white">
                  0{idx + 1}. {stage.name}
                </h4>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{stage.description}</p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

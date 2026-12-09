import { LearningStage, TimerState } from '../types/portal';

export const LESSON_DURATION_SEC = 50 * 60; // 50 menit

export const LEARNING_STAGES: LearningStage[] = [
  {
    id: 'pendahuluan',
    name: 'Pendahuluan',
    durationMin: 7,
    startSec: 0,
    endSec: 7 * 60,
    description: 'Orientasi masalah, apersepsi keadilan keluarga, dan pembentukan kelompok belajar.',
  },
  {
    id: 'memahami',
    name: 'Memahami',
    durationMin: 10,
    startSec: 7 * 60,
    endSec: 17 * 60,
    description: 'Eksplorasi dalil Al-Qur\'an, rukun, syarat, Ashabul Furudh, Ashabah, dan konsep hijab.',
  },
  {
    id: 'mengaplikasi',
    name: 'Mengaplikasi',
    durationMin: 18,
    startSec: 17 * 60,
    endSec: 35 * 60,
    description: 'Analisis kasus keluarga di LKPD, simulasi Kalkulator Waris, dan berpikir komputasional (KKA).',
  },
  {
    id: 'merefleksi',
    name: 'Merefleksi',
    durationMin: 10,
    startSec: 35 * 60,
    endSec: 45 * 60,
    description: 'Evaluasi pemahaman melalui Kuis Interaktif dan pengisian refleksi pembelajaran individu.',
  },
  {
    id: 'penutup',
    name: 'Penutup',
    durationMin: 5,
    startSec: 45 * 60,
    endSec: 50 * 60,
    description: 'Penguatan nilai amanah, penyampaian hasil penilaian kelompok, dan doa penutup.',
  },
];

export interface ComputedTimer {
  elapsedSec: number;
  remainingSec: number;
  progressPercent: number;
  formattedRemaining: string;
  formattedElapsed: string;
  isCompleted: boolean;
  currentStage: LearningStage;
  stageIndex: number;
  stageRemainingSec: number;
}

export function formatClock(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function computeTimerSnapshot(state: TimerState, nowMs: number): ComputedTimer {
  let elapsedSec = state.accumulatedSec;
  if (state.status === 'running' && state.startedAt !== null) {
    const deltaSec = Math.max(0, (nowMs - state.startedAt) / 1000);
    elapsedSec = state.accumulatedSec + deltaSec;
  }
  if (state.status === 'completed') {
    elapsedSec = state.durationSec;
  }

  elapsedSec = Math.min(state.durationSec, Math.max(0, elapsedSec));
  const remainingSec = Math.max(0, state.durationSec - elapsedSec);
  const isCompleted = state.status === 'completed' || (state.status === 'running' && remainingSec <= 0);
  const progressPercent = state.durationSec > 0 ? Math.min(100, (elapsedSec / state.durationSec) * 100) : 0;

  let stageIndex = LEARNING_STAGES.findIndex((s) => elapsedSec >= s.startSec && elapsedSec < s.endSec);
  if (stageIndex === -1) {
    stageIndex = elapsedSec >= state.durationSec ? LEARNING_STAGES.length - 1 : 0;
  }
  const currentStage = LEARNING_STAGES[stageIndex];
  const stageRemainingSec = Math.max(0, currentStage.endSec - elapsedSec);

  return {
    elapsedSec,
    remainingSec,
    progressPercent,
    formattedRemaining: formatClock(remainingSec),
    formattedElapsed: formatClock(elapsedSec),
    isCompleted,
    currentStage,
    stageIndex,
    stageRemainingSec,
  };
}

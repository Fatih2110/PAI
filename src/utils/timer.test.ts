import test from 'node:test';
import assert from 'node:assert/strict';
import { computeTimerSnapshot, LESSON_DURATION_SEC } from './timer';
import { calculateRubricSummary, gradeQuiz } from './assessment';
import { QuizQuestion } from '../types/portal';

test('Timer 50 menit transisi tahap pembelajaran secara akurat', () => {
  const base = {
    sessionId: 'S-1',
    sessionName: 'Sesi XII IPA 1',
    status: 'running' as const,
    durationSec: LESSON_DURATION_SEC,
    startedAt: 1_000_000,
    accumulatedSec: 0,
    updatedAt: 1_000_000,
  };

  // Menit ke-3 -> Pendahuluan
  const t1 = computeTimerSnapshot(base, 1_000_000 + 3 * 60 * 1000);
  assert.equal(t1.currentStage.id, 'pendahuluan');
  assert.equal(t1.formattedRemaining, '47:00');

  // Menit ke-10 -> Memahami (7-17m)
  const t2 = computeTimerSnapshot(base, 1_000_000 + 10 * 60 * 1000);
  assert.equal(t2.currentStage.id, 'memahami');
  assert.equal(t2.formattedRemaining, '40:00');

  // Menit ke-25 -> Mengaplikasi (17-35m)
  const t3 = computeTimerSnapshot(base, 1_000_000 + 25 * 60 * 1000);
  assert.equal(t3.currentStage.id, 'mengaplikasi');

  // Menit ke-40 -> Merefleksi (35-45m)
  const t4 = computeTimerSnapshot(base, 1_000_000 + 40 * 60 * 1000);
  assert.equal(t4.currentStage.id, 'merefleksi');

  // Menit ke-48 -> Penutup (45-50m)
  const t5 = computeTimerSnapshot(base, 1_000_000 + 48 * 60 * 1000);
  assert.equal(t5.currentStage.id, 'penutup');

  // Menit ke-51 -> Selesai
  const t6 = computeTimerSnapshot(base, 1_000_000 + 51 * 60 * 1000);
  assert.equal(t6.isCompleted, true);
  assert.equal(t6.formattedRemaining, '00:00');
});

test('Timer dalam status paused tidak bertambah seiring waktu berjalan', () => {
  const pausedState = {
    sessionId: 'S-1',
    sessionName: 'Sesi XII IPA 1',
    status: 'paused' as const,
    durationSec: LESSON_DURATION_SEC,
    startedAt: null,
    accumulatedSec: 600, // 10 menit
    updatedAt: 1_000_000,
  };
  const snap = computeTimerSnapshot(pausedState, 1_000_000 + 999_000);
  assert.equal(snap.elapsedSec, 600);
  assert.equal(snap.formattedRemaining, '40:00');
});

test('Rubrik penilaian 7 aspek (skala 1-4) menghitung skor akhir dan predikat dengan benar', () => {
  const summary = calculateRubricSummary({
    pemahamanMateri: 4,
    ketepatanAhliWaris: 4,
    ketepatanPerhitungan: 3,
    berpikirKomputasional: 4,
    kerjaSamaKelompok: 3,
    komunikasiPresentasi: 4,
    sikapAmanah: 4,
  });
  assert.equal(summary.totalScore, 26);
  assert.equal(summary.maxScore, 28);
  assert.equal(summary.finalScore, 93);
  assert.equal(summary.predicate, 'A');
});

test('Penilaian kuis menghitung skor dan ketuntasan KKM 75', () => {
  const sampleQuestions: QuizQuestion[] = [
    { id: 1, category: 'A', difficulty: 'Dasar', question: 'Q1', options: [], correctKey: 'A', explanation: '' },
    { id: 2, category: 'A', difficulty: 'Dasar', question: 'Q2', options: [], correctKey: 'B', explanation: '' },
    { id: 3, category: 'A', difficulty: 'HOTS', question: 'Q3', options: [], correctKey: 'C', explanation: '' },
    { id: 4, category: 'A', difficulty: 'HOTS', question: 'Q4', options: [], correctKey: 'D', explanation: '' },
  ];
  const passRes = gradeQuiz(sampleQuestions, { 1: 'A', 2: 'B', 3: 'C', 4: 'A' });
  assert.equal(passRes.score, 75);
  assert.equal(passRes.passed, true);

  const failRes = gradeQuiz(sampleQuestions, { 1: 'A', 2: 'A', 3: 'A', 4: 'A' });
  assert.equal(failRes.score, 25);
  assert.equal(failRes.passed, false);
});

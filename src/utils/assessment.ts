import { QuizQuestion, RubricScores } from '../types/portal';

export const RUBRIC_ASPECTS: { key: keyof RubricScores; label: string; description: string }[] = [
  {
    key: 'pemahamanMateri',
    label: 'Pemahaman Materi Mawaris',
    description: 'Penguasaan dalil Al-Qur\'an, rukun, syarat, dan istilah ilmu faraid.',
  },
  {
    key: 'ketepatanAhliWaris',
    label: 'Ketepatan Analisis Ahli Waris',
    description: 'Ketelitian mengidentifikasi Ashabul Furudh, Ashabah, dan hukum Hijab.',
  },
  {
    key: 'ketepatanPerhitungan',
    label: 'Ketepatan Perhitungan',
    description: 'Akurasi penentuan tirkah bersih, pecahan bagian, dan nilai rupiah.',
  },
  {
    key: 'berpikirKomputasional',
    label: 'Kemampuan Berpikir Komputasional (KKA)',
    description: 'Penerapan dekomposisi, pola, abstraksi, dan algoritma IF-THEN.',
  },
  {
    key: 'kerjaSamaKelompok',
    label: 'Kerja Sama Kelompok',
    description: 'Partisipasi aktif, pembagian peran, dan kolaborasi seluruh anggota.',
  },
  {
    key: 'komunikasiPresentasi',
    label: 'Komunikasi & Presentasi',
    description: 'Kejelasan argumen, adab bermusyawarah, dan penyampaian solusi.',
  },
  {
    key: 'sikapAmanah',
    label: 'Sikap Amanah & Tanggung Jawab',
    description: 'Kejujuran, ketepatan waktu, empati, dan penghormatan terhadap hak.',
  },
];

export const KKM_SCORE = 75;

export function calculateRubricSummary(scores: RubricScores): {
  totalScore: number;
  maxScore: number;
  finalScore: number;
  predicate: 'A' | 'B' | 'C' | 'D';
} {
  const values = RUBRIC_ASPECTS.map((aspect) => {
    const raw = Number(scores[aspect.key]) || 1;
    return Math.min(4, Math.max(1, Math.round(raw)));
  });
  const totalScore = values.reduce((a, b) => a + b, 0);
  const maxScore = RUBRIC_ASPECTS.length * 4; // 28
  const finalScore = Math.round((totalScore / maxScore) * 100);
  let predicate: 'A' | 'B' | 'C' | 'D' = 'D';
  if (finalScore >= 90) predicate = 'A';
  else if (finalScore >= 80) predicate = 'B';
  else if (finalScore >= 70) predicate = 'C';
  return { totalScore, maxScore, finalScore, predicate };
}

export function gradeQuiz(
  questions: QuizQuestion[],
  answers: Record<number, string>
): {
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  passed: boolean;
} {
  const totalQuestions = questions.length;
  let correctCount = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correctKey) {
      correctCount++;
    }
  }
  const wrongCount = totalQuestions - correctCount;
  const score = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  return {
    score,
    correctCount,
    wrongCount,
    totalQuestions,
    passed: score >= KKM_SCORE,
  };
}

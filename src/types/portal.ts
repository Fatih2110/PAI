export type UserRole = 'guru' | 'siswa';

export interface AuthUser {
  id: string;
  role: UserRole;
  name: string;
  username?: string;
  title?: string;
  kelas?: string;
  groupId?: string;
  groupName?: string;
  isLeader?: boolean;
}

export interface GroupMember {
  id: string;
  name: string;
  kelas: string;
  role: 'ketua' | 'anggota';
  joinedAt: string;
  lkpdDone?: boolean;
  quizScore?: number | null;
  reflectionDone?: boolean;
}

export interface StudyGroup {
  id: string;
  name: string;
  kelas: string;
  leaderId: string;
  leaderName: string;
  createdAt: string;
  members: GroupMember[];
  status: 'aktif' | 'selesai';
}

export type TimerStatus = 'idle' | 'running' | 'paused' | 'completed';

export interface TimerState {
  sessionId: string;
  sessionName: string;
  status: TimerStatus;
  durationSec: number; // 3000 (50 menit)
  startedAt: number | null; // epoch ms when running segment started
  accumulatedSec: number; // seconds elapsed before current running segment
  updatedAt: number;
  serverNow?: number;
}

export interface LearningStage {
  id: string;
  name: string;
  durationMin: number;
  startSec: number;
  endSec: number;
  description: string;
}

export interface PresentationSlide {
  title: string;
  subtitle?: string;
  bullets: string[];
  arabic?: string;
  arabicRef?: string;
  notes?: string;
}

export interface PresentationItem {
  id: string;
  title: string;
  description: string;
  order: number;
  type: 'builtin' | 'pptx' | 'pdf' | 'embed';
  fileName?: string;
  fileUrl?: string;
  embedUrl?: string;
  slides?: PresentationSlide[];
  uploadedBy: string;
  uploadedAt: string;
  sizeBytes?: number;
}

export interface LkpdSubmission {
  id: string;
  groupId: string;
  groupName: string;
  kelas: string;
  leaderName: string;
  members: string[];
  judulPermasalahan: string;
  identifikasiMasalah: string;
  analisisKasus: string;
  identifikasiAhliWaris: string;
  perhitunganPembagian: string;
  analisisKeadilan: string;
  berpikirKomputasional: string;
  kesimpulan: string;
  refleksiKelompok: string;
  attachmentName?: string;
  attachmentNote?: string;
  status: 'draft' | 'submitted' | 'reviewed';
  allowEditAfterSubmit: boolean;
  teacherFeedback: string;
  updatedAt: string;
  submittedAt?: string;
  history: { timestamp: string; actor: string; action: string }[];
}

export interface QuizQuestion {
  id: number;
  category: string;
  difficulty: 'Dasar' | 'Menengah' | 'HOTS';
  question: string;
  arabic?: string;
  options: { key: 'A' | 'B' | 'C' | 'D' | 'E'; text: string }[];
  correctKey: 'A' | 'B' | 'C' | 'D' | 'E';
  explanation: string;
}

export interface QuizResult {
  id: string;
  studentId: string;
  studentName: string;
  kelas: string;
  groupId: string;
  groupName: string;
  answers: Record<number, string>;
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  passed: boolean;
  durationSec: number;
  submittedAt: string;
}

export interface RubricScores {
  pemahamanMateri: number; // 1-4
  ketepatanAhliWaris: number; // 1-4
  ketepatanPerhitungan: number; // 1-4
  berpikirKomputasional: number; // 1-4
  kerjaSamaKelompok: number; // 1-4
  komunikasiPresentasi: number; // 1-4
  sikapAmanah: number; // 1-4
}

export interface GroupAssessment {
  id: string;
  groupId: string;
  groupName: string;
  scores: RubricScores;
  totalScore: number;
  finalScore: number; // 0-100
  predicate: 'A' | 'B' | 'C' | 'D';
  teacherNotes: string;
  individualBonuses: { studentName: string; bonusScore: number; note: string }[];
  gradedBy: string;
  gradedAt: string;
}

export interface ReflectionSubmission {
  id: string;
  studentId: string;
  studentName: string;
  kelas: string;
  groupId: string;
  groupName: string;
  q1Penting: string;
  q2Keadilan: string;
  q3Tantangan: string;
  q4KerjaSama: string;
  q5TeknologiKka: string;
  q6Karakter: string;
  submittedAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  priority: 'tinggi' | 'normal' | 'info';
  author: string;
  createdAt: string;
}

export interface CalculatorHistoryEntry {
  id: string;
  savedBy: string;
  role: UserRole;
  groupName?: string;
  caseLabel: string;
  netEstate: number;
  heirSummary: string;
  statusNote: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actor: string;
  role: UserRole;
  action: string;
  detail: string;
  timestamp: string;
}

export interface SheetsConfig {
  webAppUrl: string;
  spreadsheetId: string;
  lastSyncedAt: string | null;
  lastTestStatus: 'connected' | 'unconfigured' | 'error';
  lastTestMessage: string;
}

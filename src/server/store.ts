import fs from 'fs';
import path from 'path';
import {
  ActivityLog,
  Announcement,
  CalculatorHistoryEntry,
  GroupAssessment,
  LkpdSubmission,
  PresentationItem,
  QuizResult,
  ReflectionSubmission,
  SheetsConfig,
  StudyGroup,
  TimerState,
} from '../types/portal';
import { DEFAULT_PRESENTATIONS } from '../data/defaultPresentations';
import { LESSON_DURATION_SEC } from '../utils/timer';

export interface TeacherProfile {
  id: string;
  username: string;
  name: string;
  title: string;
  role: 'guru';
}

export interface PortalDatabase {
  teacherAuth: {
    passwordHash: string | null;
    salt: string | null;
    claimedAt: string | null;
  };
  teachers: TeacherProfile[];
  timer: TimerState;
  groups: StudyGroup[];
  presentations: PresentationItem[];
  lkpds: LkpdSubmission[];
  quizResults: QuizResult[];
  assessments: GroupAssessment[];
  reflections: ReflectionSubmission[];
  announcements: Announcement[];
  calculatorHistory: CalculatorHistoryEntry[];
  activityLogs: ActivityLog[];
  sheetsConfig: SheetsConfig;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function createSeedDatabase(): PortalDatabase {
  const nowIso = new Date().toISOString();
  const todayDate = nowIso.slice(0, 10);

  return {
    teacherAuth: {
      passwordHash: null,
      salt: null,
      claimedAt: null,
    },
    teachers: [
      {
        id: 'guru-pai',
        username: 'muliayawan',
        name: 'Muliayawan Gumilar, M.Pd.',
        title: 'Guru PAI-BP Kelas XII',
        role: 'guru',
      },
      {
        id: 'guru-kka',
        username: 'ridwan',
        name: 'Muhammad Ridwan Saputra, S.Kom.',
        title: 'Guru Koding & Kecerdasan Artifisial (KKA)',
        role: 'guru',
      },
    ],
    timer: {
      sessionId: 'MW-XII-2026',
      sessionName: 'Bab 9: Mawaris & Keadilan Keluarga (Kelas XII)',
      status: 'idle',
      durationSec: LESSON_DURATION_SEC,
      startedAt: null,
      accumulatedSec: 0,
      updatedAt: Date.now(),
    },
    groups: [
      {
        id: 'grp-al-adl',
        name: 'Kelompok 1 — Al-Adl',
        kelas: 'XII IPA 1',
        leaderId: 'stu-ahmad',
        leaderName: 'Ahmad Fauzan',
        createdAt: '2026-12-08T07:35:00.000Z',
        status: 'aktif',
        members: [
          { id: 'stu-ahmad', name: 'Ahmad Fauzan', kelas: 'XII IPA 1', role: 'ketua', joinedAt: '2026-12-08T07:35:00.000Z' },
          { id: 'stu-nadia', name: 'Nadia Putri Rahmah', kelas: 'XII IPA 1', role: 'anggota', joinedAt: '2026-12-08T07:36:00.000Z' },
          { id: 'stu-farhan', name: 'Farhan Hakim', kelas: 'XII IPA 1', role: 'anggota', joinedAt: '2026-12-08T07:37:00.000Z' },
          { id: 'stu-zahra', name: 'Zahra Aulia', kelas: 'XII IPA 1', role: 'anggota', joinedAt: '2026-12-08T07:38:00.000Z' },
        ],
      },
      {
        id: 'grp-al-amanah',
        name: 'Kelompok 2 — Al-Amanah',
        kelas: 'XII IPA 1',
        leaderId: 'stu-siti',
        leaderName: 'Siti Aisyah Kamilah',
        createdAt: '2026-12-08T07:39:00.000Z',
        status: 'aktif',
        members: [
          { id: 'stu-siti', name: 'Siti Aisyah Kamilah', kelas: 'XII IPA 1', role: 'ketua', joinedAt: '2026-12-08T07:39:00.000Z' },
          { id: 'stu-rafi', name: 'Rafi Pratama', kelas: 'XII IPA 1', role: 'anggota', joinedAt: '2026-12-08T07:40:00.000Z' },
          { id: 'stu-salma', name: 'Salma Khoirunnisa', kelas: 'XII IPA 1', role: 'anggota', joinedAt: '2026-12-08T07:41:00.000Z' },
        ],
      },
      {
        id: 'grp-al-mizan',
        name: 'Kelompok 3 — Al-Mizan',
        kelas: 'XII IPA 2',
        leaderId: 'stu-luthfi',
        leaderName: 'Muhammad Luthfi',
        createdAt: '2026-12-08T07:42:00.000Z',
        status: 'aktif',
        members: [
          { id: 'stu-luthfi', name: 'Muhammad Luthfi', kelas: 'XII IPA 2', role: 'ketua', joinedAt: '2026-12-08T07:42:00.000Z' },
          { id: 'stu-hana', name: 'Hana Salsabila', kelas: 'XII IPA 2', role: 'anggota', joinedAt: '2026-12-08T07:43:00.000Z' },
          { id: 'stu-ilham', name: 'Ilham Ramadhan', kelas: 'XII IPA 2', role: 'anggota', joinedAt: '2026-12-08T07:44:00.000Z' },
        ],
      },
    ],
    presentations: DEFAULT_PRESENTATIONS,
    lkpds: [
      {
        id: 'lkpd-al-adl',
        groupId: 'grp-al-adl',
        groupName: 'Kelompok 1 — Al-Adl',
        kelas: 'XII IPA 1',
        leaderName: 'Ahmad Fauzan',
        members: ['Ahmad Fauzan', 'Nadia Putri Rahmah', 'Farhan Hakim', 'Zahra Aulia'],
        judulPermasalahan: 'Analisis Pembagian Warisan Keluarga Pak Hendra & Pencegahan Konflik Aset Digital',
        identifikasiMasalah:
          'Pak Hendra wafat meninggalkan harta bersih Rp160.000.000 dengan ahli waris istri, dua anak laki-laki, dan satu anak perempuan. Keluarga membutuhkan pembagian transparan sesuai QS. An-Nisa: 11–12.',
        analisisKasus:
          'Seluruh kewajiban pemakaman, utang, dan wasiat telah dilunasi. Tidak ada penghalang waris dan tidak ada orang tua yang masih hidup.',
        identifikasiAhliWaris:
          '1) Istri (Ashabul Furudh = 1/8 karena ada anak), 2) Dua Anak Laki-laki (Ashabah bobot 2 masing-masing), 3) Satu Anak Perempuan (Ashabah bi-ghairih bobot 1).',
        perhitunganPembagian:
          'Istri = 1/8 × Rp160jt = Rp20.000.000. Sisa = Rp140.000.000 dibagi 5 bagian = Rp28.000.000/bagian. Anak Laki-laki 1 = Rp56.000.000, Anak Laki-laki 2 = Rp56.000.000, Anak Perempuan = Rp28.000.000.',
        analisisKeadilan:
          'Rasio 2:1 mencerminkan keadilan proporsional karena laki-laki memikul beban nafkah keluarga. Transparansi perhitungan menjaga ukhuwah keluarga.',
        berpikirKomputasional:
          'Dekomposisi 4 tahap: Tirkah -> Validasi Hijab -> Furudh -> Ashabah. Logika IF-THEN: JIKA ada_anak MAKA bagian_istri = 1/8 SELAIN ITU 1/4.',
        kesimpulan:
          'Pembagian waris sesuai syariat menjamin hak setiap ahli waris secara pasti (100% terdistribusi) dan dapat dimodelkan secara logis dengan algoritma KKA.',
        refleksiKelompok:
          'Kelompok kami belajar bahwa ketelitian matematika harus dibarengi empati dan amanah.',
        status: 'submitted',
        allowEditAfterSubmit: true,
        teacherFeedback: 'Analisis ahli waris dan dekomposisi KKA sangat runtut. Pertahankan ketelitian verifikasi total!',
        updatedAt: '2026-12-08T08:15:00.000Z',
        submittedAt: '2026-12-08T08:15:00.000Z',
        history: [
          { timestamp: '2026-12-08T08:05:00.000Z', actor: 'Ahmad Fauzan', action: 'Menyimpan draf LKPD' },
          { timestamp: '2026-12-08T08:15:00.000Z', actor: 'Ahmad Fauzan', action: 'Mengirim LKPD kelompok' },
        ],
      },
      {
        id: 'lkpd-al-amanah',
        groupId: 'grp-al-amanah',
        groupName: 'Kelompok 2 — Al-Amanah',
        kelas: 'XII IPA 1',
        leaderName: 'Siti Aisyah Kamilah',
        members: ['Siti Aisyah Kamilah', 'Rafi Pratama', 'Salma Khoirunnisa'],
        judulPermasalahan: 'Penyelesaian Harta Bersama, Utang KPR, dan Batas Wasiat 1/3',
        identifikasiMasalah:
          'Almarhum meninggalkan harta bersama Rp200jt, biaya jenazah Rp10jt, utang Rp20jt, dan wasiat panti asuhan Rp60jt.',
        analisisKasus:
          'Harta bersama dipisahkan 50% terlebih dahulu untuk pasangan, kemudian diselesaikan biaya jenazah, utang, dan batas maksimal wasiat 1/3.',
        identifikasiAhliWaris: 'Istri (1/8) dan 1 Anak Laki-laki (Ashabah sisa 7/8).',
        perhitunganPembagian:
          'Harta pewaris Rp150jt − Rp10jt − Rp20jt = Rp120jt. Maksimal wasiat 1/3 = Rp40jt. Harta waris bersih = Rp80jt -> Istri Rp10jt, Anak Laki-laki Rp70jt.',
        analisisKeadilan:
          'Pembatasan wasiat maksimal 1/3 melindungi hak ekonomi ahli waris inti agar tidak terlantar.',
        berpikirKomputasional:
          'Menggunakan fungsi MIN(wasiat, sisa_harta / 3) dalam pseudocode agar batas syariat otomatis tervalidasi.',
        kesimpulan:
          'Urutan pengelolaan tirkah wajib dipatuhi sebelum membagikan warisan agar tidak ada hak pihak lain yang terzalimi.',
        refleksiKelompok:
          'Diskusi kelompok sangat aktif saat menguji batas wasiat di Kalkulator Waris.',
        status: 'submitted',
        allowEditAfterSubmit: true,
        teacherFeedback: 'Bagus sekali penerapan fungsi MIN untuk validasi batas wasiat 1/3.',
        updatedAt: '2026-12-08T08:18:00.000Z',
        submittedAt: '2026-12-08T08:18:00.000Z',
        history: [
          { timestamp: '2026-12-08T08:18:00.000Z', actor: 'Siti Aisyah Kamilah', action: 'Mengirim LKPD kelompok' },
        ],
      },
    ],
    quizResults: [
      {
        id: 'qr-1',
        studentId: 'stu-ahmad',
        studentName: 'Ahmad Fauzan',
        kelas: 'XII IPA 1',
        groupId: 'grp-al-adl',
        groupName: 'Kelompok 1 — Al-Adl',
        answers: { 1: 'B', 2: 'C', 3: 'C', 4: 'C', 5: 'B', 6: 'B', 7: 'B', 8: 'C', 9: 'D', 10: 'B', 11: 'C', 12: 'B', 13: 'C', 14: 'B', 15: 'A' },
        score: 93,
        correctCount: 14,
        wrongCount: 1,
        totalQuestions: 15,
        passed: true,
        durationSec: 465,
        submittedAt: '2026-12-08T08:28:00.000Z',
      },
      {
        id: 'qr-2',
        studentId: 'stu-siti',
        studentName: 'Siti Aisyah Kamilah',
        kelas: 'XII IPA 1',
        groupId: 'grp-al-amanah',
        groupName: 'Kelompok 2 — Al-Amanah',
        answers: { 1: 'B', 2: 'C', 3: 'C', 4: 'C', 5: 'B', 6: 'B', 7: 'B', 8: 'C', 9: 'D', 10: 'B', 11: 'C', 12: 'B', 13: 'C', 14: 'A', 15: 'C' },
        score: 93,
        correctCount: 14,
        wrongCount: 1,
        totalQuestions: 15,
        passed: true,
        durationSec: 512,
        submittedAt: '2026-12-08T08:30:00.000Z',
      },
      {
        id: 'qr-3',
        studentId: 'stu-nadia',
        studentName: 'Nadia Putri Rahmah',
        kelas: 'XII IPA 1',
        groupId: 'grp-al-adl',
        groupName: 'Kelompok 1 — Al-Adl',
        answers: { 1: 'B', 2: 'C', 3: 'C', 4: 'C', 5: 'B', 6: 'B', 7: 'A', 8: 'C', 9: 'D', 10: 'B', 11: 'C', 12: 'B', 13: 'C', 14: 'B', 15: 'A' },
        score: 87,
        correctCount: 13,
        wrongCount: 2,
        totalQuestions: 15,
        passed: true,
        durationSec: 540,
        submittedAt: '2026-12-08T08:31:00.000Z',
      },
      {
        id: 'qr-4',
        studentId: 'stu-luthfi',
        studentName: 'Muhammad Luthfi',
        kelas: 'XII IPA 2',
        groupId: 'grp-al-mizan',
        groupName: 'Kelompok 3 — Al-Mizan',
        answers: { 1: 'B', 2: 'C', 3: 'C', 4: 'C', 5: 'C', 6: 'B', 7: 'A', 8: 'C', 9: 'D', 10: 'A', 11: 'C', 12: 'B', 13: 'C', 14: 'B', 15: 'C' },
        score: 80,
        correctCount: 12,
        wrongCount: 3,
        totalQuestions: 15,
        passed: true,
        durationSec: 580,
        submittedAt: '2026-12-08T08:33:00.000Z',
      },
      {
        id: 'qr-5',
        studentId: 'stu-rafi',
        studentName: 'Rafi Pratama',
        kelas: 'XII IPA 1',
        groupId: 'grp-al-amanah',
        groupName: 'Kelompok 2 — Al-Amanah',
        answers: { 1: 'B', 2: 'C', 3: 'C', 4: 'C', 5: 'A', 6: 'A', 7: 'A', 8: 'C', 9: 'D', 10: 'B', 11: 'B', 12: 'B', 13: 'C', 14: 'B', 15: 'C' },
        score: 73,
        correctCount: 11,
        wrongCount: 4,
        totalQuestions: 15,
        passed: false,
        durationSec: 605,
        submittedAt: '2026-12-08T08:35:00.000Z',
      },
    ],
    assessments: [
      {
        id: 'asm-al-adl',
        groupId: 'grp-al-adl',
        groupName: 'Kelompok 1 — Al-Adl',
        scores: {
          pemahamanMateri: 4,
          ketepatanAhliWaris: 4,
          ketepatanPerhitungan: 4,
          berpikirKomputasional: 4,
          kerjaSamaKelompok: 3,
          komunikasiPresentasi: 4,
          sikapAmanah: 4,
        },
        totalScore: 27,
        finalScore: 96,
        predicate: 'A',
        teacherNotes: 'Sangat baik dalam memadukan dalil QS. An-Nisa, verifikasi hitungan, dan pseudocode IF-THEN.',
        individualBonuses: [{ studentName: 'Ahmad Fauzan', bonusScore: 2, note: 'Aktif memandu presentasi kelompok' }],
        gradedBy: 'Muliayawan Gumilar, M.Pd.',
        gradedAt: '2026-12-08T08:40:00.000Z',
      },
      {
        id: 'asm-al-amanah',
        groupId: 'grp-al-amanah',
        groupName: 'Kelompok 2 — Al-Amanah',
        scores: {
          pemahamanMateri: 4,
          ketepatanAhliWaris: 3,
          ketepatanPerhitungan: 4,
          berpikirKomputasional: 4,
          kerjaSamaKelompok: 4,
          komunikasiPresentasi: 3,
          sikapAmanah: 4,
        },
        totalScore: 26,
        finalScore: 93,
        predicate: 'A',
        teacherNotes: 'Ketelitian menghitung pemisahan harta bersama dan batas wasiat 1/3 patut diapresiasi.',
        individualBonuses: [],
        gradedBy: 'Muliayawan Gumilar, M.Pd.',
        gradedAt: '2026-12-08T08:42:00.000Z',
      },
    ],
    reflections: [
      {
        id: 'ref-1',
        studentId: 'stu-ahmad',
        studentName: 'Ahmad Fauzan',
        kelas: 'XII IPA 1',
        groupId: 'grp-al-adl',
        groupName: 'Kelompok 1 — Al-Adl',
        q1Penting: 'Urutan pengelolaan tirkah wajib melunasi utang dan biaya jenazah sebelum warisan dibagi.',
        q2Keadilan: 'Adil bukan selalu sama rata, melainkan sesuai beban tanggung jawab nafkah dan ketentuan Allah SWT.',
        q3Tantangan: 'Membedakan kondisi Hijab Hirman dan Hijab Nuqshan serta kasus Aul/Radd.',
        q4KerjaSama: 'Setiap anggota berbagi tugas antara mencari dalil, menghitung di kalkulator, dan menyusun pseudocode.',
        q5TeknologiKka: 'Logika IF-THEN membuat aturan faraid yang banyak syaratnya menjadi mudah dipetakan dan diuji.',
        q6Karakter: 'Amanah dan jujur saat mengelola kepercayaan atau titipan di lingkungan sekolah dan keluarga.',
        submittedAt: '2026-12-08T08:44:00.000Z',
      },
      {
        id: 'ref-2',
        studentId: 'stu-siti',
        studentName: 'Siti Aisyah Kamilah',
        kelas: 'XII IPA 1',
        groupId: 'grp-al-amanah',
        groupName: 'Kelompok 2 — Al-Amanah',
        q1Penting: 'Perempuan memiliki hak waris pasti yang dijamin langsung oleh Al-Qur\'an dalam QS. An-Nisa: 7.',
        q2Keadilan: 'Transparansi aset dan musyawarah keluarga mencegah pertengkaran setelah orang tua tiada.',
        q3Tantangan: 'Menentukan syarat 6 pecahan Ashabul Furudh agar tidak keliru ketika ada saudara atau cucu.',
        q4KerjaSama: 'Sangat kompak dan saling mengecek ulang hasil hitungan sebelum dikirim.',
        q5TeknologiKka: 'Kalkulator membantu simulasi cepat, namun tetap harus diverifikasi oleh ahli faraid.',
        q6Karakter: 'Empati, kejujuran, dan menghormati hak orang lain.',
        submittedAt: '2026-12-08T08:45:00.000Z',
      },
    ],
    announcements: [
      {
        id: 'ann-1',
        title: 'Target Pembelajaran 50 Menit Bab 9 Mawaris',
        content:
          'Pastikan setiap kelompok menyelesaikan analisis LKPD pada tahap Mengaplikasi (18 menit), menguji simulasi di Kalkulator Waris, lalu mengerjakan Kuis Interaktif dan Refleksi sebelum sesi berakhir.',
        date: todayDate,
        priority: 'tinggi',
        author: 'Muliayawan Gumilar, M.Pd.',
        createdAt: '2026-12-08T07:30:00.000Z',
      },
      {
        id: 'ann-2',
        title: 'Integrasi KKA: Sertakan Pseudocode IF-THEN di LKPD',
        content:
          'Pada bagian Berpikir Komputasional di LKPD, tuliskan minimal 2 aturan percabangan IF-THEN yang menjelaskan penentuan bagian ahli waris atau kaidah Hijab.',
        date: todayDate,
        priority: 'normal',
        author: 'Muhammad Ridwan Saputra, S.Kom.',
        createdAt: '2026-12-08T07:32:00.000Z',
      },
    ],
    calculatorHistory: [
      {
        id: 'calc-1',
        savedBy: 'Ahmad Fauzan',
        role: 'siswa',
        groupName: 'Kelompok 1 — Al-Adl',
        caseLabel: 'Studi Kasus Pak Hendra (Istri, 2 Anak Lk, 1 Anak Pr)',
        netEstate: 160_000_000,
        heirSummary: 'Istri Rp20jt · 2 Anak Lk @Rp56jt · 1 Anak Pr Rp28jt',
        statusNote: 'Normal (100% terdistribusi)',
        createdAt: '2026-12-08T08:12:00.000Z',
      },
    ],
    activityLogs: [
      {
        id: 'log-1',
        actor: 'Ahmad Fauzan',
        role: 'siswa',
        action: 'Kirim LKPD',
        detail: 'Kelompok 1 — Al-Adl mengirimkan LKPD analisis kasus Pak Hendra.',
        timestamp: '2026-12-08T08:15:00.000Z',
      },
      {
        id: 'log-2',
        actor: 'Siti Aisyah Kamilah',
        role: 'siswa',
        action: 'Selesai Kuis',
        detail: 'Menyelesaikan 15 soal kuis dengan skor 93 (Tuntas).',
        timestamp: '2026-12-08T08:30:00.000Z',
      },
      {
        id: 'log-3',
        actor: 'Muliayawan Gumilar, M.Pd.',
        role: 'guru',
        action: 'Penilaian Kelompok',
        detail: 'Menyimpan penilaian rubrik untuk Kelompok 1 — Al-Adl (Skor 96 / A).',
        timestamp: '2026-12-08T08:40:00.000Z',
      },
    ],
    sheetsConfig: {
      webAppUrl: process.env.GOOGLE_SHEETS_WEBAPP_URL || '',
      spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '',
      lastSyncedAt: null,
      lastTestStatus: process.env.GOOGLE_SHEETS_WEBAPP_URL ? 'connected' : 'unconfigured',
      lastTestMessage: process.env.GOOGLE_SHEETS_WEBAPP_URL
        ? 'URL Google Apps Script dikonfigurasi melalui lingkungan server.'
        : 'Belum dihubungkan ke Google Sheets. Data tetap tersimpan aman di server lokal aplikasi.',
    },
  };
}

let cachedDb: PortalDatabase | null = null;

export function loadDb(): PortalDatabase {
  if (cachedDb) return cachedDb;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(STORE_PATH)) {
    try {
      const raw = fs.readFileSync(STORE_PATH, 'utf-8');
      cachedDb = JSON.parse(raw) as PortalDatabase;
      return cachedDb;
    } catch {
      // Fall back to seed if file corrupted
    }
  }
  cachedDb = createSeedDatabase();
  saveDb(cachedDb);
  return cachedDb;
}

export function saveDb(db: PortalDatabase): void {
  cachedDb = db;
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${STORE_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpPath, STORE_PATH);
}

export function appendLog(db: PortalDatabase, actor: string, role: 'guru' | 'siswa', action: string, detail: string): void {
  db.activityLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actor,
    role,
    action,
    detail,
    timestamp: new Date().toISOString(),
  });
  if (db.activityLogs.length > 100) {
    db.activityLogs = db.activityLogs.slice(0, 100);
  }
}

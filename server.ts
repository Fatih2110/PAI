import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import express, { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import { appendLog, loadDb, PortalDatabase, saveDb } from './src/server/store';
import { AuthUser, PresentationSlide } from './src/types/portal';
import { QUIZ_QUESTIONS } from './src/data/quizQuestions';
import { LEARNING_MATERIALS } from './src/data/materials';
import { calculateRubricSummary, gradeQuiz } from './src/utils/assessment';
import { LESSON_DURATION_SEC } from './src/utils/timer';

const PORT = 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads', 'presentations');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

interface TokenPayload extends AuthUser {
  exp: number;
}

interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf-8');
  const bufB = Buffer.from(b, 'utf-8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function signToken(user: AuthUser): string {
  const payload: TokenPayload = {
    ...user,
    exp: Date.now() + 12 * 60 * 60 * 1000, // 12 hours
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string): AuthUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  if (!safeCompare(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf-8')) as TokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    const { exp: _exp, ...user } = parsed;
    return user;
  } catch {
    return null;
  }
}

function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    res.status(401).json({ error: 'Sesi tidak ditemukan. Silakan masuk kembali.' });
    return;
  }
  const user = verifyToken(token);
  if (!user) {
    res.status(401).json({ error: 'Sesi sudah berakhir atau tidak valid. Silakan masuk kembali.' });
    return;
  }
  req.user = user;
  next();
}

function requireTeacher(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  requireAuth(req, res, () => {
    if (req.user?.role !== 'guru') {
      res.status(403).json({ error: 'Akses ditolak. Halaman atau tindakan ini khusus untuk Guru.' });
      return;
    }
    next();
  });
}

function validateGoogleAppsScriptUrl(rawUrl: string): { ok: boolean; normalized?: string; error?: string } {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'URL Web App Google Apps Script wajib diisi.' };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { ok: false, error: 'URL Google Apps Script harus menggunakan protokol HTTPS.' };
    }
    const host = parsed.hostname.toLowerCase();
    const allowedHosts = ['script.google.com', 'script.googleusercontent.com'];
    if (!allowedHosts.includes(host)) {
      return {
        ok: false,
        error: 'Host tidak diizinkan. Gunakan URL resmi Web App Google Apps Script (https://script.google.com/...).',
      };
    }
    return { ok: true, normalized: parsed.toString() };
  } catch {
    return { ok: false, error: 'Format URL tidak valid.' };
  }
}

function validateEmbedUrl(rawUrl: string): { ok: boolean; normalized?: string; error?: string } {
  const trimmed = (rawUrl || '').trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return { ok: false, error: 'URL presentasi harus menggunakan HTTPS.' };
    }
    const host = parsed.hostname.toLowerCase();
    const allowed = ['docs.google.com', 'drive.google.com', 'view.officeapps.live.com'];
    if (!allowed.includes(host)) {
      return {
        ok: false,
        error: 'Gunakan tautan Google Slides (docs.google.com), Google Drive, atau Office Viewer yang valid.',
      };
    }
    return { ok: true, normalized: parsed.toString() };
  } catch {
    return { ok: false, error: 'Format tautan embed tidak valid.' };
  }
}

async function extractPptxSlides(filePath: string, fallbackTitle: string): Promise<PresentationSlide[]> {
  try {
    const buffer = fs.readFileSync(filePath);
    const zip = await JSZip.loadAsync(buffer);
    const slideFiles = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] || 0);
        const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] || 0);
        return na - nb;
      });

    const slides: PresentationSlide[] = [];
    for (let i = 0; i < slideFiles.length; i++) {
      const xml = await zip.files[slideFiles[i]].async('string');
      const paragraphMatches = xml.match(/<a:p\b[^>]*>[\s\S]*?<\/a:p>/g) || [];
      const lines: string[] = [];
      for (const pXml of paragraphMatches) {
        const texts = Array.from(pXml.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g))
          .map((m) =>
            m[1]
              .replace(/&amp;/g, '&')
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/&quot;/g, '"')
              .replace(/&#39;/g, "'")
          )
          .join('')
          .trim();
        if (texts) lines.push(texts);
      }
      const title = lines[0] || `${fallbackTitle} — Slide ${i + 1}`;
      const bullets = lines.slice(1);
      slides.push({
        title,
        subtitle: `Slide ${i + 1} dari ${slideFiles.length}`,
        bullets: bullets.length > 0 ? bullets : ['Slide visual dari berkas PPTX yang diunggah guru.'],
      });
    }
    if (slides.length > 0) return slides;
  } catch {
    // Fallback below
  }
  return [
    {
      title: fallbackTitle,
      subtitle: 'Berkas presentasi berhasil diunggah ke server',
      bullets: [
        'Berkas siap diunduh melalui tombol Unduh Presentasi di kanan atas.',
        'Untuk tampilan visual grafis penuh (animasi/gambar khusus), Anda juga dapat mengunggah versi PDF atau tautan Google Slides.',
      ],
    },
  ];
}

function buildSheetsSyncPayload(db: PortalDatabase) {
  return {
    Users: db.teachers.map((t) => ({
      id: t.id,
      username: t.username,
      name: t.name,
      title: t.title,
      role: t.role,
      passwordHash: db.teacherAuth.passwordHash ? '[PROTECTED_HASH]' : '',
      salt: '',
      createdAt: db.teacherAuth.claimedAt || '',
    })),
    Students: db.groups.flatMap((g) =>
      g.members.map((m) => ({
        id: m.id,
        name: m.name,
        kelas: m.kelas,
        groupId: g.id,
        groupName: g.name,
        isLeader: m.role === 'ketua',
        lastLoginAt: m.joinedAt,
      }))
    ),
    Groups: db.groups.map((g) => ({
      id: g.id,
      name: g.name,
      kelas: g.kelas,
      leaderId: g.leaderId,
      leaderName: g.leaderName,
      status: g.status,
      createdAt: g.createdAt,
    })),
    GroupMembers: db.groups.flatMap((g) =>
      g.members.map((m) => ({
        id: `${g.id}-${m.id}`,
        groupId: g.id,
        studentId: m.id,
        name: m.name,
        kelas: m.kelas,
        role: m.role,
        joinedAt: m.joinedAt,
      }))
    ),
    Sessions: [db.timer],
    Materials: LEARNING_MATERIALS.map((m) => ({
      id: m.id,
      number: m.number,
      title: m.title,
      category: m.category,
      updatedAt: new Date().toISOString(),
    })),
    Presentations: db.presentations.map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      order: p.order,
      type: p.type,
      fileName: p.fileName || '',
      fileUrl: p.fileUrl || '',
      embedUrl: p.embedUrl || '',
      uploadedBy: p.uploadedBy,
      uploadedAt: p.uploadedAt,
    })),
    LKPD: db.lkpds.map((l) => ({
      id: l.id,
      groupId: l.groupId,
      groupName: l.groupName,
      kelas: l.kelas,
      leaderName: l.leaderName,
      judulPermasalahan: l.judulPermasalahan,
      identifikasiMasalah: l.identifikasiMasalah,
      analisisKasus: l.analisisKasus,
      identifikasiAhliWaris: l.identifikasiAhliWaris,
      perhitunganPembagian: l.perhitunganPembagian,
      analisisKeadilan: l.analisisKeadilan,
      berpikirKomputasional: l.berpikirKomputasional,
      kesimpulan: l.kesimpulan,
      refleksiKelompok: l.refleksiKelompok,
      status: l.status,
      teacherFeedback: l.teacherFeedback,
      updatedAt: l.updatedAt,
      submittedAt: l.submittedAt || '',
    })),
    CalculatorHistory: db.calculatorHistory,
    QuizQuestions: QUIZ_QUESTIONS.map((q) => ({
      id: q.id,
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      correctKey: q.correctKey,
    })),
    QuizResults: db.quizResults.map((r) => ({
      id: r.id,
      studentId: r.studentId,
      studentName: r.studentName,
      kelas: r.kelas,
      groupId: r.groupId,
      groupName: r.groupName,
      score: r.score,
      correctCount: r.correctCount,
      wrongCount: r.wrongCount,
      totalQuestions: r.totalQuestions,
      passed: r.passed,
      durationSec: r.durationSec,
      submittedAt: r.submittedAt,
    })),
    GroupAssessments: db.assessments.map((a) => ({
      id: a.id,
      groupId: a.groupId,
      groupName: a.groupName,
      ...a.scores,
      totalScore: a.totalScore,
      finalScore: a.finalScore,
      predicate: a.predicate,
      teacherNotes: a.teacherNotes,
      gradedBy: a.gradedBy,
      gradedAt: a.gradedAt,
    })),
    IndividualAssessments: db.assessments.flatMap((a) =>
      a.individualBonuses.map((b, idx) => ({
        id: `${a.id}-ind-${idx + 1}`,
        groupId: a.groupId,
        studentName: b.studentName,
        bonusScore: b.bonusScore,
        note: b.note,
        gradedBy: a.gradedBy,
        gradedAt: a.gradedAt,
      }))
    ),
    Reflections: db.reflections,
    Announcements: db.announcements,
    Settings: [
      { key: 'spreadsheetId', value: db.sheetsConfig.spreadsheetId, updatedAt: new Date().toISOString() },
      { key: 'lastSyncedAt', value: db.sheetsConfig.lastSyncedAt || '', updatedAt: new Date().toISOString() },
    ],
    ActivityLogs: db.activityLogs,
  };
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => {
      cb(null, UPLOADS_DIR);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase();
      const safeExt = ['.pptx', '.ppt', '.pdf'].includes(ext) ? ext : '.bin';
      cb(null, `pres-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
    },
  }),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB max
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!['.pptx', '.ppt', '.pdf'].includes(ext)) {
      cb(new Error('Hanya file .pptx, .ppt, atau .pdf yang diizinkan.'));
      return;
    }
    cb(null, true);
  },
});

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health & auth status
  app.get('/api/auth/status', (_req, res) => {
    const db = loadDb();
    const envPassConfigured = Boolean((process.env.TEACHER_PASSWORD || '').trim());
    const teacherSetupRequired = !envPassConfigured && !db.teacherAuth.passwordHash;
    res.json({
      teacherSetupRequired,
      teachers: db.teachers.map((t) => ({ username: t.username, name: t.name, title: t.title })),
      publicGroups: db.groups.map((g) => ({
        id: g.id,
        name: g.name,
        kelas: g.kelas,
        memberCount: g.members.length,
      })),
    });
  });

  // One-time first-run teacher password claim (only when env TEACHER_PASSWORD is unset & no hash exists)
  app.post('/api/auth/teacher-setup', (req, res) => {
    const db = loadDb();
    const envPassConfigured = Boolean((process.env.TEACHER_PASSWORD || '').trim());
    if (envPassConfigured || db.teacherAuth.passwordHash) {
      res.status(409).json({ error: 'Kata sandi akun guru sudah dikonfigurasi. Silakan masuk seperti biasa.' });
      return;
    }
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (password.length < 6) {
      res.status(400).json({ error: 'Kata sandi guru minimal 6 karakter.' });
      return;
    }
    const teacher = db.teachers.find((t) => t.username === username) || db.teachers[0];
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt);
    db.teacherAuth = {
      passwordHash: hash,
      salt,
      claimedAt: new Date().toISOString(),
    };
    appendLog(db, teacher.name, 'guru', 'Aktivasi Akun', 'Mengonfigurasi kata sandi akun guru secara aman.');
    saveDb(db);

    const user: AuthUser = {
      id: teacher.id,
      role: 'guru',
      name: teacher.name,
      username: teacher.username,
      title: teacher.title,
    };
    res.json({ token: signToken(user), user });
  });

  // Teacher login
  app.post('/api/auth/teacher-login', (req, res) => {
    const db = loadDb();
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!username || !password) {
      res.status(400).json({ error: 'Username dan kata sandi guru wajib diisi.' });
      return;
    }
    const teacher = db.teachers.find((t) => t.username === username);
    if (!teacher) {
      res.status(401).json({ error: 'Username guru tidak ditemukan.' });
      return;
    }

    const envPass = (process.env.TEACHER_PASSWORD || '').trim();
    let valid = false;
    if (envPass) {
      valid = safeCompare(password, envPass);
    } else if (db.teacherAuth.passwordHash && db.teacherAuth.salt) {
      const candidateHash = hashPassword(password, db.teacherAuth.salt);
      valid = safeCompare(candidateHash, db.teacherAuth.passwordHash);
    } else {
      res.status(400).json({ error: 'Akun guru belum diaktivasi. Silakan selesaikan pengaturan kata sandi awal.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Kata sandi guru tidak sesuai.' });
      return;
    }

    appendLog(db, teacher.name, 'guru', 'Masuk Portal', 'Login ke Dashboard Guru.');
    saveDb(db);

    const user: AuthUser = {
      id: teacher.id,
      role: 'guru',
      name: teacher.name,
      username: teacher.username,
      title: teacher.title,
    };
    res.json({ token: signToken(user), user });
  });

  // Student login & group create/join with single-group enforcement
  app.post('/api/auth/student-login', (req, res) => {
    const db = loadDb();
    const name = String(req.body?.name || '').trim();
    const kelas = String(req.body?.kelas || '').trim();
    const groupMode = req.body?.groupMode === 'create' ? 'create' : 'join';
    const selectedGroupId = String(req.body?.groupId || '').trim();
    const newGroupName = String(req.body?.newGroupName || '').trim();

    if (name.length < 2) {
      res.status(400).json({ error: 'Nama lengkap siswa wajib diisi (minimal 2 karakter).' });
      return;
    }
    if (!kelas) {
      res.status(400).json({ error: 'Kelas wajib dipilih atau diisi (contoh: XII IPA 1).' });
      return;
    }

    const normalizedName = name.toLowerCase();
    const normalizedKelas = kelas.toLowerCase();

    // Check if student already belongs to an existing group
    const existingGroup = db.groups.find((g) =>
      g.members.some((m) => m.name.toLowerCase() === normalizedName && m.kelas.toLowerCase() === normalizedKelas)
    );

    if (existingGroup) {
      const existingMember = existingGroup.members.find(
        (m) => m.name.toLowerCase() === normalizedName && m.kelas.toLowerCase() === normalizedKelas
      )!;
      if (groupMode === 'join' && selectedGroupId && selectedGroupId !== existingGroup.id) {
        res.status(409).json({
          error: `Siswa ${existingMember.name} sudah terdaftar di ${existingGroup.name}. Satu siswa hanya boleh terdaftar pada satu kelompok.`,
        });
        return;
      }
      if (groupMode === 'create' && newGroupName && newGroupName.toLowerCase() !== existingGroup.name.toLowerCase()) {
        res.status(409).json({
          error: `Siswa ${existingMember.name} sudah terdaftar di ${existingGroup.name}. Tidak dapat membuat kelompok kedua.`,
        });
        return;
      }

      const user: AuthUser = {
        id: existingMember.id,
        role: 'siswa',
        name: existingMember.name,
        kelas: existingMember.kelas,
        groupId: existingGroup.id,
        groupName: existingGroup.name,
        isLeader: existingMember.role === 'ketua',
      };
      appendLog(db, existingMember.name, 'siswa', 'Masuk Portal', `Bergabung kembali di ${existingGroup.name}.`);
      saveDb(db);
      res.json({ token: signToken(user), user });
      return;
    }

    // New student
    const studentId = `stu-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const nowIso = new Date().toISOString();
    let targetGroup = null;
    let isLeader = false;

    if (groupMode === 'create') {
      if (newGroupName.length < 3) {
        res.status(400).json({ error: 'Nama kelompok baru minimal 3 karakter.' });
        return;
      }
      const dupName = db.groups.find((g) => g.name.toLowerCase() === newGroupName.toLowerCase());
      if (dupName) {
        res.status(409).json({ error: `Nama kelompok "${newGroupName}" sudah digunakan. Pilih nama lain atau bergabung ke kelompok tersebut.` });
        return;
      }
      isLeader = true;
      targetGroup = {
        id: `grp-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
        name: newGroupName,
        kelas,
        leaderId: studentId,
        leaderName: name,
        createdAt: nowIso,
        status: 'aktif' as const,
        members: [
          {
            id: studentId,
            name,
            kelas,
            role: 'ketua' as const,
            joinedAt: nowIso,
          },
        ],
      };
      db.groups.push(targetGroup);
      appendLog(db, name, 'siswa', 'Buat Kelompok', `Membuat ${newGroupName} (${kelas}) sebagai Ketua Kelompok.`);
    } else {
      targetGroup = db.groups.find((g) => g.id === selectedGroupId);
      if (!targetGroup) {
        res.status(400).json({ error: 'Pilih kelompok yang tersedia atau buat kelompok baru.' });
        return;
      }
      targetGroup.members.push({
        id: studentId,
        name,
        kelas,
        role: 'anggota',
        joinedAt: nowIso,
      });
      appendLog(db, name, 'siswa', 'Gabung Kelompok', `Bergabung ke ${targetGroup.name} (${kelas}).`);
    }

    saveDb(db);
    const user: AuthUser = {
      id: studentId,
      role: 'siswa',
      name,
      kelas,
      groupId: targetGroup.id,
      groupName: targetGroup.name,
      isLeader,
    };
    res.json({ token: signToken(user), user });
  });

  // Current user profile
  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    res.json({ user: req.user });
  });

  // Synchronized 50-minute Timer
  app.get('/api/timer', requireAuth, (_req, res) => {
    const db = loadDb();
    // Auto-complete if running and elapsed >= duration
    if (db.timer.status === 'running' && db.timer.startedAt !== null) {
      const elapsed = db.timer.accumulatedSec + (Date.now() - db.timer.startedAt) / 1000;
      if (elapsed >= db.timer.durationSec) {
        db.timer.status = 'completed';
        db.timer.accumulatedSec = db.timer.durationSec;
        db.timer.startedAt = null;
        db.timer.updatedAt = Date.now();
        saveDb(db);
      }
    }
    res.json({ ...db.timer, serverNow: Date.now() });
  });

  app.post('/api/timer/control', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const action = String(req.body?.action || '');
    const sessionName = req.body?.sessionName ? String(req.body.sessionName).trim() : undefined;
    const now = Date.now();

    if (sessionName) {
      db.timer.sessionName = sessionName;
    }

    if (action === 'start') {
      db.timer.status = 'running';
      db.timer.startedAt = now;
      db.timer.accumulatedSec = 0;
      db.timer.durationSec = LESSON_DURATION_SEC;
      db.timer.updatedAt = now;
      appendLog(db, req.user!.name, 'guru', 'Mulai Sesi', `Memulai timer pembelajaran 50 menit (${db.timer.sessionName}).`);
    } else if (action === 'pause') {
      if (db.timer.status === 'running' && db.timer.startedAt !== null) {
        db.timer.accumulatedSec = Math.min(
          db.timer.durationSec,
          db.timer.accumulatedSec + (now - db.timer.startedAt) / 1000
        );
      }
      db.timer.status = 'paused';
      db.timer.startedAt = null;
      db.timer.updatedAt = now;
      appendLog(db, req.user!.name, 'guru', 'Jeda Timer', 'Menjeda timer sesi pembelajaran.');
    } else if (action === 'resume') {
      if (db.timer.status === 'paused' || db.timer.status === 'idle') {
        db.timer.status = 'running';
        db.timer.startedAt = now;
        db.timer.updatedAt = now;
        appendLog(db, req.user!.name, 'guru', 'Lanjutkan Timer', 'Melanjutkan timer sesi pembelajaran.');
      }
    } else if (action === 'end') {
      db.timer.status = 'completed';
      db.timer.startedAt = null;
      db.timer.accumulatedSec = db.timer.durationSec;
      db.timer.updatedAt = now;
      appendLog(db, req.user!.name, 'guru', 'Akhiri Sesi', 'Mengakhiri sesi pembelajaran.');
    } else if (action === 'reset') {
      db.timer.status = 'idle';
      db.timer.startedAt = null;
      db.timer.accumulatedSec = 0;
      db.timer.durationSec = LESSON_DURATION_SEC;
      db.timer.updatedAt = now;
      appendLog(db, req.user!.name, 'guru', 'Reset Timer', 'Mereset timer ke 50:00.');
    } else {
      res.status(400).json({ error: 'Aksi timer tidak valid.' });
      return;
    }

    saveDb(db);
    res.json({ ...db.timer, serverNow: Date.now() });
  });

  // Groups (RBAC: Teacher sees all; Student sees ONLY own group!)
  app.get('/api/groups', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const enrichGroup = (g: PortalDatabase['groups'][number]) => {
      const lkpd = db.lkpds.find((l) => l.groupId === g.id);
      const assessment = db.assessments.find((a) => a.groupId === g.id);
      return {
        ...g,
        lkpdStatus: lkpd ? lkpd.status : 'belum',
        assessmentScore: assessment ? assessment.finalScore : null,
        assessmentPredicate: assessment ? assessment.predicate : null,
        members: g.members.map((m) => {
          const qr = db.quizResults.find((r) => r.studentId === m.id || r.studentName.toLowerCase() === m.name.toLowerCase());
          const ref = db.reflections.find((r) => r.studentId === m.id || r.studentName.toLowerCase() === m.name.toLowerCase());
          return {
            ...m,
            lkpdDone: Boolean(lkpd && lkpd.status !== 'draft'),
            quizScore: qr ? qr.score : null,
            reflectionDone: Boolean(ref),
          };
        }),
      };
    };

    if (req.user!.role === 'guru') {
      res.json({ groups: db.groups.map(enrichGroup) });
    } else {
      const mine = db.groups.filter((g) => g.id === req.user!.groupId);
      res.json({ groups: mine.map(enrichGroup) });
    }
  });

  app.post('/api/groups/:groupId/members', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const { groupId } = req.params;
    const group = db.groups.find((g) => g.id === groupId);
    if (!group) {
      res.status(404).json({ error: 'Kelompok tidak ditemukan.' });
      return;
    }
    const isAllowed =
      req.user!.role === 'guru' || (req.user!.role === 'siswa' && req.user!.groupId === groupId && req.user!.isLeader);
    if (!isAllowed) {
      res.status(403).json({ error: 'Hanya Ketua Kelompok atau Guru yang dapat menambahkan anggota.' });
      return;
    }

    const memberName = String(req.body?.name || '').trim();
    const memberKelas = String(req.body?.kelas || group.kelas).trim();
    if (memberName.length < 2) {
      res.status(400).json({ error: 'Nama anggota minimal 2 karakter.' });
      return;
    }

    // Ensure student is not already in ANY group
    const conflict = db.groups.find((g) =>
      g.members.some((m) => m.name.toLowerCase() === memberName.toLowerCase() && m.kelas.toLowerCase() === memberKelas.toLowerCase())
    );
    if (conflict) {
      res.status(409).json({
        error: `Siswa "${memberName}" (${memberKelas}) sudah terdaftar di ${conflict.name}. Satu siswa tidak boleh berada di lebih dari satu kelompok.`,
      });
      return;
    }

    const newMember = {
      id: `stu-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
      name: memberName,
      kelas: memberKelas,
      role: 'anggota' as const,
      joinedAt: new Date().toISOString(),
    };
    group.members.push(newMember);
    appendLog(db, req.user!.name, req.user!.role, 'Tambah Anggota', `Menambahkan ${memberName} ke ${group.name}.`);
    saveDb(db);
    res.status(201).json({ member: newMember, group });
  });

  app.delete('/api/groups/:groupId/members/:memberId', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const { groupId, memberId } = req.params;
    const group = db.groups.find((g) => g.id === groupId);
    if (!group) {
      res.status(404).json({ error: 'Kelompok tidak ditemukan.' });
      return;
    }
    const isAllowed =
      req.user!.role === 'guru' || (req.user!.role === 'siswa' && req.user!.groupId === groupId && req.user!.isLeader);
    if (!isAllowed) {
      res.status(403).json({ error: 'Hanya Ketua Kelompok atau Guru yang dapat menghapus anggota.' });
      return;
    }
    const target = group.members.find((m) => m.id === memberId);
    if (!target) {
      res.status(404).json({ error: 'Anggota tidak ditemukan.' });
      return;
    }
    if (target.role === 'ketua') {
      res.status(400).json({ error: 'Ketua kelompok tidak dapat dihapus dari daftar anggota.' });
      return;
    }
    group.members = group.members.filter((m) => m.id !== memberId);
    appendLog(db, req.user!.name, req.user!.role, 'Hapus Anggota', `Menghapus ${target.name} dari ${group.name}.`);
    saveDb(db);
    res.json({ ok: true, group });
  });

  app.patch('/api/groups/:groupId', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const { groupId } = req.params;
    const group = db.groups.find((g) => g.id === groupId);
    if (!group) {
      res.status(404).json({ error: 'Kelompok tidak ditemukan.' });
      return;
    }
    const isAllowed =
      req.user!.role === 'guru' || (req.user!.role === 'siswa' && req.user!.groupId === groupId && req.user!.isLeader);
    if (!isAllowed) {
      res.status(403).json({ error: 'Hanya Guru atau Ketua Kelompok yang dapat mengubah nama kelompok.' });
      return;
    }
    const newName = String(req.body?.name || '').trim();
    if (newName.length < 3) {
      res.status(400).json({ error: 'Nama kelompok minimal 3 karakter.' });
      return;
    }
    const oldName = group.name;
    group.name = newName;
    // Propagate group name updates
    db.lkpds.forEach((l) => {
      if (l.groupId === groupId) l.groupName = newName;
    });
    db.assessments.forEach((a) => {
      if (a.groupId === groupId) a.groupName = newName;
    });
    db.quizResults.forEach((q) => {
      if (q.groupId === groupId) q.groupName = newName;
    });
    db.reflections.forEach((r) => {
      if (r.groupId === groupId) r.groupName = newName;
    });
    appendLog(db, req.user!.name, req.user!.role, 'Ubah Kelompok', `Mengubah nama "${oldName}" menjadi "${newName}".`);
    saveDb(db);
    res.json({ group });
  });

  app.delete('/api/groups/:groupId', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const { groupId } = req.params;
    const target = db.groups.find((g) => g.id === groupId);
    if (!target) {
      res.status(404).json({ error: 'Kelompok tidak ditemukan.' });
      return;
    }
    db.groups = db.groups.filter((g) => g.id !== groupId);
    appendLog(db, req.user!.name, 'guru', 'Hapus Kelompok', `Menghapus kelompok ${target.name}.`);
    saveDb(db);
    res.json({ ok: true });
  });

  // Presentations (PPTX / PDF / Google Slides / Built-in)
  app.get('/api/presentations', requireAuth, (_req, res) => {
    const db = loadDb();
    const sorted = [...db.presentations].sort((a, b) => a.order - b.order);
    res.json({ presentations: sorted });
  });

  app.post('/api/presentations/upload', requireTeacher, (req: AuthenticatedRequest, res) => {
    upload.single('file')(req, res, async (err: unknown) => {
      if (err) {
        const msg = err instanceof Error ? err.message : 'Gagal mengunggah berkas.';
        res.status(400).json({ error: msg });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'Pilih berkas PPT, PPTX, atau PDF terlebih dahulu.' });
        return;
      }
      const db = loadDb();
      const title = String(req.body?.title || req.file.originalname).trim();
      const description = String(req.body?.description || 'Presentasi pembelajaran yang diunggah guru.').trim();
      const order = Number(req.body?.order) || db.presentations.length + 1;
      const ext = path.extname(req.file.originalname || '').toLowerCase();
      const isPdf = ext === '.pdf';
      const slides = isPdf ? undefined : await extractPptxSlides(req.file.path, title);

      const item = {
        id: `pres-${Date.now()}`,
        title,
        description,
        order,
        type: (isPdf ? 'pdf' : 'pptx') as 'pdf' | 'pptx',
        fileName: req.file.originalname,
        fileUrl: `/api/presentations/file/${req.file.filename}`,
        slides,
        uploadedBy: req.user!.name,
        uploadedAt: new Date().toISOString(),
        sizeBytes: req.file.size,
      };
      db.presentations.push(item);
      appendLog(db, req.user!.name, 'guru', 'Unggah Presentasi', `Mengunggah "${title}" (${req.file.originalname}).`);
      saveDb(db);
      res.status(201).json({ presentation: item });
    });
  });

  app.post('/api/presentations/embed', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const title = String(req.body?.title || '').trim();
    const description = String(req.body?.description || '').trim();
    const embedUrlRaw = String(req.body?.embedUrl || '').trim();
    const order = Number(req.body?.order) || db.presentations.length + 1;

    if (title.length < 3) {
      res.status(400).json({ error: 'Judul presentasi minimal 3 karakter.' });
      return;
    }
    const urlCheck = validateEmbedUrl(embedUrlRaw);
    if (!urlCheck.ok) {
      res.status(400).json({ error: urlCheck.error });
      return;
    }

    const item = {
      id: `pres-${Date.now()}`,
      title,
      description: description || 'Presentasi Google Slides tersemat.',
      order,
      type: 'embed' as const,
      embedUrl: urlCheck.normalized,
      uploadedBy: req.user!.name,
      uploadedAt: new Date().toISOString(),
    };
    db.presentations.push(item);
    appendLog(db, req.user!.name, 'guru', 'Tambah Presentasi', `Menambahkan presentasi Google Slides "${title}".`);
    saveDb(db);
    res.status(201).json({ presentation: item });
  });

  app.patch('/api/presentations/:id', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const item = db.presentations.find((p) => p.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Presentasi tidak ditemukan.' });
      return;
    }
    if (req.body?.title) item.title = String(req.body.title).trim();
    if (req.body?.description !== undefined) item.description = String(req.body.description).trim();
    if (req.body?.order !== undefined) item.order = Number(req.body.order) || item.order;
    saveDb(db);
    res.json({ presentation: item });
  });

  app.delete('/api/presentations/:id', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const item = db.presentations.find((p) => p.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Presentasi tidak ditemukan.' });
      return;
    }
    if (item.fileUrl) {
      const fname = path.basename(item.fileUrl);
      const resolved = path.resolve(UPLOADS_DIR, fname);
      if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
        fs.unlinkSync(resolved);
      }
    }
    db.presentations = db.presentations.filter((p) => p.id !== req.params.id);
    appendLog(db, req.user!.name, 'guru', 'Hapus Presentasi', `Menghapus presentasi "${item.title}".`);
    saveDb(db);
    res.json({ ok: true });
  });

  // Safe file serving for uploaded presentations (path traversal guarded)
  app.get('/api/presentations/file/:fileName', (req, res) => {
    const safeName = path.basename(req.params.fileName || '');
    const resolved = path.resolve(UPLOADS_DIR, safeName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Berkas presentasi tidak ditemukan.' });
      return;
    }
    res.sendFile(resolved);
  });

  // LKPD Kelompok
  app.get('/api/lkpd', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    if (req.user!.role === 'guru') {
      res.json({ lkpds: db.lkpds });
    } else {
      const mine = db.lkpds.filter((l) => l.groupId === req.user!.groupId);
      res.json({ lkpds: mine });
    }
  });

  app.post('/api/lkpd', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const targetGroupId = req.user!.role === 'guru' ? String(req.body?.groupId || '') : req.user!.groupId || '';
    const group = db.groups.find((g) => g.id === targetGroupId);
    if (!group) {
      res.status(404).json({ error: 'Kelompok tidak ditemukan.' });
      return;
    }
    const existing = db.lkpds.find((l) => l.groupId === group.id);
    if (existing && existing.status === 'submitted' && !existing.allowEditAfterSubmit && req.user!.role !== 'guru') {
      res.status(403).json({ error: 'LKPD sudah dikunci oleh guru dan tidak dapat diubah lagi.' });
      return;
    }

    const mode = req.body?.mode === 'submit' ? 'submitted' : 'draft';
    const judulPermasalahan = String(req.body?.judulPermasalahan || '').trim();
    const identifikasiMasalah = String(req.body?.identifikasiMasalah || '').trim();
    const analisisKasus = String(req.body?.analisisKasus || '').trim();
    const identifikasiAhliWaris = String(req.body?.identifikasiAhliWaris || '').trim();
    const perhitunganPembagian = String(req.body?.perhitunganPembagian || '').trim();
    const analisisKeadilan = String(req.body?.analisisKeadilan || '').trim();
    const berpikirKomputasional = String(req.body?.berpikirKomputasional || '').trim();
    const kesimpulan = String(req.body?.kesimpulan || '').trim();
    const refleksiKelompok = String(req.body?.refleksiKelompok || '').trim();

    if (mode === 'submitted' && (!judulPermasalahan || !identifikasiMasalah || !perhitunganPembagian)) {
      res.status(400).json({
        error: 'Lengkapi minimal Judul Permasalahan, Identifikasi Masalah, dan Perhitungan Pembagian sebelum mengirim LKPD.',
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const actionText = mode === 'submitted' ? 'Mengirim LKPD kelompok' : 'Menyimpan draf LKPD';

    if (existing) {
      existing.judulPermasalahan = judulPermasalahan;
      existing.identifikasiMasalah = identifikasiMasalah;
      existing.analisisKasus = analisisKasus;
      existing.identifikasiAhliWaris = identifikasiAhliWaris;
      existing.perhitunganPembagian = perhitunganPembagian;
      existing.analisisKeadilan = analisisKeadilan;
      existing.berpikirKomputasional = berpikirKomputasional;
      existing.kesimpulan = kesimpulan;
      existing.refleksiKelompok = refleksiKelompok;
      existing.attachmentName = String(req.body?.attachmentName || existing.attachmentName || '').trim() || undefined;
      existing.attachmentNote = String(req.body?.attachmentNote || existing.attachmentNote || '').trim() || undefined;
      existing.members = group.members.map((m) => m.name);
      existing.status = mode === 'submitted' ? 'submitted' : existing.status === 'submitted' ? 'submitted' : 'draft';
      existing.updatedAt = nowIso;
      if (mode === 'submitted') existing.submittedAt = nowIso;
      existing.history.push({ timestamp: nowIso, actor: req.user!.name, action: actionText });
      appendLog(db, req.user!.name, req.user!.role, mode === 'submitted' ? 'Kirim LKPD' : 'Simpan Draf LKPD', `${group.name}: ${judulPermasalahan || 'Pembaruan LKPD'}`);
      saveDb(db);
      res.json({ lkpd: existing });
    } else {
      const created = {
        id: `lkpd-${Date.now()}`,
        groupId: group.id,
        groupName: group.name,
        kelas: group.kelas,
        leaderName: group.leaderName,
        members: group.members.map((m) => m.name),
        judulPermasalahan,
        identifikasiMasalah,
        analisisKasus,
        identifikasiAhliWaris,
        perhitunganPembagian,
        analisisKeadilan,
        berpikirKomputasional,
        kesimpulan,
        refleksiKelompok,
        attachmentName: String(req.body?.attachmentName || '').trim() || undefined,
        attachmentNote: String(req.body?.attachmentNote || '').trim() || undefined,
        status: mode as 'draft' | 'submitted',
        allowEditAfterSubmit: true,
        teacherFeedback: '',
        updatedAt: nowIso,
        submittedAt: mode === 'submitted' ? nowIso : undefined,
        history: [{ timestamp: nowIso, actor: req.user!.name, action: actionText }],
      };
      db.lkpds.push(created);
      appendLog(db, req.user!.name, req.user!.role, mode === 'submitted' ? 'Kirim LKPD' : 'Simpan Draf LKPD', `${group.name}`);
      saveDb(db);
      res.status(201).json({ lkpd: created });
    }
  });

  app.patch('/api/lkpd/:id/feedback', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const lkpd = db.lkpds.find((l) => l.id === req.params.id);
    if (!lkpd) {
      res.status(404).json({ error: 'LKPD tidak ditemukan.' });
      return;
    }
    lkpd.teacherFeedback = String(req.body?.teacherFeedback ?? lkpd.teacherFeedback);
    if (typeof req.body?.allowEditAfterSubmit === 'boolean') {
      lkpd.allowEditAfterSubmit = req.body.allowEditAfterSubmit;
    }
    lkpd.status = 'reviewed';
    lkpd.history.push({
      timestamp: new Date().toISOString(),
      actor: req.user!.name,
      action: 'Memberikan umpan balik guru',
    });
    appendLog(db, req.user!.name, 'guru', 'Umpan Balik LKPD', `Memberikan catatan untuk ${lkpd.groupName}.`);
    saveDb(db);
    res.json({ lkpd });
  });

  // Calculator History
  app.get('/api/calculator/history', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    if (req.user!.role === 'guru') {
      res.json({ history: db.calculatorHistory });
    } else {
      res.json({
        history: db.calculatorHistory.filter(
          (h) => h.groupName === req.user!.groupName || h.savedBy === req.user!.name
        ),
      });
    }
  });

  app.post('/api/calculator/history', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const entry = {
      id: `calc-${Date.now()}`,
      savedBy: req.user!.name,
      role: req.user!.role,
      groupName: req.user!.groupName,
      caseLabel: String(req.body?.caseLabel || 'Simulasi Kalkulator Waris').trim(),
      netEstate: Number(req.body?.netEstate) || 0,
      heirSummary: String(req.body?.heirSummary || '').trim(),
      statusNote: String(req.body?.statusNote || 'Normal').trim(),
      createdAt: new Date().toISOString(),
    };
    db.calculatorHistory.unshift(entry);
    appendLog(db, req.user!.name, req.user!.role, 'Simulasi Waris', `Menyimpan perhitungan "${entry.caseLabel}".`);
    saveDb(db);
    res.status(201).json({ entry });
  });

  // Quiz
  app.get('/api/quiz/results', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    if (req.user!.role === 'guru') {
      res.json({ results: db.quizResults });
    } else {
      res.json({
        results: db.quizResults.filter(
          (r) => r.studentId === req.user!.id || r.studentName.toLowerCase() === req.user!.name.toLowerCase()
        ),
      });
    }
  });

  app.post('/api/quiz/submit', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const answers = (req.body?.answers && typeof req.body.answers === 'object' ? req.body.answers : {}) as Record<number, string>;
    const durationSec = Math.max(1, Number(req.body?.durationSec) || 60);

    // Server-side authoritative grading
    const graded = gradeQuiz(QUIZ_QUESTIONS, answers);
    const result = {
      id: `qr-${Date.now()}`,
      studentId: req.user!.id,
      studentName: req.user!.name,
      kelas: req.user!.kelas || 'XII',
      groupId: req.user!.groupId || 'guru-preview',
      groupName: req.user!.groupName || 'Uji Coba Guru',
      answers,
      ...graded,
      durationSec,
      submittedAt: new Date().toISOString(),
    };

    // Replace previous attempt by same student if exists, or push new
    const existingIdx = db.quizResults.findIndex(
      (r) => r.studentId === req.user!.id || r.studentName.toLowerCase() === req.user!.name.toLowerCase()
    );
    if (existingIdx >= 0) {
      db.quizResults[existingIdx] = result;
    } else {
      db.quizResults.unshift(result);
    }

    appendLog(
      db,
      req.user!.name,
      req.user!.role,
      'Selesai Kuis',
      `Skor ${graded.score} (${graded.correctCount}/${graded.totalQuestions} benar · ${graded.passed ? 'Tuntas' : 'Perlu Penguatan'}).`
    );
    saveDb(db);
    res.status(201).json({ result });
  });

  // Group Assessments (Teacher writes, Student reads own group ONLY)
  app.get('/api/assessments', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    if (req.user!.role === 'guru') {
      res.json({ assessments: db.assessments });
    } else {
      res.json({ assessments: db.assessments.filter((a) => a.groupId === req.user!.groupId) });
    }
  });

  app.post('/api/assessments', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const groupId = String(req.body?.groupId || '');
    const group = db.groups.find((g) => g.id === groupId);
    if (!group) {
      res.status(404).json({ error: 'Kelompok tidak ditemukan.' });
      return;
    }
    const scores = req.body?.scores;
    if (!scores || typeof scores !== 'object') {
      res.status(400).json({ error: 'Nilai rubrik tidak valid.' });
      return;
    }
    const summary = calculateRubricSummary(scores);
    const teacherNotes = String(req.body?.teacherNotes || '').trim();
    const individualBonuses = Array.isArray(req.body?.individualBonuses)
      ? req.body.individualBonuses
          .filter((b: { studentName?: string }) => b && b.studentName)
          .map((b: { studentName: string; bonusScore?: number; note?: string }) => ({
            studentName: String(b.studentName).trim(),
            bonusScore: Number(b.bonusScore) || 0,
            note: String(b.note || '').trim(),
          }))
      : [];

    const existing = db.assessments.find((a) => a.groupId === groupId);
    const record = {
      id: existing ? existing.id : `asm-${Date.now()}`,
      groupId: group.id,
      groupName: group.name,
      scores: {
        pemahamanMateri: Math.min(4, Math.max(1, Number(scores.pemahamanMateri) || 1)),
        ketepatanAhliWaris: Math.min(4, Math.max(1, Number(scores.ketepatanAhliWaris) || 1)),
        ketepatanPerhitungan: Math.min(4, Math.max(1, Number(scores.ketepatanPerhitungan) || 1)),
        berpikirKomputasional: Math.min(4, Math.max(1, Number(scores.berpikirKomputasional) || 1)),
        kerjaSamaKelompok: Math.min(4, Math.max(1, Number(scores.kerjaSamaKelompok) || 1)),
        komunikasiPresentasi: Math.min(4, Math.max(1, Number(scores.komunikasiPresentasi) || 1)),
        sikapAmanah: Math.min(4, Math.max(1, Number(scores.sikapAmanah) || 1)),
      },
      totalScore: summary.totalScore,
      finalScore: summary.finalScore,
      predicate: summary.predicate,
      teacherNotes,
      individualBonuses,
      gradedBy: req.user!.name,
      gradedAt: new Date().toISOString(),
    };

    if (existing) {
      const idx = db.assessments.findIndex((a) => a.groupId === groupId);
      db.assessments[idx] = record;
    } else {
      db.assessments.push(record);
    }

    appendLog(db, req.user!.name, 'guru', 'Penilaian Kelompok', `Menilai ${group.name}: Skor ${summary.finalScore} (${summary.predicate}).`);
    saveDb(db);
    res.json({ assessment: record });
  });

  // Reflections
  app.get('/api/reflections', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    if (req.user!.role === 'guru') {
      res.json({ reflections: db.reflections });
    } else {
      res.json({
        reflections: db.reflections.filter(
          (r) => r.studentId === req.user!.id || r.studentName.toLowerCase() === req.user!.name.toLowerCase()
        ),
      });
    }
  });

  app.post('/api/reflections', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const q1Penting = String(req.body?.q1Penting || '').trim();
    const q2Keadilan = String(req.body?.q2Keadilan || '').trim();
    const q3Tantangan = String(req.body?.q3Tantangan || '').trim();
    const q4KerjaSama = String(req.body?.q4KerjaSama || '').trim();
    const q5TeknologiKka = String(req.body?.q5TeknologiKka || '').trim();
    const q6Karakter = String(req.body?.q6Karakter || '').trim();

    if (!q1Penting || !q2Keadilan || !q6Karakter) {
      res.status(400).json({ error: 'Isi minimal pertanyaan refleksi 1, 2, dan 6 sebelum mengirim.' });
      return;
    }

    const record = {
      id: `ref-${Date.now()}`,
      studentId: req.user!.id,
      studentName: req.user!.name,
      kelas: req.user!.kelas || 'XII',
      groupId: req.user!.groupId || 'individu',
      groupName: req.user!.groupName || 'Individu',
      q1Penting,
      q2Keadilan,
      q3Tantangan,
      q4KerjaSama,
      q5TeknologiKka,
      q6Karakter,
      submittedAt: new Date().toISOString(),
    };

    const existingIdx = db.reflections.findIndex(
      (r) => r.studentId === req.user!.id || r.studentName.toLowerCase() === req.user!.name.toLowerCase()
    );
    if (existingIdx >= 0) {
      db.reflections[existingIdx] = record;
    } else {
      db.reflections.unshift(record);
    }

    appendLog(db, req.user!.name, req.user!.role, 'Kirim Refleksi', `${req.user!.name} mengirimkan refleksi pembelajaran.`);
    saveDb(db);
    res.status(201).json({ reflection: record });
  });

  // Announcements
  app.get('/api/announcements', requireAuth, (_req, res) => {
    const db = loadDb();
    res.json({ announcements: db.announcements });
  });

  app.post('/api/announcements', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const title = String(req.body?.title || '').trim();
    const content = String(req.body?.content || '').trim();
    const date = String(req.body?.date || new Date().toISOString().slice(0, 10)).trim();
    const priority = (['tinggi', 'normal', 'info'].includes(req.body?.priority) ? req.body.priority : 'normal') as
      | 'tinggi'
      | 'normal'
      | 'info';

    if (title.length < 3 || content.length < 5) {
      res.status(400).json({ error: 'Judul dan isi pengumuman wajib diisi.' });
      return;
    }

    const item = {
      id: `ann-${Date.now()}`,
      title,
      content,
      date,
      priority,
      author: req.user!.name,
      createdAt: new Date().toISOString(),
    };
    db.announcements.unshift(item);
    appendLog(db, req.user!.name, 'guru', 'Pengumuman Baru', title);
    saveDb(db);
    res.status(201).json({ announcement: item });
  });

  app.put('/api/announcements/:id', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const item = db.announcements.find((a) => a.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Pengumuman tidak ditemukan.' });
      return;
    }
    if (req.body?.title) item.title = String(req.body.title).trim();
    if (req.body?.content) item.content = String(req.body.content).trim();
    if (req.body?.date) item.date = String(req.body.date).trim();
    if (['tinggi', 'normal', 'info'].includes(req.body?.priority)) item.priority = req.body.priority;
    saveDb(db);
    res.json({ announcement: item });
  });

  app.delete('/api/announcements/:id', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    db.announcements = db.announcements.filter((a) => a.id !== req.params.id);
    saveDb(db);
    res.json({ ok: true });
  });

  // Dashboard Summary (Role-aware real computed metrics)
  app.get('/api/dashboard/overview', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const totalStudents = db.groups.reduce((s, g) => s + g.members.length, 0);
    const totalGroups = db.groups.length;
    const submittedLkpds = db.lkpds.filter((l) => l.status === 'submitted' || l.status === 'reviewed');
    const studentsWithLkpd = submittedLkpds.reduce((s, l) => {
      const grp = db.groups.find((g) => g.id === l.groupId);
      return s + (grp ? grp.members.length : l.members.length);
    }, 0);
    const avgQuizScore =
      db.quizResults.length > 0
        ? Math.round(db.quizResults.reduce((s, r) => s + r.score, 0) / db.quizResults.length)
        : 0;
    const gradedGroupsCount = db.assessments.length;
    const reflectionCount = db.reflections.length;

    const overallProgress =
      totalStudents > 0
        ? Math.min(
            100,
            Math.round(
              ((studentsWithLkpd / totalStudents) * 35 +
                (db.quizResults.length / totalStudents) * 35 +
                (reflectionCount / totalStudents) * 15 +
                (totalGroups > 0 ? (gradedGroupsCount / totalGroups) * 15 : 0))
            )
          )
        : 0;

    if (req.user!.role === 'guru') {
      res.json({
        stats: {
          totalStudents,
          totalGroups,
          studentsWithLkpd,
          submittedLkpdGroups: submittedLkpds.length,
          avgQuizScore,
          gradedGroupsCount,
          reflectionCount,
          overallProgress,
          quizParticipants: db.quizResults.length,
        },
        timer: { ...db.timer, serverNow: Date.now() },
        groups: db.groups.map((g) => ({
          id: g.id,
          name: g.name,
          kelas: g.kelas,
          leaderName: g.leaderName,
          memberCount: g.members.length,
          lkpdStatus: db.lkpds.find((l) => l.groupId === g.id)?.status || 'belum',
          assessmentScore: db.assessments.find((a) => a.groupId === g.id)?.finalScore ?? null,
        })),
        quizResults: db.quizResults,
        assessments: db.assessments,
        announcements: db.announcements,
        activityLogs: db.activityLogs.slice(0, 12),
        sheetsConfig: db.sheetsConfig,
      });
    } else {
      const myGroup = db.groups.find((g) => g.id === req.user!.groupId) || null;
      const myLkpd = db.lkpds.find((l) => l.groupId === req.user!.groupId) || null;
      const myQuiz =
        db.quizResults.find(
          (r) => r.studentId === req.user!.id || r.studentName.toLowerCase() === req.user!.name.toLowerCase()
        ) || null;
      const myAssessment = db.assessments.find((a) => a.groupId === req.user!.groupId) || null;
      const myReflection =
        db.reflections.find(
          (r) => r.studentId === req.user!.id || r.studentName.toLowerCase() === req.user!.name.toLowerCase()
        ) || null;

      let studentProgress = 20; // bergabung kelompok
      if (myLkpd && myLkpd.status !== 'draft') studentProgress += 30;
      else if (myLkpd) studentProgress += 15;
      if (myQuiz) studentProgress += 30;
      if (myReflection) studentProgress += 20;

      res.json({
        timer: { ...db.timer, serverNow: Date.now() },
        myGroup,
        myLkpdStatus: myLkpd ? myLkpd.status : 'belum',
        myQuiz,
        myAssessment,
        myReflection,
        studentProgress,
        announcements: db.announcements,
        presentationCount: db.presentations.length,
      });
    }
  });

  // Comprehensive Teacher Reports
  app.get('/api/reports/summary', requireTeacher, (_req, res) => {
    const db = loadDb();
    const allStudents = db.groups.flatMap((g) =>
      g.members.map((m) => {
        const lkpd = db.lkpds.find((l) => l.groupId === g.id);
        const quiz = db.quizResults.find((r) => r.studentId === m.id || r.studentName.toLowerCase() === m.name.toLowerCase());
        const assessment = db.assessments.find((a) => a.groupId === g.id);
        const reflection = db.reflections.find((r) => r.studentId === m.id || r.studentName.toLowerCase() === m.name.toLowerCase());
        let progress = 20;
        if (lkpd && lkpd.status !== 'draft') progress += 30;
        if (quiz) progress += 30;
        if (reflection) progress += 20;
        return {
          id: m.id,
          name: m.name,
          kelas: m.kelas,
          groupId: g.id,
          groupName: g.name,
          role: m.role,
          lkpdStatus: lkpd ? lkpd.status : 'belum',
          quizScore: quiz ? quiz.score : null,
          quizPassed: quiz ? quiz.passed : null,
          groupScore: assessment ? assessment.finalScore : null,
          groupPredicate: assessment ? assessment.predicate : null,
          reflectionDone: Boolean(reflection),
          progress,
        };
      })
    );

    const scores = db.quizResults.map((r) => r.score);
    const quizStats = {
      count: scores.length,
      highest: scores.length ? Math.max(...scores) : 0,
      lowest: scores.length ? Math.min(...scores) : 0,
      average: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0,
      passRate: scores.length
        ? Math.round((db.quizResults.filter((r) => r.passed).length / scores.length) * 100)
        : 0,
    };

    res.json({
      students: allStudents,
      groups: db.groups,
      lkpds: db.lkpds,
      quizResults: db.quizResults,
      quizStats,
      assessments: db.assessments,
      reflections: db.reflections,
      sheetsConfig: db.sheetsConfig,
    });
  });

  // Google Sheets Settings & Integration (Teacher ONLY, SSRF-safe)
  app.get('/api/settings/sheets', requireTeacher, (_req, res) => {
    const db = loadDb();
    let codeGs = '';
    const codeGsPath = path.resolve(process.cwd(), 'google-apps-script', 'Code.gs');
    if (fs.existsSync(codeGsPath)) {
      codeGs = fs.readFileSync(codeGsPath, 'utf-8');
    }
    res.json({ sheetsConfig: db.sheetsConfig, codeGs });
  });

  app.post('/api/settings/sheets', requireTeacher, (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const webAppUrl = String(req.body?.webAppUrl || '').trim();
    const spreadsheetId = String(req.body?.spreadsheetId || '').trim();

    if (webAppUrl) {
      const check = validateGoogleAppsScriptUrl(webAppUrl);
      if (!check.ok) {
        res.status(400).json({ error: check.error });
        return;
      }
      db.sheetsConfig.webAppUrl = check.normalized!;
    } else {
      db.sheetsConfig.webAppUrl = '';
      db.sheetsConfig.lastTestStatus = 'unconfigured';
      db.sheetsConfig.lastTestMessage = 'URL Google Apps Script dikosongkan.';
    }
    db.sheetsConfig.spreadsheetId = spreadsheetId;
    appendLog(db, req.user!.name, 'guru', 'Pengaturan Sheets', 'Memperbarui konfigurasi URL Google Apps Script.');
    saveDb(db);
    res.json({ sheetsConfig: db.sheetsConfig });
  });

  app.post('/api/sheets/test', requireTeacher, async (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const targetUrl = String(req.body?.webAppUrl || db.sheetsConfig.webAppUrl || '').trim();
    const spreadsheetId = String(req.body?.spreadsheetId || db.sheetsConfig.spreadsheetId || '').trim();
    const check = validateGoogleAppsScriptUrl(targetUrl);
    if (!check.ok) {
      res.status(400).json({ error: check.error });
      return;
    }

    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 12000);
      const response = await fetch(check.normalized!, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'ping', spreadsheetId }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const text = await response.text();
      let parsed: { ok?: boolean; message?: string; error?: string; database?: unknown } = {};
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error('Respons Apps Script bukan JSON valid. Pastikan Web App di-deploy dengan akses "Anyone".');
      }
      if (!response.ok || !parsed.ok) {
        throw new Error(parsed.error || `Apps Script mengembalikan status ${response.status}.`);
      }

      db.sheetsConfig.webAppUrl = check.normalized!;
      db.sheetsConfig.spreadsheetId = spreadsheetId;
      db.sheetsConfig.lastTestStatus = 'connected';
      db.sheetsConfig.lastTestMessage = parsed.message || 'Koneksi Google Sheets berhasil.';
      saveDb(db);
      res.json({ ok: true, sheetsConfig: db.sheetsConfig, detail: parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal terhubung ke Google Apps Script.';
      db.sheetsConfig.lastTestStatus = 'error';
      db.sheetsConfig.lastTestMessage = message;
      saveDb(db);
      res.status(502).json({ ok: false, error: message, sheetsConfig: db.sheetsConfig });
    }
  });

  app.post('/api/sheets/sync', requireTeacher, async (req: AuthenticatedRequest, res) => {
    const db = loadDb();
    const check = validateGoogleAppsScriptUrl(db.sheetsConfig.webAppUrl);
    if (!check.ok) {
      res.status(400).json({ error: check.error });
      return;
    }

    try {
      const payload = buildSheetsSyncPayload(db);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      const response = await fetch(check.normalized!, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'syncAll',
          spreadsheetId: db.sheetsConfig.spreadsheetId,
          data: payload,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      const text = await response.text();
      let parsed: { ok?: boolean; message?: string; error?: string; syncedSheets?: number } = {};
      try {
        parsed = JSON.parse(text);
      } catch {
        throw new Error('Respons sinkronisasi Apps Script bukan JSON valid.');
      }
      if (!response.ok || !parsed.ok) {
        throw new Error(parsed.error || 'Sinkronisasi Google Sheets gagal.');
      }

      db.sheetsConfig.lastSyncedAt = new Date().toISOString();
      db.sheetsConfig.lastTestStatus = 'connected';
      db.sheetsConfig.lastTestMessage = parsed.message || 'Sinkronisasi 17 sheet berhasil.';
      appendLog(db, req.user!.name, 'guru', 'Sinkronisasi Sheets', db.sheetsConfig.lastTestMessage);
      saveDb(db);
      res.json({ ok: true, sheetsConfig: db.sheetsConfig, detail: parsed });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal menyinkronkan data ke Google Sheets.';
      db.sheetsConfig.lastTestStatus = 'error';
      db.sheetsConfig.lastTestMessage = message;
      saveDb(db);
      res.status(502).json({ ok: false, error: message, sheetsConfig: db.sheetsConfig });
    }
  });

  // Vite dev middleware or production static serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Mawaris Learning Portal server listening on http://localhost:${PORT}`);
  });
}

startServer();

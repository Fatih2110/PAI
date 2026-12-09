import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Clock,
  GraduationCap,
  Lock,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { apiRequest, setAuthToken } from '../api/client';
import { AuthUser } from '../types/portal';

interface AuthStatusResponse {
  teacherSetupRequired: boolean;
  teachers: { username: string; name: string; title: string }[];
  publicGroups: { id: string; name: string; kelas: string; memberCount: number }[];
}

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

const KELAS_OPTIONS = ['XII IPA 1', 'XII IPA 2', 'XII IPA 3', 'XII IPS 1', 'XII IPS 2', 'XII Keagamaan'];

export const AuthScreen: React.FC<AuthScreenProps> = ({ onAuthenticated, onNotify }) => {
  const [roleTab, setRoleTab] = useState<'siswa' | 'guru'>('siswa');
  const [status, setStatus] = useState<AuthStatusResponse | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Teacher fields
  const [teacherUsername, setTeacherUsername] = useState('muliayawan');
  const [teacherPassword, setTeacherPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Student fields
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('XII IPA 1');
  const [groupMode, setGroupMode] = useState<'join' | 'create'>('join');
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [newGroupName, setNewGroupName] = useState('');

  useEffect(() => {
    let active = true;
    apiRequest<AuthStatusResponse>('/api/auth/status')
      .then((res) => {
        if (!active) return;
        setStatus(res);
        if (res.teachers.length > 0) setTeacherUsername(res.teachers[0].username);
        if (res.publicGroups.length > 0) setSelectedGroupId(res.publicGroups[0].id);
      })
      .catch(() => {
        if (active) setErrorMsg('Gagal memuat status portal. Periksa koneksi server.');
      })
      .finally(() => {
        if (active) setLoadingStatus(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (status?.teacherSetupRequired) {
      if (teacherPassword.length < 6) {
        setErrorMsg('Kata sandi akun guru minimal 6 karakter.');
        return;
      }
      if (teacherPassword !== confirmPassword) {
        setErrorMsg('Konfirmasi kata sandi tidak cocok.');
        return;
      }
    } else if (!teacherPassword) {
      setErrorMsg('Masukkan kata sandi guru.');
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = status?.teacherSetupRequired ? '/api/auth/teacher-setup' : '/api/auth/teacher-login';
      const res = await apiRequest<{ token: string; user: AuthUser }>(endpoint, {
        method: 'POST',
        body: { username: teacherUsername, password: teacherPassword },
      });
      setAuthToken(res.token);
      onNotify('success', `Selamat datang, ${res.user.name}`);
      onAuthenticated(res.user);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal masuk sebagai guru.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (studentName.trim().length < 2) {
      setErrorMsg('Masukkan nama lengkap siswa (minimal 2 karakter).');
      return;
    }
    if (groupMode === 'create' && newGroupName.trim().length < 3) {
      setErrorMsg('Masukkan nama kelompok baru (minimal 3 karakter).');
      return;
    }
    if (groupMode === 'join' && !selectedGroupId) {
      setErrorMsg('Pilih kelompok yang tersedia atau buat kelompok baru.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ token: string; user: AuthUser }>('/api/auth/student-login', {
        method: 'POST',
        body: {
          name: studentName.trim(),
          kelas: studentClass,
          groupMode,
          groupId: groupMode === 'join' ? selectedGroupId : undefined,
          newGroupName: groupMode === 'create' ? newGroupName.trim() : undefined,
        },
      });
      setAuthToken(res.token);
      onNotify(
        'success',
        `Selamat datang, ${res.user.name} (${res.user.isLeader ? 'Ketua' : 'Anggota'} ${res.user.groupName})`
      );
      onAuthenticated(res.user);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal masuk sebagai siswa.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] dark:bg-slate-950 flex flex-col">
      {/* Clean 3-Zone Top Header */}
      <header className="w-full bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0F2854] to-[#155EEF] text-white flex items-center justify-center font-extrabold text-lg shadow-sm">
              M
            </div>
            <span className="font-extrabold text-lg tracking-tight text-[#0F2854] dark:text-white whitespace-nowrap">
              MAWARIS <span className="font-medium text-[#155EEF] dark:text-blue-400">LEARNING PORTAL</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
            <span>PAI-BP Kelas XII · Fase F</span>
            <span aria-hidden="true">·</span>
            <span>Bab 9 Mawaris & Keadilan Keluarga</span>
            <span aria-hidden="true">·</span>
            <span>STEAM-R & KKA</span>
          </div>

          <div className="text-xs font-semibold text-[#0E6B4E] dark:text-emerald-400 whitespace-nowrap shrink-0">
            SMA Pesantren Terpadu Hayatan Thayyibah
          </div>
        </div>
      </header>

      {/* Main Split Portal Entry */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Academic Showcase Panel */}
        <section className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#0B2545] via-[#0F2854] to-[#155EEF] text-white p-8 lg:p-10 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-xs font-semibold tracking-wider text-amber-300">
              Interactive Islamic Learning · Mawaris and Family Justice
            </p>
            <h1 className="mt-4 text-3xl lg:text-4xl font-extrabold leading-tight max-w-xl" style={{ textWrap: 'balance' }}>
              Belajar Mawaris dengan Ilmu, Menjaga Keluarga dengan Amanah.
            </h1>
            <p className="mt-4 text-blue-100 text-base leading-relaxed max-w-xl">
              Portal pembelajaran kolaboratif PAI-BP kelas XII yang memadukan pendalaman dalil Al-Qur&apos;an, simulasi
              Kalkulator Waris Faraid, LKPD kelompok, serta pendekatan Koding dan Kecerdasan Artifisial (KKA).
            </p>

            {/* Arabic Calligraphic Highlight */}
            <div className="mt-8 p-6 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15">
              <p className="font-arabic text-2xl lg:text-3xl text-amber-200 text-right leading-loose">
                لِلرِّجَالِ نَصِيبٌ مِّمَّا تَرَكَ الْوَالِدَانِ وَالْأَقْرَبُونَ وَلِلنِّسَاءِ نَصِيبٌ مِّمَّا تَرَكَ الْوَالِدَانِ وَالْأَقْرَبُونَ
              </p>
              <p className="mt-2 text-xs text-blue-100">
                QS. An-Nisa: 7 · Jaminan hak waris yang adil dan pasti bagi laki-laki maupun perempuan.
              </p>
            </div>
          </div>

          {/* Academic Metadata Grid */}
          <div className="relative z-10 mt-8 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <div className="flex items-center gap-2 text-blue-200 text-xs">
                <BookOpen className="w-4 h-4 text-amber-300" />
                <span>Pengampu PAI-BP</span>
              </div>
              <p className="mt-1 font-semibold text-white">Muliayawan Gumilar, M.Pd.</p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-blue-200 text-xs">
                <GraduationCap className="w-4 h-4 text-amber-300" />
                <span>Pengampu KKA</span>
              </div>
              <p className="mt-1 font-semibold text-white">Muhammad Ridwan Saputra, S.Kom.</p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-blue-200 text-xs">
                <Clock className="w-4 h-4 text-amber-300" />
                <span>Durasi Sesi</span>
              </div>
              <p className="mt-1 font-semibold text-white">50 Menit · 5 Tahapan</p>
            </div>
          </div>
        </section>

        {/* Right Role Login Card */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-7 lg:p-8 flex flex-col justify-between shadow-xs">
          <div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Masuk ke Portal Belajar</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Pilih peran Anda untuk mengakses ruang pembelajaran dan data kelompok.
            </p>

            {/* Role Segmented Switch */}
            <div
              role="tablist"
              aria-label="Pilih peran pengguna"
              className="mt-6 grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl"
            >
              <button
                type="button"
                role="tab"
                aria-selected={roleTab === 'siswa'}
                onClick={() => {
                  setRoleTab('siswa');
                  setErrorMsg('');
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  roleTab === 'siswa'
                    ? 'bg-[#155EEF] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Users className="w-4 h-4" />
                Masuk Siswa
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={roleTab === 'guru'}
                onClick={() => {
                  setRoleTab('guru');
                  setErrorMsg('');
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  roleTab === 'guru'
                    ? 'bg-[#0F2854] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <GraduationCap className="w-4 h-4" />
                Masuk Guru
              </button>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-200 text-sm"
              >
                {errorMsg}
              </div>
            )}

            {loadingStatus ? (
              <div className="mt-6 space-y-4 animate-pulse">
                <div className="h-11 bg-slate-100 dark:bg-slate-800 rounded-xl" />
                <div className="h-11 bg-slate-100 dark:bg-slate-800 rounded-xl" />
                <div className="h-11 bg-slate-100 dark:bg-slate-800 rounded-xl" />
              </div>
            ) : roleTab === 'siswa' ? (
              <form onSubmit={handleStudentSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="student-name" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Nama Lengkap Siswa
                  </label>
                  <input
                    id="student-name"
                    type="text"
                    required
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    placeholder="Contoh: Ahmad Fauzan"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
                  />
                </div>

                <div>
                  <label htmlFor="student-class" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Kelas
                  </label>
                  <select
                    id="student-class"
                    value={studentClass}
                    onChange={(e) => setStudentClass(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
                  >
                    {KELAS_OPTIONS.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Kelompok Belajar
                  </span>
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <button
                      type="button"
                      onClick={() => setGroupMode('join')}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors ${
                        groupMode === 'join'
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-[#155EEF] text-[#155EEF] dark:text-blue-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      Pilih Kelompok Tersedia
                    </button>
                    <button
                      type="button"
                      onClick={() => setGroupMode('create')}
                      className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors flex items-center justify-center gap-1.5 ${
                        groupMode === 'create'
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border-[#0E6B4E] text-[#0E6B4E] dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Buat Kelompok Baru
                    </button>
                  </div>

                  {groupMode === 'join' ? (
                    <select
                      aria-label="Pilih kelompok yang tersedia"
                      value={selectedGroupId}
                      onChange={(e) => setSelectedGroupId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
                    >
                      {(status?.publicGroups || []).map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.kelas} · {g.memberCount} anggota)
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div>
                      <input
                        aria-label="Nama kelompok baru"
                        type="text"
                        value={newGroupName}
                        onChange={(e) => setNewGroupName(e.target.value)}
                        placeholder="Contoh: Kelompok 4 — Al-Ihsan"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0E6B4E]"
                      />
                      <p className="mt-1.5 text-xs text-[#0E6B4E] dark:text-emerald-400">
                        Siswa pertama yang membuat kelompok otomatis menjadi Ketua Kelompok.
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Memproses...' : 'Masuk ke Dashboard Siswa'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={handleTeacherSubmit} className="mt-6 space-y-4">
                {status?.teacherSetupRequired && (
                  <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs leading-relaxed">
                    <p className="font-semibold flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5" /> Aktivasi Akun Guru Pertama Kali
                    </p>
                    <p className="mt-1">
                      Tetapkan kata sandi guru untuk mengamankan Dashboard Guru. Kata sandi akan dienkripsi (scrypt) di
                      server.
                    </p>
                  </div>
                )}

                <div>
                  <label htmlFor="teacher-username" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Username Guru
                  </label>
                  <select
                    id="teacher-username"
                    value={teacherUsername}
                    onChange={(e) => setTeacherUsername(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2854]"
                  >
                    {(status?.teachers || []).map((t) => (
                      <option key={t.username} value={t.username}>
                        {t.username} — {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="teacher-password" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    {status?.teacherSetupRequired ? 'Buat Kata Sandi Guru (min. 6 karakter)' : 'Kata Sandi Guru'}
                  </label>
                  <input
                    id="teacher-password"
                    type="password"
                    required
                    autoComplete={status?.teacherSetupRequired ? 'new-password' : 'current-password'}
                    value={teacherPassword}
                    onChange={(e) => setTeacherPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2854]"
                  />
                </div>

                {status?.teacherSetupRequired && (
                  <div>
                    <label
                      htmlFor="teacher-password-confirm"
                      className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5"
                    >
                      Konfirmasi Kata Sandi Guru
                    </label>
                    <input
                      id="teacher-password-confirm"
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi kata sandi"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F2854]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl bg-[#0F2854] hover:bg-[#155EEF] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                >
                  {submitting
                    ? 'Memverifikasi...'
                    : status?.teacherSetupRequired
                      ? 'Simpan Kata Sandi & Masuk Dashboard Guru'
                      : 'Masuk ke Dashboard Guru'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-[#0E6B4E] shrink-0" />
            <span>Hak akses guru dan siswa terpisah. Data tersimpan di server & siap sinkron ke Google Sheets.</span>
          </div>
        </section>
      </main>

      <footer className="py-4 px-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <span>© 2026 Mawaris Learning Portal · SMA Pesantren Terpadu Hayatan Thayyibah, Sukabumi</span>
          <span>PAI-BP Kelas XII · Bab 9 Mawaris dan Keadilan dalam Keluarga</span>
        </div>
      </footer>
    </div>
  );
};

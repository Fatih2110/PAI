import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  Copy,
  Database,
  Download,
  RefreshCw,
  Save,
  ShieldCheck,
  Wifi,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { SheetsConfig } from '../types/portal';

interface SheetsSettingsModuleProps {
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

const SHEET_STRUCTURE = [
  ['Users', 'id, username, name, title, role, passwordHash, salt, createdAt', 'Akun guru dengan kata sandi terenkripsi'],
  ['Students', 'id, name, kelas, groupId, groupName, isLeader, lastLoginAt', 'Daftar siswa terdaftar'],
  ['Groups', 'id, name, kelas, leaderId, leaderName, status, createdAt', 'Master kelompok belajar'],
  ['GroupMembers', 'id, groupId, studentId, name, kelas, role, joinedAt', 'Relasi anggota kelompok'],
  ['Sessions', 'sessionId, sessionName, status, durationSec, startedAt, accumulatedSec', 'Sinkronisasi timer 50 menit'],
  ['Materials', 'id, number, title, category, updatedAt', '10 modul materi Bab 9 Mawaris'],
  ['Presentations', 'id, title, description, order, type, fileName, fileUrl, embedUrl', 'Metadata PPTX/PDF/Slides'],
  ['LKPD', 'id, groupId, groupName, judulPermasalahan, ... status, teacherFeedback', 'Lembar kerja digital kelompok'],
  ['CalculatorHistory', 'id, savedBy, role, groupName, caseLabel, netEstate, heirSummary', 'Riwayat Kalkulator Waris'],
  ['QuizQuestions', 'id, category, difficulty, question, correctKey', 'Bank 15 soal HOTS A–E'],
  ['QuizResults', 'id, studentId, studentName, score, correctCount, wrongCount, passed', 'Rekap nilai kuis siswa'],
  ['GroupAssessments', 'id, groupId, groupName, 7 aspek (1–4), totalScore, finalScore', 'Rubrik penilaian kelompok'],
  ['IndividualAssessments', 'id, groupId, studentName, bonusScore, note, gradedBy', 'Nilai tambahan individu'],
  ['Reflections', 'id, studentId, studentName, q1Penting..q6Karakter, submittedAt', '6 jawaban refleksi individu'],
  ['Announcements', 'id, title, content, date, priority, author, createdAt', 'Pengumuman guru'],
  ['Settings', 'key, value, updatedAt', 'Konfigurasi sistem'],
  ['ActivityLogs', 'id, actor, role, action, detail, timestamp', 'Log aktivitas pembelajaran'],
];

export const SheetsSettingsModule: React.FC<SheetsSettingsModuleProps> = ({ onNotify }) => {
  const [config, setConfig] = useState<SheetsConfig | null>(null);
  const [webAppUrl, setWebAppUrl] = useState('');
  const [spreadsheetId, setSpreadsheetId] = useState('');
  const [codeGs, setCodeGs] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [showSchema, setShowSchema] = useState(false);
  const [showCode, setShowCode] = useState(false);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ sheetsConfig: SheetsConfig; codeGs: string }>('/api/settings/sheets');
      setConfig(res.sheetsConfig);
      setWebAppUrl(res.sheetsConfig.webAppUrl || '');
      setSpreadsheetId(res.sheetsConfig.spreadsheetId || '');
      setCodeGs(res.codeGs || '');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat pengaturan Google Sheets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest<{ sheetsConfig: SheetsConfig }>('/api/settings/sheets', {
        method: 'POST',
        body: { webAppUrl, spreadsheetId },
      });
      setConfig(res.sheetsConfig);
      onNotify('success', 'Konfigurasi koneksi Google Sheets berhasil disimpan.');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan konfigurasi.');
    } finally {
      setBusy(false);
    }
  };

  const handleTest = async () => {
    setBusy(true);
    try {
      const res = await apiRequest<{ ok: boolean; sheetsConfig: SheetsConfig }>('/api/sheets/test', {
        method: 'POST',
        body: { webAppUrl, spreadsheetId },
      });
      setConfig(res.sheetsConfig);
      onNotify('success', res.sheetsConfig.lastTestMessage || 'Tes koneksi Google Sheets berhasil!');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Tes koneksi gagal.');
      loadSettings();
    } finally {
      setBusy(false);
    }
  };

  const handleSync = async () => {
    setBusy(true);
    try {
      const res = await apiRequest<{ ok: boolean; sheetsConfig: SheetsConfig }>('/api/sheets/sync', {
        method: 'POST',
      });
      setConfig(res.sheetsConfig);
      onNotify('success', res.sheetsConfig.lastTestMessage || 'Sinkronisasi 17 sheet berhasil!');
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Sinkronisasi gagal.');
    } finally {
      setBusy(false);
    }
  };

  const downloadCodeGs = () => {
    const blob = new Blob([codeGs], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Code.gs';
    a.click();
    URL.revokeObjectURL(url);
    onNotify('success', 'File google-apps-script/Code.gs berhasil diunduh.');
  };

  const copyCodeGs = async () => {
    try {
      await navigator.clipboard.writeText(codeGs);
      onNotify('success', 'Kode Code.gs disalin ke clipboard.');
    } catch {
      onNotify('info', 'Gunakan tombol Unduh Code.gs jika penyalinan otomatis diblokir browser.');
    }
  };

  if (loading) {
    return <div className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Pengaturan & Integrasi Google Sheets</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Hubungkan aplikasi langsung ke Google Sheets melalui Google Apps Script Web App tanpa mengedit kode sumber.
        </p>
      </div>

      {/* Main Config Card */}
      <form
        onSubmit={handleSave}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-[#0E6B4E] flex items-center justify-center">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Koneksi Google Apps Script</h3>
              <p className="text-xs text-slate-500">
                Status:{' '}
                <strong
                  className={
                    config?.lastTestStatus === 'connected'
                      ? 'text-[#0E6B4E]'
                      : config?.lastTestStatus === 'error'
                        ? 'text-rose-600'
                        : 'text-amber-600'
                  }
                >
                  {config?.lastTestStatus === 'connected'
                    ? 'Terhubung'
                    : config?.lastTestStatus === 'error'
                      ? 'Gagal Terhubung'
                      : 'Belum Dikonfigurasi (Menggunakan Server Lokal)'}
                </strong>
              </p>
            </div>
          </div>

          {config?.lastSyncedAt && (
            <span className="text-xs text-slate-500 font-mono-tabular">
              Sinkron terakhir: {new Date(config.lastSyncedAt).toLocaleString('id-ID')}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-8">
            <label htmlFor="gas-url" className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              URL Web App Google Apps Script
            </label>
            <input
              id="gas-url"
              type="url"
              value={webAppUrl}
              onChange={(e) => setWebAppUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/AKfycb.../exec"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular"
            />
          </div>
          <div className="md:col-span-4">
            <label htmlFor="sheet-id" className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-1.5">
              ID Spreadsheet (Opsional)
            </label>
            <input
              id="sheet-id"
              type="text"
              value={spreadsheetId}
              onChange={(e) => setSpreadsheetId(e.target.value)}
              placeholder="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular"
            />
          </div>
        </div>

        {config?.lastTestMessage && (
          <p className="text-xs p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300">
            Catatan Koneksi: {config.lastTestMessage}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2.5 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            Simpan Konfigurasi
          </button>
          <button
            type="button"
            disabled={busy || !webAppUrl}
            onClick={handleTest}
            className="px-4 py-2.5 rounded-xl bg-[#0F2854] hover:bg-[#155EEF] text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Wifi className="w-4 h-4" />
            Tes Koneksi
          </button>
          <button
            type="button"
            disabled={busy || !webAppUrl}
            onClick={handleSync}
            className="px-4 py-2.5 rounded-xl bg-[#0E6B4E] hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${busy ? 'animate-spin' : ''}`} />
            Sinkronisasi Sekarang
          </button>
          <button
            type="button"
            onClick={() => setShowSchema((s) => !s)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Database className="w-4 h-4" />
            {showSchema ? 'Sembunyikan Struktur Database' : 'Lihat Struktur Database (17 Sheet)'}
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
          <ShieldCheck className="w-4 h-4 text-[#0E6B4E] shrink-0" />
          <span>
            Server memvalidasi host URL Google Apps Script secara ketat (hanya domain resmi script.google.com) dan
            menyimpan seluruh data utama secara persisten meskipun koneksi Google Sheets sedang offline.
          </span>
        </div>
      </form>

      {/* 17-Sheet Database Structure Table */}
      {showSchema && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Struktur 17 Sheet Google Sheets (Setup Otomatis via Code.gs)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left">
              <thead className="bg-[#0F2854] text-white text-xs">
                <tr>
                  <th className="py-2.5 px-3">No</th>
                  <th className="py-2.5 px-3">Nama Sheet</th>
                  <th className="py-2.5 px-3">Kolom Utama</th>
                  <th className="py-2.5 px-3">Kegunaan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {SHEET_STRUCTURE.map(([name, cols, desc], i) => (
                  <tr key={name}>
                    <td className="py-2.5 px-3 font-mono-tabular text-slate-500">{i + 1}</td>
                    <td className="py-2.5 px-3 font-mono-tabular font-bold text-[#155EEF] dark:text-blue-400">{name}</td>
                    <td className="py-2.5 px-3 font-mono-tabular text-xs text-slate-600 dark:text-slate-300">{cols}</td>
                    <td className="py-2.5 px-3 text-slate-700 dark:text-slate-200">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Apps Script Deployment Guide & Code.gs Download */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Skrip Backend Google Apps Script (Code.gs)
            </h3>
            <p className="text-xs text-slate-500">
              Tempel ke menu Extensions &gt; Apps Script di Google Sheets Anda, jalankan setupDatabase(), lalu Deploy sebagai Web App.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={copyCodeGs}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" /> Salin Code.gs
            </button>
            <button
              type="button"
              onClick={downloadCodeGs}
              className="px-3 py-1.5 rounded-lg bg-[#0E6B4E] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Unduh Code.gs
            </button>
            <button
              type="button"
              onClick={() => setShowCode((v) => !v)}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold"
            >
              {showCode ? 'Tutup Kode' : 'Lihat Kode'}
            </button>
          </div>
        </div>

        <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
          <li>Buat Google Spreadsheet baru dan buka menu <strong>Extensions &gt; Apps Script</strong>.</li>
          <li>Salin kode <code>Code.gs</code> di atas, simpan, lalu jalankan fungsi <code>setupDatabase</code> sekali untuk membuat 17 sheet otomatis.</li>
          <li>Klik <strong>Deploy &gt; New deployment &gt; Web app</strong> (Execute as: <em>Me</em>, Who has access: <em>Anyone</em>).</li>
          <li>Tempel URL Web App pada kolom di atas, klik <strong>Simpan Konfigurasi</strong>, lalu klik <strong>Tes Koneksi</strong> dan <strong>Sinkronisasi Sekarang</strong>.</li>
        </ol>

        {showCode && codeGs && (
          <pre className="p-4 rounded-xl bg-slate-950 text-emerald-300 font-mono-tabular text-xs overflow-x-auto max-h-96 leading-relaxed">
            {codeGs}
          </pre>
        )}
      </section>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, FileText, Lock, MessageSquare, Save, Send, Unlock } from 'lucide-react';
import { apiRequest } from '../api/client';
import { AuthUser, LkpdSubmission } from '../types/portal';

interface LkpdModuleProps {
  user: AuthUser;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const LkpdModule: React.FC<LkpdModuleProps> = ({ user, onNotify }) => {
  const [lkpds, setLkpds] = useState<LkpdSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Student form state
  const [judulPermasalahan, setJudulPermasalahan] = useState('');
  const [identifikasiMasalah, setIdentifikasiMasalah] = useState('');
  const [analisisKasus, setAnalisisKasus] = useState('');
  const [identifikasiAhliWaris, setIdentifikasiAhliWaris] = useState('');
  const [perhitunganPembagian, setPerhitunganPembagian] = useState('');
  const [analisisKeadilan, setAnalisisKeadilan] = useState('');
  const [berpikirKomputasional, setBerpikirKomputasional] = useState('');
  const [kesimpulan, setKesimpulan] = useState('');
  const [refleksiKelompok, setRefleksiKelompok] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentNote, setAttachmentNote] = useState('');

  // Teacher inspection state
  const [selectedLkpdId, setSelectedLkpdId] = useState<string>('');
  const [feedbackDraft, setFeedbackDraft] = useState('');
  const [allowEditToggle, setAllowEditToggle] = useState(true);

  const loadLkpds = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ lkpds: LkpdSubmission[] }>('/api/lkpd');
      setLkpds(res.lkpds);
      if (user.role === 'siswa' && res.lkpds.length > 0) {
        const mine = res.lkpds[0];
        setJudulPermasalahan(mine.judulPermasalahan);
        setIdentifikasiMasalah(mine.identifikasiMasalah);
        setAnalisisKasus(mine.analisisKasus);
        setIdentifikasiAhliWaris(mine.identifikasiAhliWaris);
        setPerhitunganPembagian(mine.perhitunganPembagian);
        setAnalisisKeadilan(mine.analisisKeadilan);
        setBerpikirKomputasional(mine.berpikirKomputasional);
        setKesimpulan(mine.kesimpulan);
        setRefleksiKelompok(mine.refleksiKelompok);
        setAttachmentName(mine.attachmentName || '');
        setAttachmentNote(mine.attachmentNote || '');
      }
      if (user.role === 'guru' && res.lkpds.length > 0) {
        const current = res.lkpds.find((l) => l.id === selectedLkpdId) || res.lkpds[0];
        setSelectedLkpdId(current.id);
        setFeedbackDraft(current.teacherFeedback || '');
        setAllowEditToggle(current.allowEditAfterSubmit);
      }
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat data LKPD.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLkpds();
  }, []);

  const handleStudentSave = async (mode: 'draft' | 'submit') => {
    setSaving(true);
    try {
      await apiRequest('/api/lkpd', {
        method: 'POST',
        body: {
          mode,
          judulPermasalahan,
          identifikasiMasalah,
          analisisKasus,
          identifikasiAhliWaris,
          perhitunganPembagian,
          analisisKeadilan,
          berpikirKomputasional,
          kesimpulan,
          refleksiKelompok,
          attachmentName,
          attachmentNote,
        },
      });
      onNotify(
        'success',
        mode === 'submit'
          ? 'LKPD kelompok berhasil dikirimkan ke guru!'
          : 'Draf LKPD kelompok berhasil disimpan sementara.'
      );
      loadLkpds();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan LKPD.');
    } finally {
      setSaving(false);
    }
  };

  const handleTeacherFeedback = async (lkpdId: string) => {
    setSaving(true);
    try {
      await apiRequest(`/api/lkpd/${lkpdId}/feedback`, {
        method: 'PATCH',
        body: {
          teacherFeedback: feedbackDraft,
          allowEditAfterSubmit: allowEditToggle,
        },
      });
      onNotify('success', 'Catatan umpan balik guru berhasil disimpan.');
      loadLkpds();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan umpan balik.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />;
  }

  // TEACHER VIEW
  if (user.role === 'guru') {
    const selected = lkpds.find((l) => l.id === selectedLkpdId) || lkpds[0] || null;
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Pemantauan LKPD Kelompok</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Periksa hasil analisis kasus, perhitungan waris, penerapan berpikir komputasional (KKA), dan berikan umpan balik.
          </p>
        </div>

        {lkpds.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
            <FileText className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="mt-3 font-semibold text-slate-900 dark:text-white">Belum ada kelompok yang mengisi LKPD</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-3">
              {lkpds.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => {
                    setSelectedLkpdId(l.id);
                    setFeedbackDraft(l.teacherFeedback || '');
                    setAllowEditToggle(l.allowEditAfterSubmit);
                  }}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    selected?.id === l.id
                      ? 'bg-blue-50/70 dark:bg-blue-950/50 border-[#155EEF]'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white">{l.groupName}</h3>
                    <span
                      className={`text-xs font-semibold ${
                        l.status === 'reviewed'
                          ? 'text-[#0E6B4E]'
                          : l.status === 'submitted'
                            ? 'text-[#155EEF]'
                            : 'text-amber-600'
                      }`}
                    >
                      {l.status === 'reviewed' ? 'Diulas' : l.status === 'submitted' ? 'Terkirim' : 'Draf'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {l.kelas} · Ketua: {l.leaderName}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2">
                    {l.judulPermasalahan || 'Belum ada judul permasalahan'}
                  </p>
                </button>
              ))}
            </div>

            {selected && (
              <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
                <div className="pb-4 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{selected.groupName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Ketua: {selected.leaderName} · Anggota: {selected.members.join(', ')}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Terakhir diperbarui: {new Date(selected.updatedAt).toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 text-sm">
                  {[
                    ['Judul Permasalahan', selected.judulPermasalahan],
                    ['Identifikasi Masalah', selected.identifikasiMasalah],
                    ['Analisis Kasus', selected.analisisKasus],
                    ['Identifikasi Ahli Waris', selected.identifikasiAhliWaris],
                    ['Perhitungan Pembagian', selected.perhitunganPembagian],
                    ['Analisis Keadilan Keluarga', selected.analisisKeadilan],
                    ['Penerapan Berpikir Komputasional (KKA)', selected.berpikirKomputasional],
                    ['Kesimpulan', selected.kesimpulan],
                    ['Refleksi Kelompok', selected.refleksiKelompok],
                  ].map(([label, val]) => (
                    <div key={label} className="p-3.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800">
                      <p className="text-xs font-bold text-[#0F2854] dark:text-blue-300">{label}</p>
                      <p className="mt-1 text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                        {val || '—'}
                      </p>
                    </div>
                  ))}
                  {selected.attachmentName && (
                    <div className="p-3.5 rounded-xl bg-blue-50/50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-xs">
                      <strong>Lampiran Kelompok:</strong> {selected.attachmentName}{' '}
                      {selected.attachmentNote ? `(${selected.attachmentNote})` : ''}
                    </div>
                  )}
                </div>

                {/* History */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 mb-2">
                    <Clock className="w-3.5 h-3.5" /> Riwayat Perubahan
                  </p>
                  <ul className="space-y-1 text-xs text-slate-500">
                    {selected.history.map((h, i) => (
                      <li key={i}>
                        {new Date(h.timestamp).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} —{' '}
                        <strong>{h.actor}</strong>: {h.action}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Teacher Feedback Box */}
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                  <label htmlFor="teacher-feedback-input" className="block text-sm font-bold text-slate-900 dark:text-white">
                    Catatan & Umpan Balik Guru
                  </label>
                  <textarea
                    id="teacher-feedback-input"
                    rows={3}
                    value={feedbackDraft}
                    onChange={(e) => setFeedbackDraft(e.target.value)}
                    placeholder="Tuliskan apresiasi atau perbaikan untuk analisis kelompok ini..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={allowEditToggle}
                        onChange={(e) => setAllowEditToggle(e.target.checked)}
                        className="rounded border-slate-300"
                      />
                      {allowEditToggle ? <Unlock className="w-3.5 h-3.5 text-[#0E6B4E]" /> : <Lock className="w-3.5 h-3.5 text-rose-600" />}
                      Izinkan siswa mengedit LKPD sebelum batas waktu
                    </label>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleTeacherFeedback(selected.id)}
                      className="px-4 py-2 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      Simpan Umpan Balik
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // STUDENT VIEW
  const myLkpd = lkpds[0] || null;
  const locked = Boolean(myLkpd && myLkpd.status === 'submitted' && !myLkpd.allowEditAfterSubmit);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">LKPD Digital — {user.groupName}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Kerjakan analisis kasus mawaris bersama kelompok Anda. Simpan draf berkala dan kirimkan sebelum waktu habis.
          </p>
        </div>
        <div className="text-xs font-semibold">
          Status:{' '}
          <span
            className={
              myLkpd?.status === 'reviewed' || myLkpd?.status === 'submitted' ? 'text-[#0E6B4E]' : 'text-amber-600'
            }
          >
            {myLkpd?.status === 'reviewed'
              ? 'Sudah Diulas Guru'
              : myLkpd?.status === 'submitted'
                ? 'Terkirim ke Guru'
                : myLkpd?.status === 'draft'
                  ? 'Draf Tersimpan'
                  : 'Belum Disimpan'}
          </span>
        </div>
      </div>

      {myLkpd?.teacherFeedback && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#0E6B4E] shrink-0 mt-0.5" />
          <div className="text-sm text-emerald-950 dark:text-emerald-100">
            <p className="font-bold text-xs text-[#0E6B4E] dark:text-emerald-400">Umpan Balik Guru</p>
            <p className="mt-1">{myLkpd.teacherFeedback}</p>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b border-slate-100 dark:border-slate-800 text-xs">
          <div>
            <span className="text-slate-500">Kelompok</span>
            <p className="font-bold text-slate-900 dark:text-white mt-0.5">{user.groupName}</p>
          </div>
          <div>
            <span className="text-slate-500">Kelas</span>
            <p className="font-bold text-slate-900 dark:text-white mt-0.5">{user.kelas}</p>
          </div>
          <div>
            <span className="text-slate-500">Pengisi Aktif</span>
            <p className="font-bold text-slate-900 dark:text-white mt-0.5">
              {user.name} ({user.isLeader ? 'Ketua' : 'Anggota'})
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {[
            { id: 'judul', label: '1. Judul Permasalahan Kasus', value: judulPermasalahan, setter: setJudulPermasalahan, rows: 1, placeholder: 'Contoh: Pembagian Waris Keluarga Pak Hendra & Keadilan Keluarga' },
            { id: 'masalah', label: '2. Identifikasi Masalah', value: identifikasiMasalah, setter: setIdentifikasiMasalah, rows: 3, placeholder: 'Tuliskan fakta harta, kewajiban (utang/wasiat), dan pertanyaan utama kasus...' },
            { id: 'kasus', label: '3. Analisis Kasus & Urutan Tirkah', value: analisisKasus, setter: setAnalisisKasus, rows: 3, placeholder: 'Jelaskan penyelesaian biaya jenazah, utang, wasiat, dan syarat/penghalang waris...' },
            { id: 'waris', label: '4. Identifikasi Ahli Waris (Ashabul Furudh, Ashabah, Hijab)', value: identifikasiAhliWaris, setter: setIdentifikasiAhliWaris, rows: 3, placeholder: 'Rinci siapa yang berhak, statusnya, dan siapa yang terhijab beserta dalilnya...' },
            { id: 'hitung', label: '5. Perhitungan Pembagian Warisan', value: perhitunganPembagian, setter: setPerhitunganPembagian, rows: 4, placeholder: 'Tulis langkah perhitungan pecahan hingga nominal rupiah masing-masing ahli waris...' },
            { id: 'keadilan', label: '6. Analisis Keadilan Keluarga & Musyawarah', value: analisisKeadilan, setter: setAnalisisKeadilan, rows: 3, placeholder: 'Jelaskan hikmah keadilan proporsional dan cara mencegah konflik keluarga...' },
            { id: 'kka', label: '7. Penerapan Berpikir Komputasional (Dekomposisi & IF-THEN)', value: berpikirKomputasional, setter: setBerpikirKomputasional, rows: 3, placeholder: 'Tuliskan dekomposisi tahap dan minimal 2 aturan logika IF-THEN...' },
            { id: 'kesimpulan', label: '8. Kesimpulan Kelompok', value: kesimpulan, setter: setKesimpulan, rows: 2, placeholder: 'Ringkas hasil utama pembelajaran kelompok...' },
            { id: 'refleksi', label: '9. Refleksi Kerja Sama Kelompok', value: refleksiKelompok, setter: setRefleksiKelompok, rows: 2, placeholder: 'Bagaimana pembagian peran dan kolaborasi kelompok hari ini?' },
          ].map((field) => (
            <div key={field.id}>
              <label htmlFor={`lkpd-${field.id}`} className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
                {field.label}
              </label>
              {field.rows === 1 ? (
                <input
                  id={`lkpd-${field.id}`}
                  type="text"
                  disabled={locked}
                  value={field.value}
                  onChange={(e) => field.setter(e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm disabled:opacity-60"
                />
              ) : (
                <textarea
                  id={`lkpd-${field.id}`}
                  rows={field.rows}
                  disabled={locked}
                  value={field.value}
                  onChange={(e) => field.setter(e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm disabled:opacity-60"
                />
              )}
            </div>
          ))}

          {/* Optional Attachment Reference */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label htmlFor="lkpd-attach" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Lampiran Pendukung (Opsional — foto/flowchart)
              </label>
              <input
                id="lkpd-attach"
                type="file"
                disabled={locked}
                onChange={(e) => setAttachmentName(e.target.files?.[0]?.name || '')}
                className="block w-full text-xs text-slate-600 dark:text-slate-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 dark:file:bg-slate-800"
              />
              {attachmentName && <p className="mt-1 text-xs text-[#0E6B4E]">File dipilih: {attachmentName}</p>}
            </div>
            <div>
              <label htmlFor="lkpd-attach-note" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Keterangan Lampiran / Tautan Kerja
              </label>
              <input
                id="lkpd-attach-note"
                type="text"
                disabled={locked}
                value={attachmentNote}
                onChange={(e) => setAttachmentNote(e.target.value)}
                placeholder="Contoh: Diagram flowchart kertas kelompok"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={saving || locked}
            onClick={() => handleStudentSave('draft')}
            className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            Simpan Sementara
          </button>
          <button
            type="button"
            disabled={saving || locked}
            onClick={() => handleStudentSave('submit')}
            className="px-5 py-2.5 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white text-sm font-semibold inline-flex items-center gap-2 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            Kirim LKPD Kelompok
          </button>
        </div>
      </div>
    </div>
  );
};

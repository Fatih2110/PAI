import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageSquareHeart, Send } from 'lucide-react';
import { apiRequest } from '../api/client';
import { AuthUser, ReflectionSubmission } from '../types/portal';

interface ReflectionModuleProps {
  user: AuthUser;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

const REFLECTION_PROMPTS: { key: keyof Pick<ReflectionSubmission, 'q1Penting' | 'q2Keadilan' | 'q3Tantangan' | 'q4KerjaSama' | 'q5TeknologiKka' | 'q6Karakter'>; label: string }[] = [
  { key: 'q1Penting', label: '1. Apa hal paling penting yang saya pelajari tentang mawaris?' },
  { key: 'q2Keadilan', label: '2. Apa pemahaman baru saya tentang keadilan dalam keluarga?' },
  { key: 'q3Tantangan', label: '3. Bagian materi apa yang paling menantang?' },
  { key: 'q4KerjaSama', label: '4. Bagaimana kelompok saya bekerja sama hari ini?' },
  { key: 'q5TeknologiKka', label: '5. Bagaimana teknologi dan KKA membantu proses pembelajaran?' },
  { key: 'q6Karakter', label: '6. Nilai karakter apa yang akan saya terapkan dalam kehidupan sehari-hari?' },
];

export const ReflectionModule: React.FC<ReflectionModuleProps> = ({ user, onNotify }) => {
  const [reflections, setReflections] = useState<ReflectionSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [groupFilter, setGroupFilter] = useState('all');
  const [selectedRefId, setSelectedRefId] = useState('');

  // Student form
  const [form, setForm] = useState({
    q1Penting: '',
    q2Keadilan: '',
    q3Tantangan: '',
    q4KerjaSama: '',
    q5TeknologiKka: '',
    q6Karakter: '',
  });

  const loadReflections = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ reflections: ReflectionSubmission[] }>('/api/reflections');
      setReflections(res.reflections);
      if (user.role === 'siswa' && res.reflections.length > 0) {
        const mine = res.reflections[0];
        setForm({
          q1Penting: mine.q1Penting,
          q2Keadilan: mine.q2Keadilan,
          q3Tantangan: mine.q3Tantangan,
          q4KerjaSama: mine.q4KerjaSama,
          q5TeknologiKka: mine.q5TeknologiKka,
          q6Karakter: mine.q6Karakter,
        });
      }
      if (user.role === 'guru' && res.reflections.length > 0 && !selectedRefId) {
        setSelectedRefId(res.reflections[0].id);
      }
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat refleksi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReflections();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest('/api/reflections', {
        method: 'POST',
        body: form,
      });
      onNotify('success', 'Refleksi pembelajaran Anda berhasil disimpan dan dikirim ke guru.');
      loadReflections();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengirim refleksi.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-72 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />;
  }

  // TEACHER VIEW
  if (user.role === 'guru') {
    const uniqueGroups = Array.from(new Set(reflections.map((r) => r.groupName)));
    const filtered =
      groupFilter === 'all' ? reflections : reflections.filter((r) => r.groupName === groupFilter);
    const activeRef = filtered.find((r) => r.id === selectedRefId) || filtered[0] || null;

    // Simple theme recap across character values
    const themeKeywords = ['amanah', 'adil', 'jujur', 'empati', 'musyawarah', 'tanggung jawab', 'if-then'];
    const themeCounts = themeKeywords
      .map((kw) => ({
        kw,
        count: reflections.filter((r) =>
          `${r.q1Penting} ${r.q2Keadilan} ${r.q5TeknologiKka} ${r.q6Karakter}`.toLowerCase().includes(kw)
        ).length,
      }))
      .filter((t) => t.count > 0);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Hasil Refleksi Pembelajaran Siswa</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {reflections.length} siswa telah mengisi refleksi individu setelah pembelajaran Bab 9 Mawaris.
            </p>
          </div>
          <select
            aria-label="Filter refleksi berdasarkan kelompok"
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
          >
            <option value="all">Semua Kelompok ({reflections.length})</option>
            {uniqueGroups.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>

        {/* Theme Recap Strip */}
        {themeCounts.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 flex flex-wrap items-center gap-4 text-xs">
            <span className="font-bold text-slate-700 dark:text-slate-200">Rekap Tema Jawaban Siswa:</span>
            {themeCounts.map((t) => (
              <span key={t.kw} className="text-slate-600 dark:text-slate-300">
                <strong className="capitalize text-[#0E6B4E] dark:text-emerald-400">{t.kw}</strong> ({t.count} siswa)
              </span>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
            <MessageSquareHeart className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="mt-3 font-semibold text-slate-900 dark:text-white">Belum ada refleksi pada kelompok ini</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-4 space-y-2.5">
              {filtered.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRefId(r.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    activeRef?.id === r.id
                      ? 'bg-blue-50/70 dark:bg-blue-950/50 border-[#155EEF]'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <p className="font-bold text-sm text-slate-900 dark:text-white">{r.studentName}</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {r.groupName} · {r.kelas}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {new Date(r.submittedAt).toLocaleString('id-ID')}
                  </p>
                </button>
              ))}
            </div>

            {activeRef && (
              <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
                <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{activeRef.studentName}</h3>
                  <p className="text-xs text-slate-500">
                    {activeRef.groupName} · {activeRef.kelas} · Dikirim {new Date(activeRef.submittedAt).toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="space-y-3">
                  {REFLECTION_PROMPTS.map((p) => (
                    <div
                      key={p.key}
                      className="p-3.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800"
                    >
                      <p className="text-xs font-bold text-[#0F2854] dark:text-blue-300">{p.label}</p>
                      <p className="mt-1 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        {activeRef[p.key] || '—'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // STUDENT VIEW
  const alreadySubmitted = reflections.length > 0;
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Refleksi Pembelajaran Individu</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Tuliskan pemahaman, tantangan, dan nilai karakter yang akan Anda terapkan setelah mempelajari Bab 9 Mawaris.
        </p>
      </div>

      {alreadySubmitted && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex items-center gap-3 text-sm text-emerald-950 dark:text-emerald-100">
          <CheckCircle2 className="w-5 h-5 text-[#0E6B4E] shrink-0" />
          <span>Refleksi Anda telah terkirim ke guru. Anda masih dapat memperbarui jawaban di bawah ini jika perlu.</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
      >
        {REFLECTION_PROMPTS.map((prompt) => (
          <div key={prompt.key}>
            <label htmlFor={`ref-${prompt.key}`} className="block text-sm font-semibold text-slate-800 dark:text-slate-200 mb-1.5">
              {prompt.label}
            </label>
            <textarea
              id={`ref-${prompt.key}`}
              rows={2}
              value={form[prompt.key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [prompt.key]: e.target.value }))}
              placeholder="Tuliskan refleksi jujur Anda di sini..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>
        ))}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white font-semibold text-sm inline-flex items-center gap-2 disabled:opacity-60"
          >
            <Send className="w-4 h-4" />
            {saving ? 'Mengirim...' : 'Simpan & Kirim Refleksi'}
          </button>
        </div>
      </form>
    </div>
  );
};

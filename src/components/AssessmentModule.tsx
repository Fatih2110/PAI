import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { AuthUser, GroupAssessment, RubricScores, StudyGroup } from '../types/portal';
import { calculateRubricSummary, RUBRIC_ASPECTS } from '../utils/assessment';

interface AssessmentModuleProps {
  user: AuthUser;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

const DEFAULT_SCORES: RubricScores = {
  pemahamanMateri: 3,
  ketepatanAhliWaris: 3,
  ketepatanPerhitungan: 3,
  berpikirKomputasional: 3,
  kerjaSamaKelompok: 3,
  komunikasiPresentasi: 3,
  sikapAmanah: 4,
};

export const AssessmentModule: React.FC<AssessmentModuleProps> = ({ user, onNotify }) => {
  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [assessments, setAssessments] = useState<GroupAssessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Teacher form state
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [scores, setScores] = useState<RubricScores>({ ...DEFAULT_SCORES });
  const [teacherNotes, setTeacherNotes] = useState('');
  const [bonuses, setBonuses] = useState<{ studentName: string; bonusScore: number; note: string }[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [gRes, aRes] = await Promise.all([
        apiRequest<{ groups: StudyGroup[] }>('/api/groups'),
        apiRequest<{ assessments: GroupAssessment[] }>('/api/assessments'),
      ]);
      setGroups(gRes.groups);
      setAssessments(aRes.assessments);
      if (user.role === 'guru' && gRes.groups.length > 0) {
        const targetId = selectedGroupId || gRes.groups[0].id;
        setSelectedGroupId(targetId);
        const existing = aRes.assessments.find((a) => a.groupId === targetId);
        if (existing) {
          setScores({ ...existing.scores });
          setTeacherNotes(existing.teacherNotes);
          setBonuses(existing.individualBonuses || []);
        }
      }
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat data penilaian.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectGroup = (groupId: string) => {
    setSelectedGroupId(groupId);
    const existing = assessments.find((a) => a.groupId === groupId);
    if (existing) {
      setScores({ ...existing.scores });
      setTeacherNotes(existing.teacherNotes);
      setBonuses(existing.individualBonuses || []);
    } else {
      setScores({ ...DEFAULT_SCORES });
      setTeacherNotes('');
      setBonuses([]);
    }
  };

  const handleSaveAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGroupId) return;
    setSaving(true);
    try {
      await apiRequest('/api/assessments', {
        method: 'POST',
        body: {
          groupId: selectedGroupId,
          scores,
          teacherNotes,
          individualBonuses: bonuses.filter((b) => b.studentName.trim()),
        },
      });
      onNotify('success', 'Penilaian rubrik kelompok berhasil disimpan!');
      loadData();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan penilaian.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />;
  }

  // STUDENT READ-ONLY VIEW
  if (user.role === 'siswa') {
    const myAssessment = assessments[0] || null;
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Hasil Penilaian Kelompok — {user.groupName}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Rincian penilaian rubrik skala 1–4 dan catatan umpan balik dari guru (hanya baca).
          </p>
        </div>

        {!myAssessment ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
            <Award className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="mt-3 font-bold text-slate-900 dark:text-white">Menunggu Penilaian Guru</h3>
            <p className="mt-1 text-sm text-slate-500">
              Nilai kelompok Anda akan tampil otomatis di sini setelah guru menyelesaikan penilaian rubrik.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <section className="rounded-2xl bg-gradient-to-r from-[#0B2545] to-[#0E6B4E] text-white p-6 lg:p-8 flex flex-wrap items-center justify-between gap-6">
              <div>
                <p className="text-xs text-amber-300 font-semibold">Status: Sudah Dinilai oleh {myAssessment.gradedBy}</p>
                <h3 className="mt-1 text-3xl font-extrabold tabular-nums">
                  Nilai Akhir: {myAssessment.finalScore} / 100
                </h3>
                <p className="mt-1 text-sm text-emerald-100">
                  Total Skor Rubrik: {myAssessment.totalScore} / 28 · Predikat:{' '}
                  <strong className="text-amber-300">{myAssessment.predicate}</strong>
                </p>
              </div>
              <CheckCircle2 className="w-14 h-14 text-emerald-300 opacity-80" />
            </section>

            <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
              <h3 className="font-bold text-base text-slate-900 dark:text-white">Rincian 7 Aspek Rubrik Penilaian</h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {RUBRIC_ASPECTS.map((aspect) => {
                  const val = myAssessment.scores[aspect.key];
                  return (
                    <div key={aspect.key} className="py-3.5 flex items-center justify-between gap-4">
                      <div>
                        <p className="font-semibold text-sm text-slate-900 dark:text-white">{aspect.label}</p>
                        <p className="text-xs text-slate-500">{aspect.description}</p>
                      </div>
                      <span className="font-mono-tabular font-extrabold text-base text-[#155EEF] dark:text-blue-400 shrink-0">
                        {val} / 4
                      </span>
                    </div>
                  );
                })}
              </div>

              {myAssessment.teacherNotes && (
                <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900 text-sm">
                  <p className="text-xs font-bold text-[#155EEF] dark:text-blue-300">Catatan Guru</p>
                  <p className="mt-1 text-slate-800 dark:text-slate-200">{myAssessment.teacherNotes}</p>
                </div>
              )}

              {myAssessment.individualBonuses.length > 0 && (
                <div className="pt-2">
                  <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">Nilai Tambahan Individu</p>
                  <div className="space-y-2">
                    {myAssessment.individualBonuses.map((b, i) => (
                      <div
                        key={i}
                        className="p-3 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-xs flex items-center justify-between"
                      >
                        <span>
                          <strong>{b.studentName}</strong> — {b.note}
                        </span>
                        <span className="font-mono-tabular font-bold text-[#0E6B4E]">+{b.bonusScore} poin</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    );
  }

  // TEACHER GRADING VIEW
  const liveSummary = calculateRubricSummary(scores);
  const currentGroup = groups.find((g) => g.id === selectedGroupId) || null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Penilaian Kelompok (Rubrik Skala 1–4)</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Nilai setiap kelompok berdasarkan hasil LKPD, ketepatan faraid, berpikir komputasional, kerja sama, dan amanah.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Group Selector Rail */}
        <div className="lg:col-span-4 space-y-3">
          {groups.map((g) => {
            const graded = assessments.find((a) => a.groupId === g.id);
            const active = g.id === selectedGroupId;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => handleSelectGroup(g.id)}
                className={`w-full text-left p-4 rounded-2xl border transition-all ${
                  active
                    ? 'bg-blue-50/70 dark:bg-blue-950/50 border-[#155EEF]'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">{g.name}</h3>
                  {graded ? (
                    <span className="font-mono-tabular text-xs font-extrabold text-[#0E6B4E]">
                      {graded.finalScore} ({graded.predicate})
                    </span>
                  ) : (
                    <span className="text-xs text-amber-600 font-semibold">Belum dinilai</span>
                  )}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {g.kelas} · Ketua: {g.leaderName} ({g.members.length} siswa)
                </p>
              </button>
            );
          })}
        </div>

        {/* Grading Form */}
        {currentGroup && (
          <form
            onSubmit={handleSaveAssessment}
            className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{currentGroup.name}</h3>
                <p className="text-xs text-slate-500">
                  Anggota: {currentGroup.members.map((m) => m.name).join(', ')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Nilai Akhir Otomatis</p>
                <p className="font-mono-tabular text-2xl font-extrabold text-[#155EEF] dark:text-blue-400">
                  {liveSummary.finalScore} <span className="text-base text-[#0E6B4E]">({liveSummary.predicate})</span>
                </p>
                <p className="text-[11px] text-slate-400 font-mono-tabular">
                  Skor {liveSummary.totalScore} / {liveSummary.maxScore}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {RUBRIC_ASPECTS.map((aspect) => (
                <div
                  key={aspect.key}
                  className="p-3.5 rounded-xl bg-[#FAFBFD] dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <label htmlFor={`rubric-${aspect.key}`} className="font-semibold text-sm text-slate-900 dark:text-white">
                      {aspect.label}
                    </label>
                    <p className="text-xs text-slate-500 mt-0.5">{aspect.description}</p>
                  </div>
                  <select
                    id={`rubric-${aspect.key}`}
                    value={scores[aspect.key]}
                    onChange={(e) => setScores((prev) => ({ ...prev, [aspect.key]: Number(e.target.value) }))}
                    className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold shrink-0"
                  >
                    <option value={4}>4 — Sangat Baik</option>
                    <option value={3}>3 — Baik</option>
                    <option value={2}>2 — Cukup</option>
                    <option value={1}>1 — Perlu Bimbingan</option>
                  </select>
                </div>
              ))}
            </div>

            <div>
              <label htmlFor="assessment-notes" className="block text-sm font-semibold text-slate-900 dark:text-white mb-1.5">
                Catatan Penilaian Guru
              </label>
              <textarea
                id="assessment-notes"
                rows={3}
                value={teacherNotes}
                onChange={(e) => setTeacherNotes(e.target.value)}
                placeholder="Tuliskan apresiasi dan masukan konstruktif untuk kelompok..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>

            {/* Individual Bonus Scores */}
            <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900 dark:text-white">
                  Nilai Individu Tambahan (Opsional)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setBonuses((prev) => [
                      ...prev,
                      { studentName: currentGroup.members[0]?.name || '', bonusScore: 2, note: '' },
                    ])
                  }
                  className="text-xs font-semibold text-[#155EEF] inline-flex items-center gap-1 hover:underline"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Apresiasi Individu
                </button>
              </div>
              {bonuses.map((b, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <select
                    aria-label="Pilih siswa penerima nilai individu"
                    value={b.studentName}
                    onChange={(e) =>
                      setBonuses((prev) => prev.map((item, i) => (i === idx ? { ...item, studentName: e.target.value } : item)))
                    }
                    className="sm:col-span-4 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  >
                    {currentGroup.members.map((m) => (
                      <option key={m.id} value={m.name}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    aria-label="Poin tambahan"
                    min={0}
                    max={10}
                    value={b.bonusScore}
                    onChange={(e) =>
                      setBonuses((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, bonusScore: Number(e.target.value) || 0 } : item))
                      )
                    }
                    className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono-tabular"
                  />
                  <input
                    type="text"
                    aria-label="Catatan individu"
                    value={b.note}
                    onChange={(e) =>
                      setBonuses((prev) => prev.map((item, i) => (i === idx ? { ...item, note: e.target.value } : item)))
                    }
                    placeholder="Keterangan kontribusi"
                    className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                  <button
                    type="button"
                    aria-label="Hapus nilai individu"
                    onClick={() => setBonuses((prev) => prev.filter((_, i) => i !== idx))}
                    className="sm:col-span-1 p-2 text-rose-600 hover:bg-rose-50 rounded-lg justify-self-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white font-semibold text-sm inline-flex items-center gap-2 disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Menyimpan...' : 'Simpan Penilaian Kelompok'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

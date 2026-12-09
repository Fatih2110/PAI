import React, { useEffect, useState } from 'react';
import { CheckCircle2, Edit3, Plus, Search, Trash2, UserPlus, Users } from 'lucide-react';
import { apiRequest } from '../api/client';
import { AuthUser, StudyGroup } from '../types/portal';
import { ConfirmModal } from './ui/ToastAndModal';

interface EnrichedGroup extends StudyGroup {
  lkpdStatus?: string;
  assessmentScore?: number | null;
  assessmentPredicate?: string | null;
}

interface GroupsModuleProps {
  user: AuthUser;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
  onNavigate: (tab: string) => void;
}

export const GroupsModule: React.FC<GroupsModuleProps> = ({ user, onNotify, onNavigate }) => {
  const [groups, setGroups] = useState<EnrichedGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberKelas, setNewMemberKelas] = useState(user.kelas || 'XII IPA 1');
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [editGroupName, setEditGroupName] = useState('');
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    onConfirm: () => void;
  }>({ open: false, title: '', description: '', onConfirm: () => {} });

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ groups: EnrichedGroup[] }>('/api/groups');
      setGroups(res.groups);
      if (res.groups.length > 0 && !selectedGroupId) {
        setSelectedGroupId(res.groups[0].id);
      }
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat kelompok belajar.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const handleAddMember = async (groupId: string) => {
    if (newMemberName.trim().length < 2) {
      onNotify('error', 'Masukkan nama lengkap anggota (minimal 2 karakter).');
      return;
    }
    try {
      await apiRequest(`/api/groups/${groupId}/members`, {
        method: 'POST',
        body: { name: newMemberName.trim(), kelas: newMemberKelas },
      });
      setNewMemberName('');
      onNotify('success', 'Anggota baru berhasil ditambahkan ke kelompok.');
      fetchGroups();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menambahkan anggota.');
    }
  };

  const handleRemoveMember = (groupId: string, memberId: string, memberName: string) => {
    setConfirmState({
      open: true,
      title: 'Hapus Anggota Kelompok?',
      description: `Apakah Anda yakin ingin mengeluarkan ${memberName} dari daftar anggota kelompok ini?`,
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, open: false }));
        try {
          await apiRequest(`/api/groups/${groupId}/members/${memberId}`, { method: 'DELETE' });
          onNotify('success', `${memberName} dihapus dari kelompok.`);
          fetchGroups();
        } catch (err) {
          onNotify('error', err instanceof Error ? err.message : 'Gagal menghapus anggota.');
        }
      },
    });
  };

  const handleRenameGroup = async (groupId: string) => {
    if (editGroupName.trim().length < 3) {
      onNotify('error', 'Nama kelompok minimal 3 karakter.');
      return;
    }
    try {
      await apiRequest(`/api/groups/${groupId}`, {
        method: 'PATCH',
        body: { name: editGroupName.trim() },
      });
      setEditingGroupId(null);
      onNotify('success', 'Nama kelompok berhasil diperbarui.');
      fetchGroups();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal mengubah nama kelompok.');
    }
  };

  const handleDeleteGroup = (group: EnrichedGroup) => {
    setConfirmState({
      open: true,
      title: `Hapus ${group.name}?`,
      description: 'Menghapus kelompok akan menghilangkan daftar keanggotaannya dari sesi aktif. Tindakan ini tidak dapat dibatalkan.',
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, open: false }));
        try {
          await apiRequest(`/api/groups/${group.id}`, { method: 'DELETE' });
          onNotify('success', `${group.name} berhasil dihapus.`);
          setSelectedGroupId('');
          fetchGroups();
        } catch (err) {
          onNotify('error', err instanceof Error ? err.message : 'Gagal menghapus kelompok.');
        }
      },
    });
  };

  const filteredGroups = groups.filter(
    (g) =>
      g.name.toLowerCase().includes(search.toLowerCase()) ||
      g.leaderName.toLowerCase().includes(search.toLowerCase()) ||
      g.kelas.toLowerCase().includes(search.toLowerCase()) ||
      g.members.some((m) => m.name.toLowerCase().includes(search.toLowerCase()))
  );

  const activeGroup = filteredGroups.find((g) => g.id === selectedGroupId) || filteredGroups[0] || null;
  const canManageActive =
    activeGroup && (user.role === 'guru' || (user.role === 'siswa' && user.groupId === activeGroup.id && user.isLeader));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {user.role === 'guru' ? 'Manajemen Seluruh Kelompok Belajar' : 'Kelompok Belajar Saya'}
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {user.role === 'guru'
              ? 'Pantau seluruh kelompok terdaftar, daftar anggota, status LKPD, dan nilai kelompok.'
              : 'Halaman ini hanya menampilkan kelompok Anda sendiri sesuai hak akses siswa.'}
          </p>
        </div>

        {user.role === 'guru' && (
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              aria-label="Cari kelompok atau nama siswa"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari kelompok atau siswa..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-64 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      ) : filteredGroups.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
          <Users className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="mt-3 font-semibold text-slate-900 dark:text-white">Tidak ada kelompok yang cocok</p>
          <p className="text-sm text-slate-500 mt-1">Ubah kata kunci pencarian atau tunggu siswa membuat kelompok baru.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Group List (All groups for Teacher; Own group for Student) */}
          {user.role === 'guru' && (
            <div className="lg:col-span-5 space-y-3">
              {filteredGroups.map((g) => {
                const isSelected = activeGroup?.id === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setSelectedGroupId(g.id)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all ${
                      isSelected
                        ? 'bg-blue-50/70 dark:bg-blue-950/50 border-[#155EEF]'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white">{g.name}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {g.kelas} · Ketua: {g.leaderName}
                        </p>
                      </div>
                      <span className="text-xs font-bold tabular-nums text-[#0F2854] dark:text-blue-300">
                        {g.members.length} siswa
                      </span>
                    </div>
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-300">
                        LKPD:{' '}
                        <strong className={g.lkpdStatus === 'submitted' || g.lkpdStatus === 'reviewed' ? 'text-[#0E6B4E]' : 'text-amber-600'}>
                          {g.lkpdStatus === 'reviewed'
                            ? 'Diulas'
                            : g.lkpdStatus === 'submitted'
                              ? 'Terkirim'
                              : g.lkpdStatus === 'draft'
                                ? 'Draf'
                                : 'Belum'}
                        </strong>
                      </span>
                      <span className="font-semibold tabular-nums text-[#0F2854] dark:text-blue-300">
                        Nilai: {g.assessmentScore !== null && g.assessmentScore !== undefined ? `${g.assessmentScore} (${g.assessmentPredicate})` : 'Belum dinilai'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* Active Group Detail Panel */}
          {activeGroup && (
            <div
              className={`${
                user.role === 'guru' ? 'lg:col-span-7' : 'lg:col-span-12'
              } bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-6`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex-1 min-w-0">
                  {editingGroupId === activeGroup.id ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        aria-label="Edit nama kelompok"
                        type="text"
                        value={editGroupName}
                        onChange={(e) => setEditGroupName(e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => handleRenameGroup(activeGroup.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#155EEF] text-white text-xs font-semibold"
                      >
                        Simpan
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingGroupId(null)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <>
                      <h3 className="text-xl font-bold text-slate-900 dark:text-white">{activeGroup.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                        Kelas {activeGroup.kelas} · Ketua Kelompok: <strong className="text-slate-700 dark:text-slate-200">{activeGroup.leaderName}</strong> ·{' '}
                        {activeGroup.members.length} anggota terdaftar
                      </p>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {canManageActive && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGroupId(activeGroup.id);
                        setEditGroupName(activeGroup.name);
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Ubah Nama
                    </button>
                  )}
                  {user.role === 'guru' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteGroup(activeGroup)}
                      className="px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-900 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 inline-flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onNavigate('lkpd')}
                    className="px-3.5 py-2 rounded-xl bg-[#0E6B4E] hover:bg-emerald-800 text-white text-xs font-semibold"
                  >
                    Buka LKPD
                  </button>
                </div>
              </div>

              {/* Members Table */}
              <div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white mb-3">
                  Daftar Anggota & Status Pengerjaan
                </h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="py-2 pr-4 font-semibold">Nama Siswa</th>
                        <th className="py-2 pr-4 font-semibold">Peran</th>
                        <th className="py-2 pr-4 font-semibold">Nilai Kuis</th>
                        <th className="py-2 pr-4 font-semibold">Refleksi</th>
                        {canManageActive && <th className="py-2 text-right font-semibold">Aksi</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {activeGroup.members.map((m) => (
                        <tr key={m.id}>
                          <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                            {m.name}
                            <span className="block text-xs font-normal text-slate-500">{m.kelas}</span>
                          </td>
                          <td className="py-3 pr-4 text-xs font-semibold">
                            <span className={m.role === 'ketua' ? 'text-[#D97706]' : 'text-slate-600 dark:text-slate-300'}>
                              {m.role === 'ketua' ? 'Ketua Kelompok' : 'Anggota'}
                            </span>
                          </td>
                          <td className="py-3 pr-4 tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                            {m.quizScore !== null && m.quizScore !== undefined ? `${m.quizScore}` : 'Belum'}
                          </td>
                          <td className="py-3 pr-4 text-xs">
                            {m.reflectionDone ? (
                              <span className="inline-flex items-center gap-1 text-[#0E6B4E] font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
                              </span>
                            ) : (
                              <span className="text-slate-400">Belum</span>
                            )}
                          </td>
                          {canManageActive && (
                            <td className="py-3 text-right">
                              {m.role !== 'ketua' ? (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveMember(activeGroup.id, m.id, m.name)}
                                  aria-label={`Hapus ${m.name}`}
                                  className="text-xs text-rose-600 hover:underline font-medium"
                                >
                                  Keluarkan
                                </button>
                              ) : (
                                <span className="text-xs text-slate-400">—</span>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Add Member Form (Leader or Teacher only) */}
              {canManageActive && (
                <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2 mb-3">
                    <UserPlus className="w-4 h-4 text-[#155EEF]" />
                    Tambah Anggota Kelompok
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <input
                      type="text"
                      aria-label="Nama lengkap anggota baru"
                      value={newMemberName}
                      onChange={(e) => setNewMemberName(e.target.value)}
                      placeholder="Nama lengkap siswa"
                      className="sm:col-span-6 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
                    />
                    <input
                      type="text"
                      aria-label="Kelas anggota baru"
                      value={newMemberKelas}
                      onChange={(e) => setNewMemberKelas(e.target.value)}
                      placeholder="XII IPA 1"
                      className="sm:col-span-3 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddMember(activeGroup.id)}
                      className="sm:col-span-3 py-2 px-4 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      Tambah
                    </button>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Sistem otomatis menolak siswa yang sudah terdaftar di kelompok lain.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        description={confirmState.description}
        confirmLabel="Ya, Hapus"
        danger
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, open: false }))}
      />
    </div>
  );
};

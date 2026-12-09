import React, { useEffect, useState } from 'react';
import { Edit3, Megaphone, Plus, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client';
import { Announcement, AuthUser } from '../types/portal';
import { ConfirmModal } from './ui/ToastAndModal';

interface AnnouncementsModuleProps {
  user: AuthUser;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
}

export const AnnouncementsModule: React.FC<AnnouncementsModuleProps> = ({ user, onNotify }) => {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [priority, setPriority] = useState<'tinggi' | 'normal' | 'info'>('normal');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Announcement | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ announcements: Announcement[] }>('/api/announcements');
      setItems(res.announcements);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat pengumuman.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setDate(new Date().toISOString().slice(0, 10));
    setPriority('normal');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingId) {
        await apiRequest(`/api/announcements/${editingId}`, {
          method: 'PUT',
          body: { title, content, date, priority },
        });
        onNotify('success', 'Pengumuman berhasil diperbarui.');
      } else {
        await apiRequest('/api/announcements', {
          method: 'POST',
          body: { title, content, date, priority },
        });
        onNotify('success', 'Pengumuman baru dipublikasikan ke semua dashboard.');
      }
      resetForm();
      load();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan pengumuman.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/announcements/${deleteTarget.id}`, { method: 'DELETE' });
      onNotify('success', 'Pengumuman dihapus.');
      setDeleteTarget(null);
      load();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menghapus pengumuman.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Pengumuman Pembelajaran</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {user.role === 'guru'
            ? 'Buat, sunting, atau hapus pengumuman untuk ditampilkan pada Dashboard Guru dan Siswa.'
            : 'Informasi terbaru dari guru pengampu PAI-BP & KKA.'}
        </p>
      </div>

      {user.role === 'guru' && (
        <form
          onSubmit={handleSave}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#155EEF]" />
            {editingId ? 'Sunting Pengumuman' : 'Buat Pengumuman Baru'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label htmlFor="ann-title" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Judul Pengumuman
              </label>
              <input
                id="ann-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Batas Waktu Pengumpulan LKPD Kelompok"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <label htmlFor="ann-date" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Tanggal
              </label>
              <input
                id="ann-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div className="md:col-span-3">
              <label htmlFor="ann-priority" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Prioritas
              </label>
              <select
                id="ann-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as 'tinggi' | 'normal' | 'info')}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              >
                <option value="tinggi">Tinggi (Penting)</option>
                <option value="normal">Normal</option>
                <option value="info">Informasi</option>
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="ann-content" className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Isi Pengumuman
            </label>
            <textarea
              id="ann-content"
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tuliskan arahan pembelajaran untuk siswa..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold"
              >
                Batal Edit
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white text-xs font-semibold"
            >
              {saving ? 'Menyimpan...' : editingId ? 'Simpan Perubahan' : 'Publikasikan Pengumuman'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="h-48 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      ) : (
        <div className="space-y-3">
          {items.map((ann) => (
            <div
              key={ann.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 flex flex-wrap items-start justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <Megaphone className="w-3.5 h-3.5 text-[#D97706]" />
                  <span>{ann.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{ann.author}</span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`font-semibold ${
                      ann.priority === 'tinggi' ? 'text-rose-600' : 'text-[#155EEF] dark:text-blue-400'
                    }`}
                  >
                    {ann.priority === 'tinggi' ? 'Prioritas Tinggi' : ann.priority === 'normal' ? 'Normal' : 'Informasi'}
                  </span>
                </div>
                <h3 className="font-bold text-base text-slate-900 dark:text-white">{ann.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{ann.content}</p>
              </div>
              {user.role === 'guru' && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    aria-label={`Sunting ${ann.title}`}
                    onClick={() => {
                      setEditingId(ann.id);
                      setTitle(ann.title);
                      setContent(ann.content);
                      setDate(ann.date);
                      setPriority(ann.priority);
                    }}
                    className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Hapus ${ann.title}`}
                    onClick={() => setDeleteTarget(ann)}
                    className="p-2 rounded-lg border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="w-4 h-4 text-rose-600" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Hapus Pengumuman?"
        description={`Pengumuman "${deleteTarget?.title || ''}" akan dihapus dari Dashboard Guru dan Siswa.`}
        confirmLabel="Ya, Hapus"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

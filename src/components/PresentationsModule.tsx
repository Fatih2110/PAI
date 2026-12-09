import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Download,
  FileUp,
  Link2,
  Maximize2,
  Minimize2,
  Presentation,
  Trash2,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { AuthUser, PresentationItem } from '../types/portal';
import { ConfirmModal } from './ui/ToastAndModal';

interface PresentationsModuleProps {
  user: AuthUser;
  onNotify: (type: 'success' | 'error' | 'info', message: string) => void;
  onBackToDashboard: () => void;
}

export const PresentationsModule: React.FC<PresentationsModuleProps> = ({
  user,
  onNotify,
  onBackToDashboard,
}) => {
  const [presentations, setPresentations] = useState<PresentationItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const [slideIdx, setSlideIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showUploadPanel, setShowUploadPanel] = useState(false);
  const [uploadTab, setUploadTab] = useState<'file' | 'embed'>('file');

  // Upload form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [order, setOrder] = useState(2);
  const [file, setFile] = useState<File | null>(null);
  const [embedUrl, setEmbedUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PresentationItem | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);

  const loadPresentations = async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ presentations: PresentationItem[] }>('/api/presentations');
      setPresentations(res.presentations);
      if (res.presentations.length > 0 && !activeId) {
        setActiveId(res.presentations[0].id);
      }
      setOrder(res.presentations.length + 1);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal memuat daftar presentasi.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPresentations();
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const activePres = presentations.find((p) => p.id === activeId) || presentations[0] || null;
  const totalSlides = activePres?.slides?.length || 1;
  const currentSlide = activePres?.slides?.[Math.min(slideIdx, totalSlides - 1)] || null;

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && stageRef.current) {
        await stageRef.current.requestFullscreen();
      } else if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      setIsFullscreen((prev) => !prev);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onNotify('error', 'Judul presentasi wajib diisi.');
      return;
    }
    setUploading(true);
    try {
      if (uploadTab === 'file') {
        if (!file) {
          onNotify('error', 'Pilih file .pptx, .ppt, atau .pdf terlebih dahulu.');
          setUploading(false);
          return;
        }
        const fd = new FormData();
        fd.append('file', file);
        fd.append('title', title.trim());
        fd.append('description', description.trim());
        fd.append('order', String(order));
        const res = await apiRequest<{ presentation: PresentationItem }>('/api/presentations/upload', {
          method: 'POST',
          formData: fd,
        });
        setActiveId(res.presentation.id);
        setSlideIdx(0);
        onNotify('success', `Presentasi "${res.presentation.title}" berhasil diunggah dan siap ditayangkan.`);
      } else {
        const res = await apiRequest<{ presentation: PresentationItem }>('/api/presentations/embed', {
          method: 'POST',
          body: { title: title.trim(), description: description.trim(), embedUrl: embedUrl.trim(), order },
        });
        setActiveId(res.presentation.id);
        setSlideIdx(0);
        onNotify('success', `Presentasi "${res.presentation.title}" berhasil ditambahkan.`);
      }
      setTitle('');
      setDescription('');
      setFile(null);
      setEmbedUrl('');
      setShowUploadPanel(false);
      loadPresentations();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menyimpan presentasi.');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await apiRequest(`/api/presentations/${deleteTarget.id}`, { method: 'DELETE' });
      onNotify('success', `Presentasi "${deleteTarget.title}" dihapus.`);
      setDeleteTarget(null);
      setActiveId('');
      loadPresentations();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Gagal menghapus presentasi.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Presentasi Pembelajaran</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {user.role === 'guru'
              ? 'Unggah file PPTX/PDF atau tautan Google Slides agar seluruh siswa dapat menyimak langsung di dalam aplikasi.'
              : 'Materi presentasi resmi yang dibagikan oleh guru pengampu PAI-BP & KKA.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Dashboard
          </button>
          {user.role === 'guru' && (
            <button
              type="button"
              onClick={() => setShowUploadPanel((v) => !v)}
              className="px-4 py-2 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FileUp className="w-4 h-4" />
              {showUploadPanel ? 'Tutup Form Unggah' : 'Unggah PPT / PDF / Slides'}
            </button>
          )}
        </div>
      </div>

      {/* Teacher Upload Panel */}
      {user.role === 'guru' && showUploadPanel && (
        <form
          onSubmit={handleUploadSubmit}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl w-fit">
            <button
              type="button"
              onClick={() => setUploadTab('file')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                uploadTab === 'file' ? 'bg-white dark:bg-slate-900 text-[#0F2854] dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <FileUp className="w-3.5 h-3.5" />
              Unggah File PPTX / PDF
            </button>
            <button
              type="button"
              onClick={() => setUploadTab('embed')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 ${
                uploadTab === 'embed' ? 'bg-white dark:bg-slate-900 text-[#0F2854] dark:text-white shadow-xs' : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              Tautan Google Slides
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label htmlFor="pres-title" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Judul Presentasi
              </label>
              <input
                id="pres-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Pertemuan 1 — Kaidah Hijab dan Studi Kasus"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div className="md:col-span-4">
              <label htmlFor="pres-desc" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Deskripsi Singkat
              </label>
              <input
                id="pres-desc"
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ringkasan materi slide"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label htmlFor="pres-order" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Urutan
              </label>
              <input
                id="pres-order"
                type="number"
                min={1}
                value={order}
                onChange={(e) => setOrder(Number(e.target.value) || 1)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
              />
            </div>
          </div>

          {uploadTab === 'file' ? (
            <div>
              <label htmlFor="pres-file" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                Pilih File Presentasi (.pptx, .ppt, atau .pdf · maks. 25 MB)
              </label>
              <input
                id="pres-file"
                type="file"
                accept=".pptx,.ppt,.pdf"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-slate-600 dark:text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-[#155EEF] hover:file:bg-blue-100"
              />
              <p className="mt-1.5 text-xs text-slate-500">
                File .pptx otomatis diekstrak menjadi slide interaktif di dalam aplikasi, sedangkan .pdf ditampilkan di
                viewer layar penuh.
              </p>
            </div>
          ) : (
            <div>
              <label htmlFor="pres-embed" className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                URL Embed Google Slides (https://docs.google.com/presentation/d/.../embed)
              </label>
              <input
                id="pres-embed"
                type="url"
                required
                value={embedUrl}
                onChange={(e) => setEmbedUrl(e.target.value)}
                placeholder="https://docs.google.com/presentation/d/ID/embed?start=false"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm"
              />
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading}
              className="px-5 py-2.5 rounded-xl bg-[#0E6B4E] hover:bg-emerald-800 text-white text-sm font-semibold disabled:opacity-60"
            >
              {uploading ? 'Mengunggah...' : 'Simpan & Tayangkan Presentasi'}
            </button>
          </div>
        </form>
      )}

      {/* Presentation Switcher */}
      {!loading && presentations.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {presentations.map((p) => (
            <div key={p.id} className="inline-flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setActiveId(p.id);
                  setSlideIdx(0);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                  activePres?.id === p.id
                    ? 'bg-[#0F2854] text-white border-[#0F2854]'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-[#155EEF]'
                }`}
              >
                {p.order}. {p.title}
              </button>
              {user.role === 'guru' && p.type !== 'builtin' && (
                <button
                  type="button"
                  onClick={() => setDeleteTarget(p)}
                  aria-label={`Hapus presentasi ${p.title}`}
                  className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Large Presentation Viewer Stage */}
      {loading ? (
        <div className="h-[480px] rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      ) : activePres ? (
        <div
          ref={stageRef}
          className={`bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col ${
            isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''
          }`}
        >
          {/* Viewer Top Control Bar */}
          <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 bg-[#FAFBFD] dark:bg-slate-950">
            <div className="min-w-0">
              <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">{activePres.title}</h3>
              <p className="text-xs text-slate-500 truncate">
                Diunggah oleh {activePres.uploadedBy} · {activePres.description}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {user.role === 'guru' && activePres.fileUrl && (
                <a
                  href={activePres.fileUrl}
                  download={activePres.fileName || 'presentasi'}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Unduh File
                </a>
              )}
              <button
                type="button"
                onClick={toggleFullscreen}
                className="px-3 py-1.5 rounded-lg bg-[#0F2854] hover:bg-[#155EEF] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
                {isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
              </button>
            </div>
          </div>

          {/* Stage Canvas */}
          {activePres.type === 'pdf' && activePres.fileUrl ? (
            <iframe
              src={activePres.fileUrl}
              title={activePres.title}
              className="w-full flex-1 min-h-[540px] bg-slate-100"
            />
          ) : activePres.type === 'embed' && activePres.embedUrl ? (
            <iframe
              src={activePres.embedUrl}
              title={activePres.title}
              className="w-full flex-1 min-h-[540px] bg-slate-100"
              allowFullScreen
            />
          ) : currentSlide ? (
            <div className="flex-1 min-h-[460px] p-8 lg:p-12 bg-gradient-to-br from-[#0B2545] via-[#0F2854] to-[#163B7A] text-white flex flex-col justify-between">
              <div className="max-w-4xl mx-auto w-full">
                <p className="text-xs font-semibold tracking-wider text-amber-300">
                  SLIDE {slideIdx + 1} DARI {totalSlides} · MAWARIS LEARNING PORTAL
                </p>
                <h4 className="mt-3 text-2xl lg:text-4xl font-extrabold leading-tight">{currentSlide.title}</h4>
                {currentSlide.subtitle && (
                  <p className="mt-2 text-base text-blue-200">{currentSlide.subtitle}</p>
                )}

                {currentSlide.arabic && (
                  <div className="mt-6 p-5 rounded-xl bg-white/10 border border-white/15">
                    <p className="font-arabic text-2xl lg:text-3xl text-amber-200 text-right leading-loose">
                      {currentSlide.arabic}
                    </p>
                    {currentSlide.arabicRef && (
                      <p className="mt-1 text-xs text-blue-200">{currentSlide.arabicRef}</p>
                    )}
                  </div>
                )}

                <ul className="mt-6 space-y-3 text-sm lg:text-base text-blue-50 leading-relaxed">
                  {currentSlide.bullets.map((b, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span className="w-6 h-6 rounded-full bg-amber-400/20 text-amber-300 font-mono-tabular text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {currentSlide.notes && (
                <div className="max-w-4xl mx-auto w-full mt-8 pt-4 border-t border-white/15 text-xs text-blue-200">
                  Catatan Guru: {currentSlide.notes}
                </div>
              )}
            </div>
          ) : null}

          {/* Bottom Slide Navigation Bar */}
          {(activePres.type === 'builtin' || activePres.type === 'pptx') && (
            <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-white dark:bg-slate-900">
              <button
                type="button"
                disabled={slideIdx <= 0}
                onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 inline-flex items-center gap-1.5"
              >
                <ChevronLeft className="w-4 h-4" />
                Slide Sebelumnya
              </button>

              <span className="font-mono-tabular text-xs font-bold text-slate-700 dark:text-slate-200">
                Halaman {slideIdx + 1} / {totalSlides}
              </span>

              <button
                type="button"
                disabled={slideIdx >= totalSlides - 1}
                onClick={() => setSlideIdx((i) => Math.min(totalSlides - 1, i + 1))}
                className="px-4 py-2 rounded-xl bg-[#155EEF] hover:bg-[#0F3D91] text-white text-xs font-semibold disabled:opacity-40 inline-flex items-center gap-1.5"
              >
                Slide Berikutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center">
          <Presentation className="w-10 h-10 text-slate-400 mx-auto" />
          <p className="mt-3 font-semibold text-slate-900 dark:text-white">Belum ada presentasi tersedia</p>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title={`Hapus "${deleteTarget?.title || ''}"?`}
        description="Presentasi yang dihapus tidak lagi tampil di halaman guru maupun siswa."
        confirmLabel="Ya, Hapus"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

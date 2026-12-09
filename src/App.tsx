import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Calculator,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  FileText,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquareHeart,
  Moon,
  Presentation,
  RefreshCw,
  Search,
  Settings,
  Sun,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { apiRequest, setAuthToken } from './api/client';
import { AuthUser, TimerState } from './types/portal';
import { computeTimerSnapshot } from './utils/timer';
import { AuthScreen } from './components/AuthScreen';
import { TeacherDashboard, TeacherOverviewData } from './components/TeacherDashboard';
import { StudentDashboard, StudentOverviewData } from './components/StudentDashboard';
import { TimerModule } from './components/TimerModule';
import { GroupsModule } from './components/GroupsModule';
import { PresentationsModule } from './components/PresentationsModule';
import { MaterialsModule } from './components/MaterialsModule';
import { CalculatorModule } from './components/CalculatorModule';
import { LkpdModule } from './components/LkpdModule';
import { QuizModule } from './components/QuizModule';
import { AssessmentModule } from './components/AssessmentModule';
import { ReflectionModule } from './components/ReflectionModule';
import { ReportsModule } from './components/ReportsModule';
import { AnnouncementsModule } from './components/AnnouncementsModule';
import { SheetsSettingsModule } from './components/SheetsSettingsModule';
import { ToastContainer, ToastItem } from './components/ui/ToastAndModal';

interface NavItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  teacherOnly?: boolean;
}

const TEACHER_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'timer', label: 'Timer 50 Menit', icon: Clock },
  { id: 'kelompok', label: 'Kelompok Belajar', icon: Users },
  { id: 'materi', label: 'Materi Mawaris', icon: BookOpen },
  { id: 'presentasi', label: 'Presentasi PPT', icon: Presentation },
  { id: 'kalkulator', label: 'Kalkulator Waris', icon: Calculator },
  { id: 'lkpd', label: 'LKPD Kelompok', icon: FileText },
  { id: 'kuis', label: 'Kuis Interaktif', icon: ClipboardCheck },
  { id: 'penilaian', label: 'Penilaian Rubrik', icon: Award },
  { id: 'refleksi', label: 'Refleksi Siswa', icon: MessageSquareHeart },
  { id: 'laporan', label: 'Laporan & Ekspor', icon: FileSpreadsheet, teacherOnly: true },
  { id: 'pengumuman', label: 'Pengumuman', icon: Megaphone, teacherOnly: true },
  { id: 'pengaturan', label: 'Pengaturan Sheets', icon: Settings, teacherOnly: true },
];

const STUDENT_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'materi', label: 'Materi Mawaris', icon: BookOpen },
  { id: 'presentasi', label: 'Presentasi PPT', icon: Presentation },
  { id: 'kelompok', label: 'Kelompok Saya', icon: Users },
  { id: 'lkpd', label: 'LKPD Kelompok', icon: FileText },
  { id: 'kalkulator', label: 'Kalkulator Waris', icon: Calculator },
  { id: 'kuis', label: 'Kuis Interaktif', icon: ClipboardCheck },
  { id: 'refleksi', label: 'Refleksi Saya', icon: MessageSquareHeart },
  { id: 'penilaian', label: 'Hasil Penilaian', icon: Award },
];

export function App() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const [globalSearch, setGlobalSearch] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const [teacherOverview, setTeacherOverview] = useState<TeacherOverviewData | null>(null);
  const [studentOverview, setStudentOverview] = useState<StudentOverviewData | null>(null);
  const [loadingOverview, setLoadingOverview] = useState(false);

  // Server-synchronized 50-minute timer
  const [timerState, setTimerState] = useState<TimerState | null>(null);
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [tickNow, setTickNow] = useState(() => Date.now());

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((type: ToastItem['type'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-1), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, type === 'error' ? 4500 : 2800);
  }, []);

  // Dark mode sync on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Online/offline listeners
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const syncTimerFromServer = useCallback(async () => {
    try {
      const t = await apiRequest<TimerState>('/api/timer');
      if (t.serverNow) {
        setClockOffsetMs(t.serverNow - Date.now());
      }
      setTimerState(t);
    } catch {
      // ignore transient poll error
    }
  }, []);

  const loadOverview = useCallback(async () => {
    if (!user) return;
    setLoadingOverview(true);
    try {
      if (user.role === 'guru') {
        const res = await apiRequest<TeacherOverviewData & { timer: TimerState }>('/api/dashboard/overview');
        setTeacherOverview(res);
        if (res.timer) {
          if (res.timer.serverNow) setClockOffsetMs(res.timer.serverNow - Date.now());
          setTimerState(res.timer);
        }
      } else {
        const res = await apiRequest<StudentOverviewData & { timer: TimerState }>('/api/dashboard/overview');
        setStudentOverview(res);
        if (res.timer) {
          if (res.timer.serverNow) setClockOffsetMs(res.timer.serverNow - Date.now());
          setTimerState(res.timer);
        }
      }
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Gagal memuat ringkasan dashboard.');
    } finally {
      setLoadingOverview(false);
    }
  }, [user, notify]);

  useEffect(() => {
    if (!user) return;
    loadOverview();
    const poll = setInterval(syncTimerFromServer, 5000);
    return () => clearInterval(poll);
  }, [user, loadOverview, syncTimerFromServer]);

  // 1-second local UI tick synchronized against server clock offset
  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => setTickNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, [user]);

  const computedTimer = useMemo(() => {
    if (!timerState) return null;
    return computeTimerSnapshot(timerState, tickNow + clockOffsetMs);
  }, [timerState, tickNow, clockOffsetMs]);

  const navItems = user?.role === 'guru' ? TEACHER_NAV : STUDENT_NAV;

  const handleNavigate = (tab: string) => {
    // Enforce RBAC client-side as well (server also enforces)
    if (user?.role === 'siswa' && ['laporan', 'pengumuman', 'pengaturan', 'timer'].includes(tab)) {
      notify('error', 'Halaman ini hanya dapat diakses oleh Guru.');
      return;
    }
    setActiveTab(tab);
    setMobileMenuOpen(false);
    if (tab === 'dashboard') {
      loadOverview();
    }
  };

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim().toLowerCase();
    if (!q) return;
    const match = navItems.find((n) => n.label.toLowerCase().includes(q) || n.id.includes(q));
    if (match) {
      handleNavigate(match.id);
      setGlobalSearch('');
    } else if (q.includes('waris') || q.includes('hitung') || q.includes('aul') || q.includes('radd')) {
      handleNavigate('kalkulator');
      setGlobalSearch('');
    } else if (q.includes('nisa') || q.includes('ayat') || q.includes('hijab') || q.includes('tirkah')) {
      handleNavigate('materi');
      setGlobalSearch('');
    } else {
      notify('info', `Membuka Materi Mawaris untuk pencarian "${globalSearch}".`);
      handleNavigate('materi');
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setActiveTab('dashboard');
    setTeacherOverview(null);
    setStudentOverview(null);
    notify('info', 'Anda telah keluar dari portal.');
  };

  if (!user) {
    return (
      <>
        <AuthScreen
          onAuthenticated={(loggedInUser) => {
            setUser(loggedInUser);
            setActiveTab('dashboard');
          }}
          onNotify={notify}
        />
        <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
      </>
    );
  }

  const activeNavLabel = navItems.find((n) => n.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-[#F4F7FB] dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Left Sidebar Navigation (Matching Reference Portal) */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-40 h-screen w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 no-print ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand Lockup */}
          <div className="px-5 py-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0F2854] to-[#155EEF] text-white flex items-center justify-center font-extrabold text-base shrink-0">
                M
              </div>
              <div className="min-w-0">
                <p className="font-extrabold text-sm tracking-tight text-[#0F2854] dark:text-white truncate">
                  MAWARIS
                </p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">Learning Portal</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="Tutup menu navigasi"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav Links */}
          <nav aria-label="Menu utama portal" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-[#155EEF] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Inspiration Card & Logout (matching reference bottom-left card) */}
        <div className="p-3.5 space-y-3 border-t border-slate-100 dark:border-slate-800">
          <div className="p-3.5 rounded-xl bg-[#EEF4FF] dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/60">
            <p className="text-xs font-extrabold text-[#0F2854] dark:text-blue-200">Ilmu · Adil · Amanah</p>
            <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-snug">
              Menjaga hak keluarga dengan ilmu, menjaga persaudaraan dengan amanah.
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 dark:hover:bg-rose-950/40 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Keluar Portal
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Application Header */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800 px-4 lg:px-7 py-3.5 no-print">
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <button
                type="button"
                aria-label="Buka menu navigasi"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="min-w-0">
                <h1 className="text-base lg:text-lg font-extrabold text-[#0F2854] dark:text-white truncate">
                  {activeNavLabel}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:block">
                  Mawaris Learning Portal · PAI-BP Kelas XII · SMA Pesantren Terpadu Hayatan Thayyibah
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              {/* Quick Search */}
              <form onSubmit={handleGlobalSearchSubmit} className="relative hidden md:block">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  aria-label="Cari materi atau fitur portal"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Cari materi, kalkulator, kuis..."
                  className="w-56 pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-[#F4F7FB] dark:bg-slate-950 text-xs focus:outline-none focus:ring-2 focus:ring-[#155EEF]"
                />
              </form>

              {/* Live Synced Timer Indicator */}
              <button
                type="button"
                onClick={() => (user.role === 'guru' ? handleNavigate('timer') : handleNavigate('dashboard'))}
                title="Timer Sesi 50 Menit Tersinkronisasi"
                className="px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#EEF4FF] dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-xs font-mono-tabular font-bold text-[#0F2854] dark:text-blue-200 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Clock className="w-3.5 h-3.5 text-[#155EEF]" />
                {computedTimer?.formattedRemaining || '50:00'}
              </button>

              {/* Online/Offline Indicator */}
              <span
                title={isOnline ? 'Koneksi Online' : 'Koneksi Offline'}
                className={`hidden sm:inline-flex items-center gap-1 text-xs font-medium px-2 py-1 ${
                  isOnline ? 'text-[#0E6B4E] dark:text-emerald-400' : 'text-rose-600'
                }`}
              >
                {isOnline ? <Wifi className="w-4 h-4" /> : <WifiOff className="w-4 h-4" />}
              </span>

              {/* Refresh Current Data */}
              <button
                type="button"
                aria-label="Muat ulang data terbaru"
                onClick={() => {
                  loadOverview();
                  syncTimerFromServer();
                  notify('info', 'Data pembelajaran disegarkan.');
                }}
                className="hidden sm:inline-flex p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RefreshCw className="w-4 h-4" />
              </button>

              {/* Dark Mode Toggle */}
              <button
                type="button"
                aria-label={darkMode ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
                onClick={() => setDarkMode((d) => !d)}
                className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
              </button>

              {/* Notifications Popover */}
              <div className="relative">
                <button
                  type="button"
                  aria-label="Buka notifikasi aktivitas"
                  onClick={() => setNotifOpen((o) => !o)}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Bell className="w-4 h-4" />
                </button>
                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-4 z-50">
                    <div className="flex items-center justify-between mb-2">
                      <p className="font-bold text-xs text-slate-900 dark:text-white">Aktivitas & Pengumuman</p>
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        className="text-xs text-slate-400 hover:text-slate-600"
                      >
                        Tutup
                      </button>
                    </div>
                    <div className="space-y-2.5 max-h-64 overflow-y-auto text-xs">
                      {user.role === 'guru'
                        ? (teacherOverview?.activityLogs || []).slice(0, 6).map((log) => (
                            <div key={log.id} className="pb-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                              <p className="font-semibold text-slate-900 dark:text-white">{log.actor}</p>
                              <p className="text-slate-600 dark:text-slate-300">{log.detail}</p>
                            </div>
                          ))
                        : (studentOverview?.announcements || []).slice(0, 4).map((ann) => (
                            <div key={ann.id} className="pb-2 border-b last:border-b-0 border-slate-100 dark:border-slate-800">
                              <p className="font-semibold text-slate-900 dark:text-white">{ann.title}</p>
                              <p className="text-slate-600 dark:text-slate-300">{ann.content}</p>
                            </div>
                          ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User Avatar & Name */}
              <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-slate-200 dark:border-slate-800">
                <div className="w-8 h-8 rounded-full bg-[#0F2854] text-white flex items-center justify-center text-xs font-bold">
                  {user.name.charAt(0)}
                </div>
                <div className="text-left leading-tight">
                  <p className="text-xs font-bold text-slate-900 dark:text-white max-w-[130px] truncate">{user.name}</p>
                  <p className="text-[11px] text-slate-500">{user.role === 'guru' ? 'Guru Pengampu' : user.kelas}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Active Module Content Viewport */}
        <main className="flex-1 p-4 lg:p-7 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && user.role === 'guru' && (
            <TeacherDashboard
              user={user}
              data={teacherOverview}
              loading={loadingOverview}
              timerState={timerState}
              computedTimer={computedTimer}
              darkMode={darkMode}
              onNavigate={handleNavigate}
            />
          )}
          {activeTab === 'dashboard' && user.role === 'siswa' && (
            <StudentDashboard
              user={user}
              data={studentOverview}
              loading={loadingOverview}
              timerState={timerState}
              computedTimer={computedTimer}
              onNavigate={handleNavigate}
            />
          )}
          {activeTab === 'timer' && user.role === 'guru' && (
            <TimerModule
              user={user}
              timerState={timerState}
              computedTimer={computedTimer}
              onTimerUpdated={(next) => {
                if (next.serverNow) setClockOffsetMs(next.serverNow - Date.now());
                setTimerState(next);
              }}
              onNotify={notify}
            />
          )}
          {activeTab === 'kelompok' && (
            <GroupsModule user={user} onNotify={notify} onNavigate={handleNavigate} />
          )}
          {activeTab === 'materi' && (
            <MaterialsModule onOpenCalculator={() => handleNavigate('kalkulator')} />
          )}
          {activeTab === 'presentasi' && (
            <PresentationsModule
              user={user}
              onNotify={notify}
              onBackToDashboard={() => handleNavigate('dashboard')}
            />
          )}
          {activeTab === 'kalkulator' && <CalculatorModule darkMode={darkMode} onNotify={notify} />}
          {activeTab === 'lkpd' && <LkpdModule user={user} onNotify={notify} />}
          {activeTab === 'kuis' && <QuizModule user={user} darkMode={darkMode} onNotify={notify} />}
          {activeTab === 'penilaian' && <AssessmentModule user={user} onNotify={notify} />}
          {activeTab === 'refleksi' && <ReflectionModule user={user} onNotify={notify} />}
          {activeTab === 'laporan' && user.role === 'guru' && (
            <ReportsModule darkMode={darkMode} onNotify={notify} />
          )}
          {activeTab === 'pengumuman' && user.role === 'guru' && (
            <AnnouncementsModule user={user} onNotify={notify} />
          )}
          {activeTab === 'pengaturan' && user.role === 'guru' && (
            <SheetsSettingsModule onNotify={notify} />
          )}
        </main>

        {/* Quiet Footer */}
        <footer className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-slate-500 dark:text-slate-400 no-print">
          <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
            <span>© 2026 Mawaris Learning Portal · SMA Pesantren Terpadu Hayatan Thayyibah, Sukabumi</span>
            <span>PAI-BP: Muliayawan Gumilar, M.Pd. · KKA: Muhammad Ridwan Saputra, S.Kom.</span>
          </div>
        </footer>
      </div>

      <ToastContainer toasts={toasts} onDismiss={(id) => setToasts((p) => p.filter((t) => t.id !== id))} />
    </div>
  );
}

export default App;

import React, { useEffect, useState } from 'react';
import { BookOpen, Download, Globe, Share, ShieldCheck, Smartphone, WifiOff, Zap } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const WEB_MODE_KEY = 'bukuqu_web_mode';

// Module-level capture so beforeinstallprompt is preserved after splash unmounts
let cachedInstallPrompt: BeforeInstallPromptEvent | null = null;
let installedInSession = false;
const promptListeners = new Set<() => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    cachedInstallPrompt = e as BeforeInstallPromptEvent;
    promptListeners.forEach((fn) => fn());
  });
  window.addEventListener('appinstalled', () => {
    cachedInstallPrompt = null;
    installedInSession = true;
    promptListeners.forEach((fn) => fn());
  });
}

function usePwaInstallPrompt() {
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    const cb = () => forceUpdate((n) => n + 1);
    promptListeners.add(cb);
    return () => {
      promptListeners.delete(cb);
    };
  }, []);

  const triggerInstall = async (): Promise<'accepted' | 'dismissed' | 'manual'> => {
    if (!cachedInstallPrompt) return 'manual';
    const promptEvent = cachedInstallPrompt;
    cachedInstallPrompt = null;
    await promptEvent.prompt();
    const choice = await promptEvent.userChoice;
    if (choice.outcome === 'accepted') {
      installedInSession = true;
    }
    promptListeners.forEach((fn) => fn());
    return choice.outcome;
  };

  return {
    canNativePrompt: Boolean(cachedInstallPrompt),
    isInstalled: installedInSession || isRunningStandalone(),
    triggerInstall,
  };
}

export function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function shouldShowPwaPage(): boolean {
  if (typeof window === 'undefined') return false;
  return !isRunningStandalone() && window.sessionStorage.getItem(WEB_MODE_KEY) !== '1';
}

function isIosDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

interface StartupSplashPwaProps {
  isHydrated: boolean;
  warungName?: string;
  onReveal: () => void;
  onComplete: () => void;
}

export const StartupSplashPwa: React.FC<StartupSplashPwaProps> = ({
  isHydrated,
  warungName,
  onReveal,
  onComplete,
}) => {
  const { isInstalled, triggerInstall } = usePwaInstallPrompt();
  const [imgErr, setImgErr] = useState(false);
  const [minSplashDone, setMinSplashDone] = useState(false);
  const [needsPwa] = useState<boolean>(() => shouldShowPwaPage());
  const [phase, setPhase] = useState<'splash' | 'pwa' | 'exiting'>('splash');
  const [showManualGuide, setShowManualGuide] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (isInstalled && phase === 'pwa') {
      setPhase('exiting');
    }
  }, [isInstalled, phase]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minMs = prefersReduced ? 300 : 760;
    const timer = window.setTimeout(() => setMinSplashDone(true), minMs);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isHydrated || !minSplashDone || phase !== 'splash') return;
    setPhase(needsPwa ? 'pwa' : 'exiting');
  }, [isHydrated, minSplashDone, needsPwa, phase]);

  useEffect(() => {
    if (phase !== 'exiting') return;
    onReveal();
    const unmountTimer = window.setTimeout(() => onComplete(), 270);
    return () => window.clearTimeout(unmountTimer);
  }, [phase, onReveal, onComplete]);

  const handleInstall = async () => {
    setInstalling(true);
    try {
      const outcome = await triggerInstall();
      if (outcome === 'accepted') {
        setPhase('exiting');
      } else if (outcome === 'manual') {
        setShowManualGuide(true);
      }
    } finally {
      setInstalling(false);
    }
  };

  const handleContinueWeb = () => {
    try {
      window.sessionStorage.setItem(WEB_MODE_KEY, '1');
    } catch {
      // ignore storage errors
    }
    setPhase('exiting');
  };

  const isPwa = phase === 'pwa';
  const ios = isIosDevice();

  return (
    <div
      role={isPwa ? 'dialog' : 'status'}
      aria-modal={isPwa ? true : undefined}
      aria-label={isPwa ? 'Pasang BukuQu' : 'Memuat BukuQu'}
      className={`fixed inset-0 z-[80] hero-card-emerald text-white flex flex-col items-center justify-center px-xl py-2xl overflow-y-auto ${
        phase === 'exiting' ? 'splash-exit' : ''
      }`}
    >
      <div className="w-full max-w-[400px] flex flex-col items-center text-center">
        {/* Dead-center Splash Brand Block -> glides upward as PWA panel expands */}
        <div className="splash-logo-enter flex flex-col items-center gap-md">
          {!imgErr ? (
            <img
              src="/icons/icon-192.png"
              alt="Logo BukuQu"
              width={88}
              height={88}
              onError={() => setImgErr(true)}
              className={`rounded-[24px] object-cover shadow-[0_14px_34px_rgba(0,0,0,0.3)] ring-2 ring-white/25 transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                isPwa ? 'w-[72px] h-[72px] rounded-[20px]' : 'w-[88px] h-[88px]'
              }`}
            />
          ) : (
            <div className="w-[84px] h-[84px] rounded-[24px] bg-white text-primary flex items-center justify-center shadow-[0_14px_34px_rgba(0,0,0,0.3)]">
              <BookOpen className="w-11 h-11" aria-hidden="true" />
            </div>
          )}

          <div className="flex flex-col gap-xs">
            <h1 className="font-headline text-brand-lg text-white tracking-tight">BukuQu</h1>
            <p className="font-label text-label-sm text-white/80">
              {warungName || 'Catatan kas & penjualan harian'}
            </p>
          </div>

          {/* Splash progress bar collapses smoothly once PWA content enters */}
          <div
            aria-hidden={isPwa}
            className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
              isPwa ? 'grid-rows-[0fr] opacity-0 mt-0' : 'grid-rows-[1fr] opacity-100 mt-xs'
            }`}
          >
            <div className="overflow-hidden">
              <div className="w-[148px] h-[4px] rounded-full bg-white/20 overflow-hidden">
                <div className="splash-progress-fill h-full w-full origin-left rounded-full bg-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Collapsible PWA Section: 0fr during splash (keeps logo dead-center), 1fr during PWA */}
        <div
          aria-hidden={!isPwa}
          className={`w-full grid transition-[grid-template-rows,opacity,margin] duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] ${
            isPwa
              ? 'grid-rows-[1fr] opacity-100 mt-xl pointer-events-auto'
              : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none select-none'
          }`}
        >
          <div className="overflow-hidden">
            <div className="flex flex-col items-center gap-xl pt-xs">
              <div className="flex flex-col gap-sm">
                <h2 className="font-headline text-[22px] leading-[28px] font-bold tracking-[-0.02em] text-white">
                  Buka kasir langsung dari layar utama
                </h2>
                <p className="font-body text-body-md text-white/80">
                  Lebih cepat tanpa buka browser, tetap jalan meski tanpa sinyal.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-xs">
                <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-white/12 border border-white/15 font-label text-label-xs text-white/95">
                  <Zap className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                  <span>1 ketuk buka</span>
                </span>
                <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-white/12 border border-white/15 font-label text-label-xs text-white/95">
                  <WifiOff className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                  <span>Jalan offline</span>
                </span>
                <span className="inline-flex items-center gap-xs px-md py-xs rounded-full bg-white/12 border border-white/15 font-label text-label-xs text-white/95">
                  <ShieldCheck className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
                  <span>Data lokal aman</span>
                </span>
              </div>

              {showManualGuide && (
                <div className="w-full rounded-control bg-white/14 border border-white/20 px-md py-md text-left flex items-start gap-sm">
                  <Share className="w-4 h-4 text-white shrink-0 mt-0.5" aria-hidden="true" />
                  <p className="font-label text-label-sm text-white/95">
                    {ios
                      ? 'Ketuk tombol Bagikan di bawah Safari, lalu pilih "Tambah ke Layar Utama".'
                      : 'Klik ikon Install di kanan atas address bar (atau menu titik tiga), lalu pilih "Pasang BukuQu".'}
                  </p>
                </div>
              )}

              <div className="w-full flex flex-col gap-sm">
                <button
                  type="button"
                  tabIndex={isPwa ? 0 : -1}
                  disabled={installing}
                  onClick={handleInstall}
                  className="w-full h-[54px] px-lg rounded-full bg-white text-[#07442B] font-label text-label-lg inline-flex items-center justify-center gap-sm shadow-lg hover:bg-primary-soft cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>{installing ? 'Menyiapkan…' : 'Pasang BukuQu'}</span>
                </button>

                <button
                  type="button"
                  tabIndex={isPwa ? 0 : -1}
                  onClick={handleContinueWeb}
                  className="w-full min-h-[48px] px-lg rounded-full bg-white/10 border border-white/20 text-white/95 font-label text-label-md inline-flex items-center justify-center gap-sm hover:bg-white/18 cursor-pointer"
                >
                  <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Buka di browser dulu</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/** Permanent slim bar shown when running in browser mode (hidden in installed standalone PWA). */
export const BrowserModeBanner: React.FC = () => {
  const { isInstalled, triggerInstall } = usePwaInstallPrompt();
  const [showGuide, setShowGuide] = useState(false);
  const [installing, setInstalling] = useState(false);

  if (isInstalled) return null;

  const handleInstall = async () => {
    setInstalling(true);
    try {
      const outcome = await triggerInstall();
      if (outcome === 'manual') {
        setShowGuide((v) => !v);
      }
    } finally {
      setInstalling(false);
    }
  };

  const ios = isIosDevice();

  return (
    <div
      role="region"
      aria-label="Informasi mode browser"
      className="print:hidden sticky top-0 z-40 w-full bg-surface/95 backdrop-blur-md border-b border-divider"
    >
      <div className="max-w-[1360px] mx-auto px-lg lg:px-xl min-h-[46px] py-xs flex items-center justify-between gap-sm">
        <div className="flex items-center gap-sm min-w-0">
          <span className="w-7 h-7 rounded-[9px] bg-primary-soft text-primary flex items-center justify-center shrink-0">
            <Smartphone className="w-4 h-4" aria-hidden="true" />
          </span>
          <p className="font-label text-label-xs sm:text-label-sm text-on-surface truncate">
            <span className="font-semibold">Sedang pakai browser.</span>{' '}
            <span className="text-on-surface-secondary hidden sm:inline">
              Pasang aplikasi BukuQu untuk akses lebih cepat &amp; offline penuh.
            </span>
            <span className="text-on-surface-secondary sm:hidden">
              Coba versi aplikasi.
            </span>
          </p>
        </div>

        <button
          type="button"
          disabled={installing}
          onClick={handleInstall}
          className="min-h-[32px] px-md rounded-full bg-primary hover-primary text-on-primary font-label text-label-xs inline-flex items-center gap-xs shrink-0 cursor-pointer disabled:opacity-60"
        >
          <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{installing ? 'Memasang…' : 'Buka Aplikasi'}</span>
        </button>
      </div>

      {showGuide && (
        <div className="border-t border-divider bg-primary-soft/75">
          <div className="max-w-[1360px] mx-auto px-lg lg:px-xl py-sm flex items-center justify-between gap-md">
            <p className="font-label text-label-xs text-on-primary-soft">
              {ios
                ? 'Safari iOS: ketuk ikon Bagikan di bawah, lalu pilih "Tambah ke Layar Utama".'
                : 'Klik ikon Install di ujung kanan address bar browser (atau menu titik tiga → Pasang BukuQu).'}
            </p>
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="font-label text-label-xs text-primary underline shrink-0 cursor-pointer"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import { BottomNav } from './components/BottomNav';
import { AppModals, ToastHost } from './components/Modals';
import { PaymentSheet } from './components/PaymentSheet';
import { BukuQuProvider, useBukuQu } from './context/BukuQuContext';
import { BantuanPanduanScreen } from './screens/BantuanPanduanScreen';
import { BerandaScreen } from './screens/BerandaScreen';
import { CadanganScreen } from './screens/CadanganScreen';
import { CatatPengeluaranScreen } from './screens/CatatPengeluaranScreen';
import { DaftarBelanjaScreen } from './screens/DaftarBelanjaScreen';
import { DaftarMenuScreen } from './screens/DaftarMenuScreen';
import { HitungStokScreen } from './screens/HitungStokScreen';
import { JualScreen } from './screens/JualScreen';
import { LainnyaScreen } from './screens/LainnyaScreen';
import { LaporanScreen } from './screens/LaporanScreen';
import { OnboardingScreen } from './screens/OnboardingScreen';
import { ProfilUsahaScreen } from './screens/ProfilUsahaScreen';
import { RiwayatTransaksiScreen } from './screens/RiwayatTransaksiScreen';
import { SplashScreen } from './screens/SplashScreen';
import { StokMasukScreen } from './screens/StokMasukScreen';
import { StokScreen } from './screens/StokScreen';
import { TambahBahanScreen } from './screens/TambahBahanScreen';
import { TambahEditMenuScreen } from './screens/TambahEditMenuScreen';
import { UtangCatatPembayaranScreen } from './screens/UtangCatatPembayaranScreen';
import { UtangPelangganScreen } from './screens/UtangPelangganScreen';

const StartupSplashOverlay: React.FC<{
  warungName?: string;
  exiting: boolean;
}> = ({ warungName, exiting }) => {
  const [imgErr, setImgErr] = useState(false);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Memuat BukuQu"
      className={`fixed inset-0 z-[80] hero-card-emerald text-white flex flex-col items-center justify-center px-xl ${
        exiting ? 'splash-exit' : ''
      }`}
    >
      <div className="splash-logo-enter flex flex-col items-center text-center gap-lg max-w-[320px]">
        {!imgErr ? (
          <img
            src="/icons/icon-192.png"
            alt="Logo BukuQu"
            width={88}
            height={88}
            onError={() => setImgErr(true)}
            className="w-[88px] h-[88px] rounded-[24px] object-cover shadow-[0_14px_34px_rgba(0,0,0,0.3)] ring-2 ring-white/25"
          />
        ) : (
          <div className="w-[88px] h-[88px] rounded-[24px] bg-white text-primary flex items-center justify-center shadow-[0_14px_34px_rgba(0,0,0,0.3)]">
            <BookOpen className="w-11 h-11" aria-hidden="true" />
          </div>
        )}

        <div className="flex flex-col gap-xs">
          <p className="font-headline text-brand-lg text-white tracking-tight">BukuQu</p>
          <p className="font-label text-label-sm text-white/80">
            {warungName || 'Catatan kas & penjualan harian'}
          </p>
        </div>

        <div className="w-[148px] h-[4px] rounded-full bg-white/20 overflow-hidden mt-xs">
          <div className="splash-progress-fill h-full w-full origin-left rounded-full bg-white" />
        </div>
      </div>
    </div>
  );
};

const AppShell: React.FC = () => {
  const { isHydrated, state, route } = useBukuQu();
  const [minSplashDone, setMinSplashDone] = useState(false);
  const [splashMounted, setSplashMounted] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const minMs = prefersReduced ? 320 : 750;
    const timer = window.setTimeout(() => setMinSplashDone(true), minMs);
    return () => window.clearTimeout(timer);
  }, []);

  const splashExiting = isHydrated && minSplashDone;

  useEffect(() => {
    if (!splashExiting) return;
    const unmountTimer = window.setTimeout(() => setSplashMounted(false), 280);
    return () => window.clearTimeout(unmountTimer);
  }, [splashExiting]);

  const renderScreen = () => {
    switch (route) {
      case 'beranda':
        return <BerandaScreen />;
      case 'jual':
        return <JualScreen />;
      case 'stok':
        return <StokScreen />;
      case 'stok-masuk':
        return <StokMasukScreen />;
      case 'hitung-stok':
        return <HitungStokScreen />;
      case 'daftar-belanja':
        return <DaftarBelanjaScreen />;
      case 'tambah-bahan':
        return <TambahBahanScreen />;
      case 'catat-pengeluaran':
        return <CatatPengeluaranScreen />;
      case 'laporan':
        return <LaporanScreen />;
      case 'utang-pelanggan':
        return <UtangPelangganScreen />;
      case 'utang-catat-pembayaran':
        return <UtangCatatPembayaranScreen />;
      case 'lainnya':
        return <LainnyaScreen />;
      case 'daftar-menu':
        return <DaftarMenuScreen />;
      case 'tambah-menu':
        return <TambahEditMenuScreen mode="add" />;
      case 'edit-menu':
        return <TambahEditMenuScreen mode="edit" />;
      case 'riwayat-transaksi':
        return <RiwayatTransaksiScreen />;
      case 'cadangan':
        return <CadanganScreen />;
      case 'profil-usaha':
        return <ProfilUsahaScreen />;
      case 'bantuan':
        return <BantuanPanduanScreen />;
      case 'splash':
        return <SplashScreen />;
      default:
        return <BerandaScreen />;
    }
  };

  return (
    <>
      {isHydrated && (
        !state.hasCompletedOnboarding ? (
          <>
            <OnboardingScreen />
            <ToastHost />
          </>
        ) : (
          <div className="min-h-dvh bg-background text-on-background flex">
            {route !== 'splash' && <BottomNav />}
            <div className="flex-1 min-w-0">{renderScreen()}</div>
            <PaymentSheet />
            <AppModals />
            <ToastHost />
          </div>
        )
      )}

      {splashMounted && (
        <StartupSplashOverlay
          warungName={isHydrated && state.hasCompletedOnboarding ? state.warungName : undefined}
          exiting={splashExiting}
        />
      )}
    </>
  );
};

export default function App() {
  return (
    <BukuQuProvider>
      <AppShell />
    </BukuQuProvider>
  );
}

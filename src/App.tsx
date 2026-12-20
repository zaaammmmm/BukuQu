import React, { useCallback, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { AppModals, ToastHost } from './components/Modals';
import { PaymentSheet } from './components/PaymentSheet';
import { BrowserModeBanner, StartupSplashPwa } from './components/PwaInstallGate';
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

const AppShell: React.FC = () => {
  const { isHydrated, state, route } = useBukuQu();
  const [appRevealed, setAppRevealed] = useState(false);
  const [introDone, setIntroDone] = useState(false);
  const handleReveal = useCallback(() => setAppRevealed(true), []);
  const handleIntroComplete = useCallback(() => setIntroDone(true), []);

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
      {isHydrated && appRevealed && (
        !state.hasCompletedOnboarding ? (
          <div className="min-h-dvh flex flex-col">
            <BrowserModeBanner />
            <OnboardingScreen />
            <ToastHost />
          </div>
        ) : (
          <div className="min-h-dvh bg-background text-on-background flex">
            {route !== 'splash' && <BottomNav />}
            <div className="flex-1 min-w-0 flex flex-col">
              {route !== 'splash' && <BrowserModeBanner />}
              <div className="flex-1 min-w-0">{renderScreen()}</div>
            </div>
            <PaymentSheet />
            <AppModals />
            <ToastHost />
          </div>
        )
      )}

      {!introDone && (
        <StartupSplashPwa
          isHydrated={isHydrated}
          warungName={isHydrated && state.hasCompletedOnboarding ? state.warungName : undefined}
          onReveal={handleReveal}
          onComplete={handleIntroComplete}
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

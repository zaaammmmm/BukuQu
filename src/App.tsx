import React from 'react';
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

const AppShell: React.FC = () => {
  const { isHydrated, state, route } = useBukuQu();

  if (!isHydrated) {
    return (
      <div className="min-h-dvh bg-background text-on-surface flex items-center justify-center p-xl">
        <p className="font-label text-label-md text-on-surface-secondary">Memuat BukuQu…</p>
      </div>
    );
  }

  if (!state.hasCompletedOnboarding) {
    return (
      <>
        <OnboardingScreen />
        <ToastHost />
      </>
    );
  }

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
    <div className="min-h-dvh bg-background text-on-background flex">
      {route !== 'splash' && <BottomNav />}
      <div className="flex-1 min-w-0">{renderScreen()}</div>
      <PaymentSheet />
      <AppModals />
      <ToastHost />
    </div>
  );
};

export default function App() {
  return (
    <BukuQuProvider>
      <AppShell />
    </BukuQuProvider>
  );
}

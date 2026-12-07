import React from 'react';
import {
  BarChart2,
  ChevronRight,
  ClipboardList,
  HardDriveDownload,
  HelpCircle,
  History,
  Landmark,
  ShoppingCart,
  Sparkles,
  Store,
  Users,
  Utensils,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { formatRupiah } from '../utils/format';

export const LainnyaScreen: React.FC = () => {
  const {
    state,
    navigate,
    openModal,
    unpaidDebts,
    totalUnpaidDebtAmount,
    toggleInsufficientDataMode,
  } = useBukuQu();

  const operationalItems = [
    {
      title: 'Utang pelanggan',
      subtitle:
        unpaidDebts.length > 0
          ? `${unpaidDebts.length} pelanggan belum lunas · ${formatRupiah(totalUnpaidDebtAmount)}`
          : 'Semua catatan utang sudah lunas',
      icon: Users,
      onClick: () => navigate('utang-pelanggan'),
    },
    {
      title: 'Riwayat transaksi',
      subtitle: `${state.transactions.length} catatan penjualan & transaksi kas`,
      icon: History,
      onClick: () => navigate('riwayat-transaksi'),
    },
    {
      title: 'Daftar menu jualan',
      subtitle: `${state.menus.length} menu terdaftar`,
      icon: Utensils,
      onClick: () => navigate('daftar-menu'),
    },
    {
      title: 'Modal bahan per menu',
      subtitle: 'Hitung perkiraan laba kotor otomatis',
      icon: ClipboardList,
      onClick: () => openModal({ type: 'modal-menu' }),
    },
    {
      title: 'Tutup buku harian',
      subtitle: 'Cocokkan uang tunai laci di akhir hari',
      icon: Landmark,
      onClick: () => openModal({ type: 'tutup-buku' }),
    },
    {
      title: 'Daftar belanja',
      subtitle: 'Bahan menipis siap dibeli',
      icon: ShoppingCart,
      onClick: () => navigate('daftar-belanja'),
    },
  ];

  const settingsItems = [
    {
      title: 'Profil usaha',
      subtitle: `${state.profile.warungName} · ${state.profile.businessType}`,
      icon: Store,
      onClick: () => navigate('profil-usaha'),
    },
    {
      title: 'Cadangan & pemulihan',
      subtitle: state.lastBackupLabel,
      icon: HardDriveDownload,
      onClick: () => navigate('cadangan'),
    },
    {
      title: 'Bantuan & panduan',
      subtitle: 'Cara cepat pakai kasir, stok, dan cadangan',
      icon: HelpCircle,
      onClick: () => navigate('bantuan'),
    },
    {
      title: 'Layar pembuka (Splash)',
      subtitle: 'Lihat tampilan identitas BukuQu',
      icon: Sparkles,
      onClick: () => navigate('splash'),
    },
  ];

  return (
    <div className="w-full max-w-[430px] lg:max-w-3xl mx-auto min-h-screen flex flex-col bg-background pb-[104px] lg:pb-2xl">
      <header className="flex flex-col">
        <div className="bg-primary text-on-primary px-lg lg:px-xl pt-xl pb-[44px] lg:rounded-b-surface flex flex-col gap-xs">
          <p className="font-label text-label-md text-primary-soft">BukuQu</p>
          <h1 className="font-headline text-headline-lg text-on-primary">Lainnya</h1>
          <p className="font-label text-label-sm text-primary-soft">
            Pengaturan warung, menu, utang, dan cadangan data
          </p>
        </div>

        {/* Kartu identitas warung */}
        <div className="px-lg lg:px-xl -mt-[24px]">
          <button
            type="button"
            onClick={() => navigate('profil-usaha')}
            className="w-full text-left px-lg py-md rounded-surface bg-surface border border-divider shadow-[0_4px_12px_rgba(32,43,36,0.08)] flex items-center justify-between gap-md hover:bg-primary-soft transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-md min-w-0">
              <img
                src="/src/assets/images/bukuqu_icon_512_1796629910188.jpg"
                alt="Ikon BukuQu"
                className="w-12 h-12 rounded-control object-cover border border-divider shrink-0"
              />
              <div className="flex flex-col gap-xs min-w-0">
                <p className="font-title text-title-md text-on-surface truncate">
                  {state.profile.warungName}
                </p>
                <p className="font-label text-label-sm text-on-surface-secondary truncate">
                  {state.profile.businessType} · {state.profile.ownerName}
                </p>
              </div>
            </div>
            <span className="inline-flex items-center gap-xs font-label text-label-sm text-primary shrink-0">
              <span>Ubah</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-lg flex flex-col gap-xl">
        {/* Operasional harian */}
        <section aria-label="Operasional warung" className="flex flex-col gap-sm">
          <h2 className="font-label text-label-sm text-on-surface-secondary px-xs">
            Operasional warung
          </h2>
          <div className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider">
            {operationalItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={item.onClick}
                  className="w-full text-left px-lg py-md min-h-[68px] flex items-center justify-between gap-md hover:bg-primary-soft transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-md min-w-0">
                    <span className="w-11 h-11 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-xs min-w-0">
                      <p className="font-title text-title-md text-on-surface">{item.title}</p>
                      <p className="font-label text-label-sm text-on-surface-secondary truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className="w-5 h-5 text-on-surface-secondary shrink-0"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Pengaturan & Data */}
        <section aria-label="Pengaturan dan data" className="flex flex-col gap-sm">
          <h2 className="font-label text-label-sm text-on-surface-secondary px-xs">
            Pengaturan &amp; Data
          </h2>
          <div className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider">
            {settingsItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={item.onClick}
                  className="w-full text-left px-lg py-md min-h-[68px] flex items-center justify-between gap-md hover:bg-primary-soft transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-md min-w-0">
                    <span className="w-11 h-11 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col gap-xs min-w-0">
                      <p className="font-title text-title-md text-on-surface">{item.title}</p>
                      <p className="font-label text-label-sm text-on-surface-secondary truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <ChevronRight
                    className="w-5 h-5 text-on-surface-secondary shrink-0"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Pengaturan tampilan laporan (untuk melihat state Data Belum Cukup) */}
        <section aria-label="Tampilan laporan" className="flex flex-col gap-sm">
          <h2 className="font-label text-label-sm text-on-surface-secondary px-xs">
            Pratinjau status laporan
          </h2>
          <div className="bg-surface border border-divider rounded-surface px-lg py-md flex items-center justify-between gap-md">
            <div className="flex items-center gap-md min-w-0">
              <span className="w-11 h-11 rounded-control bg-background border border-divider text-on-surface-secondary flex items-center justify-center shrink-0">
                <BarChart2 className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-xs min-w-0">
                <span className="font-body text-body-md text-on-surface">
                  Pratinjau laporan data &lt;3 hari
                </span>
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Lihat tampilan grafik saat data masih sedikit
                </span>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={state.insufficientDataMode}
              onClick={toggleInsufficientDataMode}
              className={`relative inline-flex items-center w-[48px] h-[28px] rounded-full p-xs shrink-0 transition-colors cursor-pointer ${
                state.insufficientDataMode ? 'bg-primary' : 'bg-divider'
              }`}
            >
              <span
                className={`w-[20px] h-[20px] rounded-full bg-surface transition-transform ${
                  state.insufficientDataMode ? 'translate-x-[20px]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

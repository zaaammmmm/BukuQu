import React from 'react';
import {
  Bell,
  ChevronRight,
  ClipboardList,
  HardDriveDownload,
  HelpCircle,
  History,
  Landmark,
  Moon,
  ShoppingCart,
  Store,
  Sun,
  Users,
  Utensils,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { ThemeMode } from '../types';
import { formatRupiah } from '../utils/format';

export const LainnyaScreen: React.FC = () => {
  const {
    state,
    navigate,
    openModal,
    unpaidDebts,
    totalUnpaidDebtAmount,
    themeMode,
    setThemeMode,
    notificationPrefs,
    setNotificationPrefs,
    requestBrowserNotifications,
  } = useBukuQu();

  const operationalItems = [
    {
      title: 'Utang pelanggan',
      subtitle:
        unpaidDebts.length > 0
          ? `${unpaidDebts.length} pelanggan belum lunas, total ${formatRupiah(totalUnpaidDebtAmount)}`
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
      subtitle: `${state.menus.filter((m) => !m.isArchived).length} menu aktif`,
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
      subtitle: `${state.profile.warungName} (${state.profile.businessType})`,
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
  ];

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header bertingkat */}
      <header className="flex flex-col lg:px-xl lg:pt-lg">
        <div className="bg-header text-on-header px-lg lg:px-xl pt-xl pb-[44px] lg:py-lg rounded-b-surface lg:rounded-surface flex flex-col lg:flex-row lg:items-center lg:justify-between gap-xs lg:gap-lg">
          <div className="flex flex-col gap-xs">
            <p className="font-label text-label-md text-on-header-muted">{state.warungName}</p>
            <h1 className="font-headline text-headline-lg text-on-header">Lainnya</h1>
            <p className="font-label text-label-sm text-on-header-muted">
              Pengaturan warung, menu, utang, dan cadangan data
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('profil-usaha')}
            className="hidden lg:inline-flex items-center gap-md px-md py-sm rounded-surface bg-on-header/12 hover:bg-on-header/20 text-on-header border border-on-header/20 cursor-pointer shrink-0"
          >
            <img
              src="/icons/icon-192.png"
              alt="Ikon BukuQu"
              width={40}
              height={40}
              className="w-10 h-10 rounded-control object-cover border border-on-header/25 shrink-0"
            />
            <div className="text-left min-w-0">
              <p className="font-title text-title-md text-on-header truncate">{state.profile.warungName}</p>
              <p className="font-label text-label-sm text-on-header-muted truncate">
                {state.profile.businessType}, {state.profile.ownerName}
              </p>
            </div>
            <span className="inline-flex items-center gap-xs font-label text-label-sm text-on-header pl-sm">
              <span>Ubah</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </span>
          </button>
        </div>

        {/* Kartu identitas warung (mobile) */}
        <div className="px-lg -mt-[24px] lg:hidden">
          <button
            type="button"
            onClick={() => navigate('profil-usaha')}
            className="w-full text-left px-lg py-md rounded-surface bg-surface border border-divider shadow-[0_4px_12px_rgba(32,43,36,0.08)] flex items-center justify-between gap-md hover:bg-primary-soft cursor-pointer"
          >
            <div className="flex items-center gap-md min-w-0">
              <img
                src="/src/assets/images/bukuqu_icon_512_1796629910188.jpg"
                alt="Ikon BukuQu"
                width={48}
                height={48}
                className="w-12 h-12 rounded-control object-cover border border-divider shrink-0"
              />
              <div className="flex flex-col gap-xs min-w-0">
                <p className="font-title text-title-md text-on-surface truncate">
                  {state.profile.warungName}
                </p>
                <p className="font-label text-label-sm text-on-surface-secondary truncate">
                  {state.profile.businessType}, {state.profile.ownerName}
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl items-start">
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
                    className="w-full text-left px-lg py-md min-h-[68px] flex items-center justify-between gap-md hover:bg-primary-soft cursor-pointer"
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
                    className="w-full text-left px-lg py-md min-h-[68px] flex items-center justify-between gap-md hover:bg-primary-soft cursor-pointer"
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl items-start">
          {/* Tema tampilan */}
          <section aria-label="Tema tampilan" className="flex flex-col gap-sm">
            <h2 className="font-label text-label-sm text-on-surface-secondary px-xs">
              Tema tampilan
            </h2>
            <div
              className="bg-surface border border-divider rounded-surface p-xs grid grid-cols-3 gap-xs"
              role="group"
              aria-label="Pilih tema aplikasi"
            >
              {(
                [
                  { id: 'light', label: 'Terang', icon: Sun },
                  { id: 'dark', label: 'Gelap', icon: Moon },
                  { id: 'system', label: 'Perangkat', icon: Store },
                ] as { id: ThemeMode; label: string; icon: React.FC<{ className?: string }> }[]
              ).map((opt) => {
                const Icon = opt.icon;
                const active = themeMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setThemeMode(opt.id)}
                    className={`min-h-[48px] px-sm rounded-control font-label text-label-md inline-flex items-center justify-center gap-xs cursor-pointer ${
                      active
                        ? 'bg-primary-soft border border-primary text-primary'
                        : 'text-on-surface hover:bg-primary-soft'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Pengingat lokal */}
          <section aria-label="Pengingat lokal" className="flex flex-col gap-sm">
            <h2 className="font-label text-label-sm text-on-surface-secondary px-xs">
              Pengingat lokal
            </h2>
            <div className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider">
              <div className="px-lg py-md flex items-center justify-between gap-md">
                <div className="flex items-center gap-md min-w-0">
                  <span className="w-10 h-10 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-xs min-w-0">
                    <p className="font-title text-title-md text-on-surface">Notifikasi browser</p>
                    <p className="font-label text-label-sm text-on-surface-secondary">
                      {notificationPrefs.enabled
                        ? 'Aktif saat aplikasi dibuka (tanpa server)'
                        : 'Opsional; pengingat tetap tampil di Beranda'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={requestBrowserNotifications}
                  className="min-h-[44px] px-md rounded-control border border-primary text-primary font-label text-label-sm hover:bg-primary-soft shrink-0 cursor-pointer"
                >
                  {notificationPrefs.enabled ? 'Uji' : 'Aktifkan'}
                </button>
              </div>

              {(
                [
                  { key: 'lowStock', label: 'Stok bahan menipis' },
                  { key: 'debt', label: 'Piutang pelanggan belum lunas' },
                  { key: 'backup', label: 'Pengingat buat cadangan' },
                  { key: 'dailyClosing', label: 'Pengingat tutup buku malam' },
                ] as const
              ).map((item) => {
                const checked = notificationPrefs[item.key];
                return (
                  <div
                    key={item.key}
                    className="px-lg py-sm min-h-[56px] flex items-center justify-between gap-md"
                  >
                    <span className="font-body text-body-md text-on-surface">{item.label}</span>
                    <button
                      type="button"
                      role="switch"
                      aria-label={item.label}
                      aria-checked={checked}
                      onClick={() =>
                        setNotificationPrefs({
                          ...notificationPrefs,
                          [item.key]: !checked,
                        })
                      }
                      className={`relative inline-flex items-center w-[48px] h-[28px] rounded-full p-xs shrink-0 transition-colors cursor-pointer ${
                        checked ? 'bg-primary' : 'bg-switch-track'
                      }`}
                    >
                      <span
                        className={`w-[20px] h-[20px] rounded-full bg-switch-thumb shadow-xs transition-transform ${
                          checked ? 'translate-x-[20px]' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};

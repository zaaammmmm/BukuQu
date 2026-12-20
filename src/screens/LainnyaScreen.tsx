import React from 'react';
import {
  Bell,
  ChevronRight,
  ClipboardList,
  HardDriveDownload,
  HelpCircle,
  History,
  Landmark,
  LogOut,
  Moon,
  ShoppingCart,
  Store,
  Sun,
  Users,
  Utensils,
} from 'lucide-react';
import { AnimatedRupiah } from '../components/AnimatedRupiah';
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
    cashBalance,
    themeMode,
    setThemeMode,
    notificationPrefs,
    setNotificationPrefs,
    requestBrowserNotifications,
    exitToOnboarding,
  } = useBukuQu();

  const operationalItems = [
    {
      title: 'Utang pelanggan',
      subtitle:
        unpaidDebts.length > 0
          ? `${unpaidDebts.length} pelanggan · ${formatRupiah(totalUnpaidDebtAmount)}`
          : 'Semua catatan utang lunas',
      icon: Users,
      onClick: () => navigate('utang-pelanggan'),
    },
    {
      title: 'Riwayat transaksi',
      subtitle: `${state.transactions.length} catatan penjualan & kas`,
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
      subtitle: 'Cocokkan uang tunai laci akhir hari',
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
    {
      title: 'Keluar simulasi / Mulai usaha baru',
      subtitle: 'Hapus data saat ini dan kembali ke layar awal',
      icon: LogOut,
      danger: true,
      onClick: () => {
        if (
          window.confirm(
            'Keluar dari profil saat ini dan kembali ke pengaturan awal? Data di perangkat ini akan dihapus.'
          )
        ) {
          exitToOnboarding();
        }
      },
    },
  ];

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[112px] lg:pb-2xl">
      {/* Clean Top Bar */}
      <header className="px-lg lg:px-xl pt-lg pb-md flex items-center justify-between gap-md">
        <div className="flex flex-col gap-[2px]">
          <p className="font-label text-label-sm text-on-surface-secondary">Pengaturan &amp; Menu</p>
          <h1 className="font-headline text-headline-lg text-on-surface">Lainnya</h1>
        </div>

        <button
          type="button"
          onClick={() => navigate('profil-usaha')}
          className="min-h-[40px] px-md rounded-full bg-surface border border-divider text-on-surface font-label text-label-sm inline-flex items-center gap-xs shadow-[var(--shadow-card)] hover:bg-primary-soft cursor-pointer"
        >
          <span>Edit profil</span>
          <ChevronRight className="w-4 h-4 text-primary" aria-hidden="true" />
        </button>
      </header>

      <main className="px-lg lg:px-xl pt-xs flex flex-col gap-xl">
        {/* Finora-style Emerald Profile / Health Hero Banner */}
        <section aria-label="Identitas usaha">
          <button
            type="button"
            onClick={() => navigate('profil-usaha')}
            className="w-full text-left hero-card-emerald rounded-surface p-xl text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-lg cursor-pointer"
          >
            <div className="flex items-center gap-md min-w-0">
              <img
                src="/icons/icon-192.png"
                alt="Ikon BukuQu"
                width={56}
                height={56}
                className="w-14 h-14 rounded-full object-cover ring-2 ring-white/30 shrink-0"
              />
              <div className="flex flex-col gap-[2px] min-w-0">
                <p className="font-headline text-headline-md text-white truncate">
                  {state.profile.warungName}
                </p>
                <p className="font-label text-label-sm text-white/80 truncate">
                  {state.profile.businessType} · {state.profile.ownerName}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-lg pt-sm sm:pt-0 border-t sm:border-t-0 border-white/15">
              <div className="flex flex-col sm:text-right">
                <span className="font-label text-label-xs text-white/75">Saldo kas laci</span>
                <span className="font-amount text-amount-lg text-white tabular-nums">
                  <AnimatedRupiah value={cashBalance} />
                </span>
              </div>
              <span className="w-10 h-10 rounded-full bg-white/16 flex items-center justify-center shrink-0">
                <ChevronRight className="w-5 h-5 text-white" aria-hidden="true" />
              </span>
            </div>
          </button>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-xl items-start">
          {/* Operasional harian */}
          <section aria-label="Operasional warung" className="flex flex-col gap-sm">
            <h2 className="font-label text-label-xs uppercase tracking-wider text-on-surface-secondary px-xs">
              Operasional warung
            </h2>
            <div className="card-elevated rounded-surface overflow-hidden divide-y divide-divider">
              {operationalItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={item.onClick}
                    className="w-full text-left px-lg py-md min-h-[66px] flex items-center justify-between gap-md hover:bg-primary-soft/50 cursor-pointer"
                  >
                    <div className="flex items-center gap-md min-w-0">
                      <span className="w-10 h-10 rounded-[14px] bg-primary-soft text-primary flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div className="flex flex-col gap-[2px] min-w-0">
                        <p className="font-title text-title-md text-on-surface">{item.title}</p>
                        <p className="font-label text-label-xs text-on-surface-secondary truncate">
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
            <h2 className="font-label text-label-xs uppercase tracking-wider text-on-surface-secondary px-xs">
              Pengaturan &amp; Data
            </h2>
            <div className="card-elevated rounded-surface overflow-hidden divide-y divide-divider">
              {settingsItems.map((item) => {
                const Icon = item.icon;
                const isDanger = 'danger' in item && item.danger;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={item.onClick}
                    className={`w-full text-left px-lg py-md min-h-[66px] flex items-center justify-between gap-md cursor-pointer ${
                      isDanger ? 'hover:bg-danger/8' : 'hover:bg-primary-soft/50'
                    }`}
                  >
                    <div className="flex items-center gap-md min-w-0">
                      <span
                        className={`w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0 ${
                          isDanger
                            ? 'bg-danger/10 text-danger'
                            : 'bg-primary-soft text-primary'
                        }`}
                      >
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <div className="flex flex-col gap-[2px] min-w-0">
                        <p
                          className={`font-title text-title-md ${
                            isDanger ? 'text-danger' : 'text-on-surface'
                          }`}
                        >
                          {item.title}
                        </p>
                        <p className="font-label text-label-xs text-on-surface-secondary truncate">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`w-5 h-5 shrink-0 ${
                        isDanger ? 'text-danger/70' : 'text-on-surface-secondary'
                      }`}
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
            <h2 className="font-label text-label-xs uppercase tracking-wider text-on-surface-secondary px-xs">
              Tema tampilan
            </h2>
            <div
              className="card-elevated rounded-full p-[4px] grid grid-cols-3 gap-xs"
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
                    className={`min-h-[44px] px-sm rounded-full font-label text-label-sm inline-flex items-center justify-center gap-xs cursor-pointer ${
                      active
                        ? 'bg-obsidian text-on-obsidian shadow-xs'
                        : 'text-on-surface-secondary hover:text-on-surface'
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
            <h2 className="font-label text-label-xs uppercase tracking-wider text-on-surface-secondary px-xs">
              Pengingat lokal
            </h2>
            <div className="card-elevated rounded-surface overflow-hidden divide-y divide-divider">
              <div className="px-lg py-md flex items-center justify-between gap-md">
                <div className="flex items-center gap-md min-w-0">
                  <span className="w-10 h-10 rounded-[14px] bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-[2px] min-w-0">
                    <p className="font-title text-title-md text-on-surface">Notifikasi browser</p>
                    <p className="font-label text-label-xs text-on-surface-secondary">
                      {notificationPrefs.enabled
                        ? 'Aktif saat aplikasi dibuka (tanpa server)'
                        : 'Opsional; pengingat tetap tampil di Beranda'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={requestBrowserNotifications}
                  className="min-h-[38px] px-md rounded-full bg-primary-soft text-primary font-label text-label-xs hover:bg-primary hover:text-on-primary shrink-0 cursor-pointer"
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
                    className="px-lg py-sm min-h-[54px] flex items-center justify-between gap-md"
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

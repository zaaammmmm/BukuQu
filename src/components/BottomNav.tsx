import React from 'react';
import {
  BarChart3,
  ClipboardList,
  History,
  Home,
  Landmark,
  LayoutGrid,
  Package,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  Users,
  Utensils,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { MainTab, ScreenRoute } from '../types';
import { formatRupiah } from '../utils/format';

const TASK_FLOW_ROUTES: ScreenRoute[] = [
  'catat-pengeluaran',
  'stok-masuk',
  'hitung-stok',
  'daftar-belanja',
  'tambah-bahan',
  'utang-catat-pembayaran',
  'daftar-menu',
  'tambah-menu',
  'edit-menu',
  'profil-usaha',
  'splash',
];

export const BottomNav: React.FC = () => {
  const {
    activeTab,
    route,
    navigate,
    state,
    cartSummary,
    totalUnpaidDebtAmount,
    lowStockIngredients,
    cashBalance,
  } = useBukuQu();

  const hideMobileDock = TASK_FLOW_ROUTES.includes(route);

  const navItems: {
    tab: MainTab;
    target: ScreenRoute;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { tab: 'beranda', target: 'beranda', label: 'Beranda', icon: Home },
    { tab: 'jual', target: 'jual', label: 'Jual', icon: ShoppingBag },
    { tab: 'stok', target: 'stok', label: 'Stok', icon: Package },
    { tab: 'laporan', target: 'laporan', label: 'Laporan', icon: BarChart3 },
    { tab: 'lainnya', target: 'lainnya', label: 'Lainnya', icon: LayoutGrid },
  ];

  return (
    <>
      {/* Desktop Left Navigation Rail (lg+) */}
      <aside
        aria-label="Navigasi desktop"
        className="hidden lg:flex lg:flex-col lg:w-[264px] lg:shrink-0 bg-surface border-r border-divider min-h-dvh sticky top-0 h-dvh justify-between p-lg"
      >
        <div className="flex flex-col gap-lg overflow-y-auto no-scrollbar">
          <div className="flex items-center gap-md px-xs pt-xs">
            <img
              src="/icons/icon-192.png"
              alt="Logo BukuQu"
              width={40}
              height={40}
              className="w-10 h-10 rounded-full object-cover ring-2 ring-primary/15 shrink-0"
            />
            <div className="min-w-0">
              <p className="font-headline text-title-md text-on-surface truncate">
                {state.warungName}
              </p>
              <p className="font-label text-label-sm text-on-surface-secondary truncate">
                {state.profile.businessType}
              </p>
            </div>
          </div>

          {/* Mini Hero Balance Card */}
          <div className="hero-card-emerald rounded-surface p-md text-white flex flex-col gap-xs">
            <span className="font-label text-label-xs uppercase tracking-wider text-white/75">
              Saldo kas laci
            </span>
            <span className="font-amount text-amount-lg text-white tabular-nums tracking-tight">
              {formatRupiah(cashBalance)}
            </span>
          </div>

          <nav className="flex flex-col gap-xs" aria-label="Menu utama">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.tab;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => navigate(item.target)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full min-h-[46px] px-md py-sm rounded-full flex items-center justify-between gap-sm font-label text-label-md cursor-pointer ${
                    isActive
                      ? 'bg-obsidian text-on-obsidian shadow-xs'
                      : 'text-on-surface-secondary hover:bg-background hover:text-on-surface'
                  }`}
                >
                  <span className="inline-flex items-center gap-md">
                    <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.tab === 'jual' && cartSummary.totalCount > 0 && (
                    <span
                      className={`px-sm py-[2px] rounded-full text-label-xs tabular-nums ${
                        isActive ? 'bg-accent text-obsidian' : 'bg-primary-soft text-primary'
                      }`}
                    >
                      {cartSummary.totalCount}
                    </span>
                  )}
                  {item.tab === 'stok' && lowStockIngredients.length > 0 && (
                    <span
                      className={`px-sm py-[2px] rounded-full text-label-xs tabular-nums ${
                        isActive ? 'bg-warning text-on-warning' : 'bg-warning text-on-warning'
                      }`}
                    >
                      {lowStockIngredients.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-divider pt-lg flex flex-col gap-xs">
            <p className="px-md font-label text-label-xs uppercase tracking-wider text-on-surface-secondary mb-xs">
              Pintasan cepat
            </p>
            <button
              type="button"
              onClick={() => navigate('catat-pengeluaran')}
              className={`w-full min-h-[42px] px-md py-xs rounded-full flex items-center gap-md font-label text-label-md cursor-pointer ${
                route === 'catat-pengeluaran'
                  ? 'bg-primary-soft text-primary font-semibold'
                  : 'text-on-surface-secondary hover:bg-background hover:text-on-surface'
              }`}
            >
              <Receipt className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Catat pengeluaran</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('riwayat-transaksi')}
              className={`w-full min-h-[42px] px-md py-xs rounded-full flex items-center gap-md font-label text-label-md cursor-pointer ${
                route === 'riwayat-transaksi'
                  ? 'bg-primary-soft text-primary font-semibold'
                  : 'text-on-surface-secondary hover:bg-background hover:text-on-surface'
              }`}
            >
              <History className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Riwayat transaksi</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('daftar-menu')}
              className={`w-full min-h-[42px] px-md py-xs rounded-full flex items-center gap-md font-label text-label-md cursor-pointer ${
                route === 'daftar-menu' || route === 'tambah-menu' || route === 'edit-menu'
                  ? 'bg-primary-soft text-primary font-semibold'
                  : 'text-on-surface-secondary hover:bg-background hover:text-on-surface'
              }`}
            >
              <Utensils className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Daftar menu</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('utang-pelanggan')}
              className={`w-full min-h-[42px] px-md py-xs rounded-full flex items-center justify-between gap-sm font-label text-label-md cursor-pointer ${
                route === 'utang-pelanggan' || route === 'utang-catat-pembayaran'
                  ? 'bg-primary-soft text-primary font-semibold'
                  : 'text-on-surface-secondary hover:bg-background hover:text-on-surface'
              }`}
            >
              <span className="inline-flex items-center gap-md">
                <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Utang</span>
              </span>
              {totalUnpaidDebtAmount > 0 && (
                <span className="text-label-xs text-on-surface-secondary tabular-nums">
                  {formatRupiah(totalUnpaidDebtAmount)}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('daftar-belanja')}
              className={`w-full min-h-[42px] px-md py-xs rounded-full flex items-center gap-md font-label text-label-md cursor-pointer ${
                route === 'daftar-belanja'
                  ? 'bg-primary-soft text-primary font-semibold'
                  : 'text-on-surface-secondary hover:bg-background hover:text-on-surface'
              }`}
            >
              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Daftar belanja</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('hitung-stok')}
              className={`w-full min-h-[42px] px-md py-xs rounded-full flex items-center gap-md font-label text-label-md cursor-pointer ${
                route === 'hitung-stok'
                  ? 'bg-primary-soft text-primary font-semibold'
                  : 'text-on-surface-secondary hover:bg-background hover:text-on-surface'
              }`}
            >
              <ClipboardList className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hitung stok</span>
            </button>
          </div>
        </div>

        <div className="pt-md border-t border-divider flex flex-col gap-xs">
          <button
            type="button"
            onClick={() => navigate('cadangan')}
            className={`w-full min-h-[42px] px-md py-xs rounded-full flex items-center gap-md font-label text-label-sm cursor-pointer ${
              route === 'cadangan'
                ? 'bg-primary-soft text-primary font-semibold'
                : 'text-on-surface-secondary hover:bg-background hover:text-on-surface'
            }`}
          >
            <Landmark className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{state.lastBackupLabel}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Floating Pill Bottom Navigation Dock (< lg) */}
      {!hideMobileDock && (
        <nav
          aria-label="Navigasi utama"
          className="lg:hidden fixed bottom-[calc(14px+env(safe-area-inset-bottom))] inset-x-0 z-30 flex justify-center px-lg pointer-events-none"
        >
          <div className="w-full max-w-[398px] bg-surface/95 backdrop-blur-md border border-divider/90 rounded-full shadow-[var(--shadow-float)] p-[6px] grid grid-cols-5 gap-[2px] pointer-events-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.tab;
              const badgeCount =
                item.tab === 'jual'
                  ? cartSummary.totalCount
                  : item.tab === 'stok'
                    ? lowStockIngredients.length
                    : 0;

              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => navigate(item.target)}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative min-h-[52px] px-xs rounded-full flex flex-col items-center justify-center cursor-pointer ${
                    isActive
                      ? 'bg-obsidian text-on-obsidian'
                      : 'text-on-surface-secondary hover:text-on-surface'
                  }`}
                >
                  <span className="relative inline-flex items-center justify-center">
                    <Icon className="w-[21px] h-[21px]" aria-hidden="true" />
                    {badgeCount > 0 && (
                      <span
                        className={`absolute -top-1.5 -right-2.5 min-w-[16px] h-[16px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums ${
                          item.tab === 'stok'
                            ? 'bg-warning text-on-warning'
                            : 'bg-accent text-obsidian'
                        }`}
                      >
                        {badgeCount}
                      </span>
                    )}
                  </span>
                  <span
                    aria-hidden={!isActive}
                    className={`nav-label-motion grid w-full justify-items-center ${
                      isActive
                        ? 'grid-rows-[1fr] opacity-100 mt-[2px]'
                        : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
                    }`}
                  >
                    <span className="overflow-hidden font-label text-[10px] leading-tight whitespace-nowrap">
                      {item.label}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
};

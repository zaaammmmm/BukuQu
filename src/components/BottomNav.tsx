import React from 'react';
import {
  BookOpen,
  ClipboardList,
  History,
  Home,
  Landmark,
  Menu,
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
    { tab: 'laporan', target: 'laporan', label: 'Laporan', icon: BookOpen },
    { tab: 'lainnya', target: 'lainnya', label: 'Lainnya', icon: Menu },
  ];

  return (
    <>
      {/* Desktop Left Navigation Rail (lg+) */}
      <aside
        aria-label="Navigasi desktop"
        className="hidden lg:flex lg:flex-col lg:w-[252px] lg:shrink-0 bg-surface border-r border-divider min-h-dvh sticky top-0 h-dvh justify-between p-lg"
      >
        <div className="flex flex-col gap-lg overflow-y-auto no-scrollbar">
          <div className="flex items-center gap-md px-xs pt-xs">
            <img
              src="/icons/icon-192.png"
              alt="Logo BukuQu"
              width={40}
              height={40}
              className="w-10 h-10 rounded-control object-cover border border-divider shrink-0"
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

          <div className="bg-primary-soft/75 border border-primary/20 rounded-control px-md py-sm flex flex-col gap-xs">
            <span className="font-label text-label-sm text-on-primary-soft">Saldo kas laci</span>
            <span className="font-amount text-amount-lg text-primary tabular-nums">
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
                  className={`w-full min-h-[48px] px-md py-sm rounded-control flex items-center justify-between gap-sm font-label text-label-md cursor-pointer ${
                    isActive
                      ? 'bg-primary-soft text-primary font-semibold'
                      : 'text-on-surface-secondary hover:bg-background hover:text-on-surface'
                  }`}
                >
                  <span className="inline-flex items-center gap-md">
                    <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.tab === 'jual' && cartSummary.totalCount > 0 && (
                    <span className="text-label-sm text-primary tabular-nums">
                      {cartSummary.totalCount} item
                    </span>
                  )}
                  {item.tab === 'stok' && lowStockIngredients.length > 0 && (
                    <span className="text-label-sm text-on-warning tabular-nums">
                      {lowStockIngredients.length} menipis
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="border-t border-divider pt-lg flex flex-col gap-xs">
            <p className="px-md font-label text-label-sm text-on-surface-secondary mb-xs">
              Pintasan cepat
            </p>
            <button
              type="button"
              onClick={() => navigate('catat-pengeluaran')}
              className={`w-full min-h-[44px] px-md py-xs rounded-control flex items-center gap-md font-label text-label-md cursor-pointer ${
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
              className={`w-full min-h-[44px] px-md py-xs rounded-control flex items-center gap-md font-label text-label-md cursor-pointer ${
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
              className={`w-full min-h-[44px] px-md py-xs rounded-control flex items-center gap-md font-label text-label-md cursor-pointer ${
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
              className={`w-full min-h-[44px] px-md py-xs rounded-control flex items-center justify-between gap-sm font-label text-label-md cursor-pointer ${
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
                <span className="text-label-sm text-on-surface-secondary tabular-nums">
                  {formatRupiah(totalUnpaidDebtAmount)}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('daftar-belanja')}
              className={`w-full min-h-[44px] px-md py-xs rounded-control flex items-center gap-md font-label text-label-md cursor-pointer ${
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
              className={`w-full min-h-[44px] px-md py-xs rounded-control flex items-center gap-md font-label text-label-md cursor-pointer ${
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
            className={`w-full min-h-[44px] px-md py-xs rounded-control flex items-center gap-md font-label text-label-sm cursor-pointer ${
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

      {/* Mobile Floating Bottom Navigation Dock (< lg) */}
      {!hideMobileDock && (
        <nav
          aria-label="Navigasi utama"
          className="lg:hidden fixed bottom-[calc(16px+env(safe-area-inset-bottom))] inset-x-0 z-30 flex justify-center px-lg pointer-events-none"
        >
          <div className="w-full max-w-[390px] bg-surface border border-divider rounded-surface shadow-[0_6px_20px_rgba(32,43,36,0.12)] px-xs py-xs grid grid-cols-5 gap-xs pointer-events-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.tab;
              return (
                <button
                  key={item.tab}
                  type="button"
                  onClick={() => navigate(item.target)}
                  aria-label={item.label}
                  aria-current={isActive ? 'page' : undefined}
                  className={`min-h-[54px] px-xs py-xs rounded-control flex flex-col items-center justify-center cursor-pointer ${
                    isActive
                      ? 'bg-primary-soft text-primary'
                      : 'text-on-surface-secondary hover:text-on-surface'
                  }`}
                >
                  <span
                    className={`nav-motion inline-flex items-center justify-center ${
                      isActive ? 'scale-[0.84]' : 'scale-100'
                    }`}
                  >
                    <Icon className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <span
                    aria-hidden={!isActive}
                    className={`nav-label-motion grid w-full justify-items-center ${
                      isActive
                        ? 'grid-rows-[1fr] opacity-100 mt-[2px]'
                        : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
                    }`}
                  >
                    <span className="overflow-hidden font-label text-label-xs whitespace-nowrap">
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

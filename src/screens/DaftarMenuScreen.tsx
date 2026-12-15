import React, { useMemo, useState } from 'react';
import { ArrowLeft, Plus, Search, Star, XCircle } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { MenuCategory, MenuItem } from '../types';
import { formatRupiah } from '../utils/format';

const MenuThumb: React.FC<{ menu: MenuItem }> = ({ menu }) => {
  const [err, setErr] = useState(false);
  if (menu.imageUrl && !err) {
    return (
      <img
        src={menu.imageUrl}
        alt={menu.name}
        width={48}
        height={48}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setErr(true)}
        className="w-12 h-12 rounded-control object-cover border border-divider shrink-0"
      />
    );
  }
  return (
    <span className="w-12 h-12 rounded-control bg-primary-soft text-primary font-headline text-headline-md flex items-center justify-center shrink-0">
      {menu.initials}
    </span>
  );
};

export const DaftarMenuScreen: React.FC = () => {
  const { state, navigate, openEditMenuScreen, toggleMenuOutOfStock, restoreMenuItem } =
    useBukuQu();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<MenuCategory | 'habis' | 'arsip'>('semua');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.menus.filter((m) => {
      const catMatch =
        filter === 'arsip'
          ? Boolean(m.isArchived)
          : !m.isArchived &&
            (filter === 'semua'
              ? true
              : filter === 'habis'
                ? Boolean(m.outOfStock)
                : m.category === filter);
      const qMatch = !q || m.name.toLowerCase().includes(q);
      return catMatch && qMatch;
    });
  }, [state.menus, filter, search]);

  const chips: { id: MenuCategory | 'habis' | 'arsip'; label: string }[] = [
    { id: 'semua', label: 'Semua' },
    { id: 'makanan', label: 'Makanan' },
    { id: 'minuman', label: 'Minuman' },
    { id: 'lauk', label: 'Lauk' },
    { id: 'camilan', label: 'Camilan' },
    { id: 'tambahan', label: 'Tambahan' },
    { id: 'habis', label: 'Habis' },
    { id: 'arsip', label: 'Arsip' },
  ];

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      <header className="flex flex-col lg:px-xl lg:pt-lg">
        <div className="bg-header text-on-header px-lg lg:px-xl pt-lg pb-[44px] lg:py-lg rounded-b-surface lg:rounded-surface flex flex-col lg:flex-row lg:items-center lg:justify-between gap-sm lg:gap-lg">
          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={() => navigate('lainnya')}
              aria-label="Kembali ke Lainnya"
              className="w-[48px] h-[48px] -ml-sm inline-flex items-center justify-center rounded-control text-on-header hover:bg-white/12 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-6 h-6" aria-hidden="true" />
            </button>
            <div className="flex flex-col">
              <p className="font-label text-label-sm text-on-header-muted">Lainnya</p>
              <h1 className="font-headline text-headline-lg text-on-header">Daftar menu jualan</h1>
            </div>
          </div>

          <div className="hidden lg:flex items-center gap-sm shrink-0">
            <label className="flex items-center gap-sm w-[280px] min-h-[44px] px-md rounded-control bg-surface border border-input-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <Search className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari menu jualan…"
                aria-label="Cari menu jualan desktop"
                className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => navigate('tambah-menu')}
              className="min-h-[44px] px-lg rounded-control bg-surface text-primary hover:bg-primary-soft font-label text-label-md inline-flex items-center gap-xs shadow-xs cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tambah menu</span>
            </button>
          </div>
        </div>

        <div className="px-lg -mt-[24px] lg:hidden">
          <label className="w-full flex items-center gap-sm min-h-[48px] px-lg rounded-surface bg-surface border border-input-border shadow-[0_4px_12px_rgba(32,43,36,0.08)] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
            <Search className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu jualan…"
              aria-label="Cari menu jualan"
              className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
            />
          </label>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-lg flex flex-col gap-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md">
          <div
            className="flex items-center gap-sm overflow-x-auto no-scrollbar py-xs"
            role="group"
            aria-label="Filter daftar menu"
          >
            {chips.map((c) => {
              const active = filter === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(c.id)}
                  className={`min-h-[44px] px-lg rounded-control font-label text-label-md whitespace-nowrap shrink-0 border cursor-pointer ${
                    active
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
                  }`}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <section aria-label="Daftar menu">
          <div className="bg-surface border border-divider rounded-surface overflow-hidden lg:bg-transparent lg:border-0 lg:overflow-visible">
            {filtered.length === 0 ? (
              <div className="bg-surface border border-divider rounded-surface p-xl text-center font-body text-body-md text-on-surface-secondary">
                Tidak ada menu yang sesuai filter ini.
              </div>
            ) : (
              <ul className="divide-y divide-divider lg:divide-y-0 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-md">
                {filtered.map((m) => (
                  <li
                    key={m.id}
                    className={`px-lg py-md flex items-center justify-between gap-md lg:rounded-surface lg:border lg:border-divider ${
                      m.outOfStock ? 'bg-background' : 'bg-surface'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openEditMenuScreen(m.id)}
                      className="flex items-center gap-md min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <MenuThumb menu={m} />
                      <div className="flex flex-col gap-xs min-w-0">
                        <div className="flex items-center gap-xs flex-wrap">
                          <p
                            className={`font-title text-title-md truncate ${
                              m.outOfStock ? 'text-on-surface-secondary' : 'text-on-surface'
                            }`}
                          >
                            {m.name}
                          </p>
                          {m.favorite && (
                            <Star
                              className="w-4 h-4 text-primary fill-primary shrink-0"
                              aria-label="Favorit"
                            />
                          )}
                        </div>
                        <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                          {formatRupiah(m.price)},{' '}
                          <span className="capitalize">{m.category}</span>
                          {typeof m.cost === 'number'
                            ? ` (modal ${formatRupiah(m.cost)})`
                            : ''}
                        </p>
                      </div>
                    </button>

                    {m.isArchived ? (
                      <button
                        type="button"
                        onClick={() => restoreMenuItem(m.id)}
                        className="min-h-[44px] px-md rounded-control font-label text-label-sm border bg-surface border-primary text-primary hover:bg-primary-soft shrink-0 cursor-pointer"
                      >
                        Aktifkan
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggleMenuOutOfStock(m.id)}
                        className={`min-h-[44px] px-md rounded-control font-label text-label-sm border inline-flex items-center gap-xs shrink-0 cursor-pointer ${
                          m.outOfStock
                            ? 'bg-surface border-divider text-on-surface-secondary'
                            : 'bg-primary-soft border-primary/30 text-primary'
                        }`}
                      >
                        {m.outOfStock && <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />}
                        <span>{m.outOfStock ? 'Habis' : 'Tersedia'}</span>
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      {/* Mobile Sticky CTA */}
      <footer className="lg:hidden fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none">
        <div className="w-full max-w-[430px] bg-surface border-t border-divider px-lg pt-md pb-[calc(16px+env(safe-area-inset-bottom))] pointer-events-auto">
          <button
            type="button"
            onClick={() => navigate('tambah-menu')}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm cursor-pointer"
          >
            <Plus className="w-5 h-5" aria-hidden="true" />
            <span>Tambah menu</span>
          </button>
        </div>
      </footer>
    </div>
  );
};

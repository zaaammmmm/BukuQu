import React, { useMemo, useState } from 'react';
import { Minus, Plus, Search, ShoppingBag, XCircle } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { MenuCategory, MenuItem } from '../types';
import { formatRupiah } from '../utils/format';

const MenuThumbnail: React.FC<{ menu: MenuItem; selected: boolean }> = ({ menu, selected }) => {
  const [imgError, setImgError] = useState(false);

  if (menu.imageUrl && !imgError) {
    return (
      <img
        src={menu.imageUrl}
        alt={menu.name}
        width={48}
        height={48}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-12 h-12 rounded-[14px] object-cover shrink-0 ${
          selected ? 'ring-2 ring-primary' : 'ring-1 ring-divider'
        }`}
      />
    );
  }

  return (
    <span
      className={`w-12 h-12 rounded-[14px] font-headline text-title-md flex items-center justify-center shrink-0 ${
        menu.outOfStock
          ? 'bg-background text-on-surface-secondary'
          : selected
            ? 'bg-primary text-on-primary'
            : 'bg-primary-soft text-primary'
      }`}
      aria-hidden="true"
    >
      {menu.initials}
    </span>
  );
};

export const JualScreen: React.FC = () => {
  const { state, updateCartQty, cartSummary, openModal, clearCart, navigate } = useBukuQu();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<MenuCategory>('semua');

  const categories: { id: MenuCategory; label: string }[] = [
    { id: 'semua', label: 'Semua' },
    { id: 'makanan', label: 'Makanan' },
    { id: 'minuman', label: 'Minuman' },
    { id: 'lauk', label: 'Lauk' },
    { id: 'camilan', label: 'Camilan' },
    { id: 'tambahan', label: 'Tambahan' },
  ];

  const qtyByMenuId = useMemo(() => {
    const map = new Map<string, number>();
    state.cart.forEach((c) => map.set(c.menuId, c.qty));
    return map;
  }, [state.cart]);

  const filteredMenus = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.menus.filter((m) => {
      if (m.isArchived) return false;
      const catMatch = category === 'semua' || m.category === category;
      const queryMatch = !q || m.name.toLowerCase().includes(q);
      return catMatch && queryMatch;
    });
  }, [state.menus, category, search]);

  const favoriteMenus = filteredMenus.filter((m) => m.favorite);
  const otherMenus = filteredMenus.filter((m) => !m.favorite);

  const renderMenuRow = (menu: MenuItem) => {
    const qty = qtyByMenuId.get(menu.id) || 0;
    const isSelected = qty > 0 && !menu.outOfStock;

    if (menu.outOfStock) {
      return (
        <li
          key={menu.id}
          aria-disabled="true"
          className="px-lg lg:p-md py-md min-h-[72px] flex lg:flex-col items-center lg:items-stretch justify-between gap-md opacity-60 lg:bg-surface lg:rounded-surface lg:border lg:border-divider"
        >
          <div className="flex items-center gap-md min-w-0">
            <MenuThumbnail menu={menu} selected={false} />
            <div className="flex flex-col gap-[2px] min-w-0">
              <p className="font-title text-title-md text-on-surface-secondary truncate">
                {menu.name}
              </p>
              <p className="font-amount text-amount-md text-on-surface-secondary tabular-nums">
                {formatRupiah(menu.price)}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center self-end gap-xs px-md py-xs rounded-full bg-background text-on-surface-secondary font-label text-label-xs shrink-0">
            <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Habis</span>
          </span>
        </li>
      );
    }

    return (
      <li
        key={menu.id}
        className={`px-lg lg:p-md py-md min-h-[72px] flex lg:flex-col items-center lg:items-stretch justify-between gap-md lg:rounded-surface lg:border transition-colors ${
          isSelected
            ? 'bg-primary-soft/65 lg:border-primary shadow-[var(--shadow-card)]'
            : 'bg-surface lg:border-divider lg:hover:border-primary/40 lg:shadow-[var(--shadow-card)]'
        }`}
      >
        <div className="flex items-center gap-md min-w-0">
          <MenuThumbnail menu={menu} selected={isSelected} />
          <div className="flex flex-col gap-[2px] min-w-0 flex-1">
            <p className="font-title text-title-md text-on-surface truncate">{menu.name}</p>
            <p
              className={`font-amount text-amount-md tabular-nums ${
                isSelected ? 'text-primary' : 'text-on-surface-secondary'
              }`}
            >
              {formatRupiah(menu.price)}
            </p>
          </div>
        </div>

        <div className="min-w-[114px] flex justify-end lg:justify-between lg:items-center lg:pt-sm lg:border-t lg:border-divider/70 shrink-0">
          <span className="hidden lg:inline font-label text-label-xs text-on-surface-secondary capitalize">
            {menu.category}
          </span>
          {isSelected ? (
            <div className="inline-flex items-center rounded-full bg-surface border border-primary/40 shadow-xs p-[2px]">
              <button
                type="button"
                aria-label={`Kurangi ${menu.name}`}
                onClick={() => updateCartQty(menu.id, -1)}
                className="w-[38px] h-[38px] rounded-full flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="min-w-[26px] text-center font-amount text-amount-md text-on-surface tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                aria-label={`Tambah ${menu.name}`}
                onClick={() => updateCartQty(menu.id, 1)}
                className="w-[38px] h-[38px] rounded-full flex items-center justify-center bg-primary text-on-primary hover-primary cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => updateCartQty(menu.id, 1)}
              className="inline-flex items-center justify-center min-h-[40px] px-lg rounded-full bg-primary-soft text-primary font-label text-label-sm hover:bg-primary hover:text-on-primary cursor-pointer"
            >
              Tambah
            </button>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[184px] lg:pb-2xl">
      {/* Clean Top Bar */}
      <header className="px-lg lg:px-xl pt-lg pb-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md">
        <div className="flex flex-col gap-[2px]">
          <p className="font-label text-label-sm text-on-surface-secondary">{state.warungName}</p>
          <h1 className="font-headline text-headline-lg text-on-surface">Penjualan baru</h1>
        </div>

        <label className="w-full lg:w-[340px] flex items-center gap-sm min-h-[48px] px-lg rounded-full bg-surface border border-divider shadow-[var(--shadow-card)] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15 shrink-0">
          <Search className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari menu…"
            aria-label="Cari menu"
            className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
          />
        </label>
      </header>

      <main className="px-lg lg:px-xl pt-xs grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-xl">
          {/* Pill Category Chips */}
          <section aria-label="Kategori menu">
            <div
              className="flex items-center gap-xs overflow-x-auto no-scrollbar py-[2px]"
              role="group"
              aria-label="Filter kategori"
            >
              {categories.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat.id)}
                    className={`inline-flex items-center justify-center min-h-[42px] px-lg rounded-full font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-obsidian text-on-obsidian shadow-xs'
                        : 'bg-surface border border-divider text-on-surface-secondary hover:text-on-surface'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Favorit */}
          {favoriteMenus.length > 0 && (
            <section aria-label="Favorit" className="flex flex-col gap-md">
              <h2 className="font-headline text-headline-md text-on-surface">Favorit</h2>
              <div className="card-elevated rounded-surface overflow-hidden lg:bg-transparent lg:border-0 lg:shadow-none lg:overflow-visible">
                <ul className="divide-y divide-divider lg:divide-y-0 lg:grid lg:grid-cols-2 2xl:grid-cols-3 lg:gap-md">
                  {favoriteMenus.map(renderMenuRow)}
                </ul>
              </div>
            </section>
          )}

          {/* Menu lainnya */}
          {otherMenus.length > 0 && (
            <section aria-label="Menu lainnya" className="flex flex-col gap-md">
              <h2 className="font-headline text-headline-md text-on-surface">Menu lainnya</h2>
              <div className="card-elevated rounded-surface overflow-hidden lg:bg-transparent lg:border-0 lg:shadow-none lg:overflow-visible">
                <ul className="divide-y divide-divider lg:divide-y-0 lg:grid lg:grid-cols-2 2xl:grid-cols-3 lg:gap-md">
                  {otherMenus.map(renderMenuRow)}
                </ul>
              </div>
            </section>
          )}

          {filteredMenus.length === 0 && (
            <div className="card-elevated rounded-surface p-xl text-center flex flex-col items-center gap-md">
              <p className="font-body text-body-md text-on-surface-secondary">
                {state.menus.filter((m) => !m.isArchived).length === 0
                  ? 'Belum ada menu jualan. Tambahkan menu pertama Anda.'
                  : `Menu tidak ditemukan untuk “${search}”`}
              </p>
              {state.menus.filter((m) => !m.isArchived).length === 0 ? (
                <button
                  type="button"
                  onClick={() => navigate('tambah-menu')}
                  className="min-h-[44px] px-xl rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
                >
                  Tambah menu pertama
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setCategory('semua');
                  }}
                  className="min-h-[44px] px-xl rounded-full bg-primary-soft text-primary font-label text-label-md cursor-pointer"
                >
                  Tampilkan semua menu
                </button>
              )}
            </div>
          )}
        </div>

        {/* Desktop Order Summary Panel (lg+) */}
        <aside className="hidden lg:flex lg:col-span-5 xl:col-span-4 lg:sticky lg:top-lg flex-col gap-md card-elevated rounded-surface p-lg">
          <div className="flex items-center justify-between gap-sm pb-md border-b border-divider">
            <h2 className="font-headline text-headline-md text-on-surface">Ringkasan pesanan</h2>
            {cartSummary.totalCount > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="min-h-[36px] px-md rounded-full font-label text-label-xs text-danger hover:bg-danger/8 cursor-pointer"
              >
                Kosongkan
              </button>
            )}
          </div>

          {cartSummary.items.length === 0 ? (
            <div className="py-xl text-center flex flex-col items-center gap-sm text-on-surface-secondary">
              <span className="w-12 h-12 rounded-full bg-background flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 opacity-60" aria-hidden="true" />
              </span>
              <p className="font-label text-label-md">Belum ada menu dipilih</p>
            </div>
          ) : (
            <ul className="divide-y divide-divider max-h-[360px] overflow-y-auto no-scrollbar">
              {cartSummary.items.map(({ menu, qty, effectivePrice }) => (
                <li key={menu.id} className="py-sm flex items-center justify-between gap-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-title text-body-md text-on-surface truncate">{menu.name}</p>
                    <p className="font-label text-label-xs text-on-surface-secondary tabular-nums">
                      {formatRupiah(effectivePrice * qty)}
                    </p>
                  </div>
                  <div className="inline-flex items-center rounded-full bg-background border border-divider p-[2px] shrink-0">
                    <button
                      type="button"
                      aria-label={`Kurangi ${menu.name} dari pesanan`}
                      onClick={() => updateCartQty(menu.id, -1)}
                      className="w-7 h-7 rounded-full flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-[22px] text-center font-amount text-label-sm text-on-surface tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tambah ${menu.name} ke pesanan`}
                      onClick={() => updateCartQty(menu.id, 1)}
                      className="w-7 h-7 rounded-full flex items-center justify-center bg-primary text-on-primary cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="pt-md border-t border-divider flex items-baseline justify-between gap-md">
            <span className="font-label text-label-md text-on-surface-secondary">
              Total ({cartSummary.totalCount} item)
            </span>
            <span className="font-amount text-amount-lg text-primary tabular-nums">
              {formatRupiah(cartSummary.subtotal)}
            </span>
          </div>

          <button
            type="button"
            disabled={cartSummary.totalCount === 0}
            onClick={() => openModal({ type: 'pembayaran' })}
            className="w-full h-[52px] px-xl rounded-full bg-primary hover-primary text-on-primary font-label text-label-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Bayar
          </button>
        </aside>
      </main>

      {/* Mobile Floating Checkout Pill Bar above dock (< lg) */}
      <div className="lg:hidden fixed bottom-[calc(88px+env(safe-area-inset-bottom))] inset-x-0 z-20 flex justify-center px-lg pointer-events-none">
        <div className="w-full max-w-[398px] surface-obsidian rounded-full shadow-[var(--shadow-float)] pl-lg pr-sm py-sm flex items-center justify-between gap-md pointer-events-auto">
          <div className="flex flex-col pl-xs">
            <span className="font-label text-label-xs text-white/70 tabular-nums">
              {cartSummary.totalCount} item dipilih
            </span>
            <span className="font-amount text-amount-lg text-white tabular-nums">
              {formatRupiah(cartSummary.subtotal)}
            </span>
          </div>

          <button
            type="button"
            disabled={cartSummary.totalCount === 0}
            onClick={() => openModal({ type: 'pembayaran' })}
            className="inline-flex items-center justify-center min-h-[46px] px-xl rounded-full bg-accent text-[#052214] font-label text-label-md font-bold disabled:opacity-35 cursor-pointer"
          >
            Bayar
          </button>
        </div>
      </div>
    </div>
  );
};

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
        width={44}
        height={44}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-11 h-11 rounded-control object-cover shrink-0 border ${
          selected ? 'border-primary' : 'border-divider'
        }`}
      />
    );
  }

  return (
    <span
      className={`w-11 h-11 rounded-control font-headline text-title-md flex items-center justify-center shrink-0 ${
        menu.outOfStock
          ? 'bg-surface border border-divider text-on-surface-secondary'
          : selected
            ? 'bg-surface border border-primary text-primary'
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
          className="bg-background px-lg lg:p-md py-sm min-h-[64px] flex lg:flex-col items-center lg:items-stretch justify-between gap-md lg:rounded-surface lg:border lg:border-divider"
        >
          <div className="flex items-center gap-md min-w-0">
            <MenuThumbnail menu={menu} selected={false} />
            <div className="flex flex-col gap-xs min-w-0">
              <p className="font-body text-body-md text-on-surface-secondary truncate">
                {menu.name}
              </p>
              <p className="font-amount text-amount-md text-on-surface-secondary tabular-nums">
                {formatRupiah(menu.price)}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center self-end gap-xs px-sm py-xs rounded-full bg-surface border border-divider text-on-surface-secondary font-label text-label-sm shrink-0">
            <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Habis</span>
          </span>
        </li>
      );
    }

    return (
      <li
        key={menu.id}
        className={`px-lg lg:p-md py-sm min-h-[64px] flex lg:flex-col items-center lg:items-stretch justify-between gap-md lg:rounded-surface lg:border transition-colors ${
          isSelected
            ? 'bg-primary-soft lg:border-primary'
            : 'bg-surface lg:border-divider lg:hover:border-primary/40'
        }`}
      >
        <div className="flex items-center gap-md min-w-0">
          <MenuThumbnail menu={menu} selected={isSelected} />
          <div className="flex flex-col gap-xs min-w-0 flex-1">
            <p className="font-body text-body-md lg:font-title lg:text-title-md text-on-surface truncate">
              {menu.name}
            </p>
            <p
              className={`font-amount text-amount-md tabular-nums ${
                isSelected ? 'text-primary' : 'text-on-surface-secondary'
              }`}
            >
              {formatRupiah(menu.price)}
            </p>
          </div>
        </div>

        <div className="min-w-[118px] flex justify-end lg:justify-between lg:items-center lg:pt-xs lg:border-t lg:border-divider/60 shrink-0">
          <span className="hidden lg:inline font-label text-label-sm text-on-surface-secondary capitalize">
            {menu.category}
          </span>
          {isSelected ? (
            <div className="inline-flex items-center rounded-control bg-surface border border-primary overflow-hidden">
              <button
                type="button"
                aria-label={`Kurangi ${menu.name}`}
                onClick={() => updateCartQty(menu.id, -1)}
                className="w-[44px] h-[44px] lg:h-[40px] flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
              >
                <Minus className="w-5 h-5 lg:w-4 lg:h-4" aria-hidden="true" />
              </button>
              <span className="min-w-[28px] text-center font-amount text-amount-md text-on-surface tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                aria-label={`Tambah ${menu.name}`}
                onClick={() => updateCartQty(menu.id, 1)}
                className="w-[44px] h-[44px] lg:h-[40px] flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
              >
                <Plus className="w-5 h-5 lg:w-4 lg:h-4" aria-hidden="true" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => updateCartQty(menu.id, 1)}
              className="inline-flex items-center justify-center min-h-[44px] lg:min-h-[40px] px-md rounded-control bg-surface border border-primary text-primary font-label text-label-sm hover:bg-primary-soft cursor-pointer"
            >
              Tambah
            </button>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[176px] lg:pb-2xl">
      {/* Header bertingkat */}
      <header className="flex flex-col lg:px-xl lg:pt-lg">
        <div className="bg-header text-on-header px-lg lg:px-xl pt-xl pb-[44px] lg:py-lg rounded-b-surface lg:rounded-surface flex flex-col lg:flex-row lg:items-center lg:justify-between gap-xs lg:gap-lg">
          <div className="flex flex-col gap-xs">
            <p className="font-label text-label-md text-on-header-muted">{state.warungName}</p>
            <h1 className="font-headline text-headline-lg text-on-header">Penjualan baru</h1>
            <p className="font-label text-label-sm text-on-header-muted">
              Ketuk menu untuk mencatat pesanan
            </p>
          </div>

          <label className="hidden lg:flex items-center gap-sm w-[320px] min-h-[46px] px-md rounded-control bg-surface border border-input-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 shrink-0">
            <Search className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu…"
              aria-label="Cari menu desktop"
              className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
            />
          </label>
        </div>

        <div className="px-lg -mt-[24px] lg:hidden">
          <label className="w-full flex items-center gap-sm min-h-[48px] px-lg rounded-surface bg-surface border border-input-border shadow-[0_4px_12px_rgba(32,43,36,0.08)] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
            <Search className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari menu…"
              aria-label="Cari menu"
              className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
            />
          </label>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-lg grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        <div className="lg:col-span-8 flex flex-col gap-xl">
          {/* Chip kategori */}
          <section aria-label="Kategori menu">
            <div
              className="flex items-center gap-sm overflow-x-auto no-scrollbar py-xs"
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
                    className={`inline-flex items-center justify-center min-h-[48px] px-lg py-sm rounded-control font-label text-label-md whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-primary-soft border border-primary text-primary'
                        : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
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
              <div className="bg-surface border border-divider rounded-surface overflow-hidden lg:bg-transparent lg:border-0 lg:overflow-visible">
                <ul className="divide-y divide-divider lg:divide-y-0 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-md">
                  {favoriteMenus.map(renderMenuRow)}
                </ul>
              </div>
            </section>
          )}

          {/* Menu lainnya */}
          {otherMenus.length > 0 && (
            <section aria-label="Menu lainnya" className="flex flex-col gap-md">
              <h2 className="font-headline text-headline-md text-on-surface">Menu lainnya</h2>
              <div className="bg-surface border border-divider rounded-surface overflow-hidden lg:bg-transparent lg:border-0 lg:overflow-visible">
                <ul className="divide-y divide-divider lg:divide-y-0 lg:grid lg:grid-cols-2 xl:grid-cols-3 lg:gap-md">
                  {otherMenus.map(renderMenuRow)}
                </ul>
              </div>
            </section>
          )}

          {filteredMenus.length === 0 && (
            <div className="bg-surface border border-divider rounded-surface p-xl text-center flex flex-col items-center gap-sm">
              <p className="font-body text-body-md text-on-surface-secondary">
                {state.menus.filter((m) => !m.isArchived).length === 0
                  ? 'Belum ada menu jualan. Tambahkan menu pertama Anda.'
                  : `Menu tidak ditemukan untuk “${search}”`}
              </p>
              {state.menus.filter((m) => !m.isArchived).length === 0 ? (
                <button
                  type="button"
                  onClick={() => navigate('tambah-menu')}
                  className="min-h-[44px] px-md rounded-control bg-primary text-on-primary font-label text-label-md cursor-pointer"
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
                  className="min-h-[44px] px-md rounded-control border border-primary text-primary font-label text-label-md cursor-pointer"
                >
                  Tampilkan semua menu
                </button>
              )}
            </div>
          )}
        </div>

        {/* Desktop Order Summary Panel (lg+) */}
        <aside className="hidden lg:flex lg:col-span-4 lg:sticky lg:top-lg flex-col gap-md bg-surface border border-divider rounded-surface p-lg">
          <div className="flex items-center justify-between gap-sm pb-md border-b border-divider">
            <h2 className="font-headline text-headline-md text-on-surface">Ringkasan pesanan</h2>
            {cartSummary.totalCount > 0 && (
              <button
                type="button"
                onClick={clearCart}
                className="min-h-[44px] px-sm rounded-control font-label text-label-sm text-danger hover:bg-danger/5 cursor-pointer"
              >
                Kosongkan
              </button>
            )}
          </div>

          {cartSummary.items.length === 0 ? (
            <div className="py-xl text-center flex flex-col items-center gap-sm text-on-surface-secondary">
              <ShoppingBag className="w-8 h-8 opacity-50" aria-hidden="true" />
              <p className="font-label text-label-md">Belum ada menu dipilih</p>
            </div>
          ) : (
            <ul className="divide-y divide-divider max-h-[360px] overflow-y-auto no-scrollbar">
              {cartSummary.items.map(({ menu, qty, effectivePrice }) => (
                <li key={menu.id} className="py-sm flex items-center justify-between gap-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-body text-body-md text-on-surface truncate">{menu.name}</p>
                    <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                      {formatRupiah(effectivePrice * qty)}
                    </p>
                  </div>
                  <div className="inline-flex items-center rounded-control bg-background border border-divider overflow-hidden shrink-0">
                    <button
                      type="button"
                      aria-label={`Kurangi ${menu.name} dari pesanan`}
                      onClick={() => updateCartQty(menu.id, -1)}
                      className="w-8 h-8 flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-[24px] text-center font-amount text-label-md text-on-surface tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      aria-label={`Tambah ${menu.name} ke pesanan`}
                      onClick={() => updateCartQty(menu.id, 1)}
                      className="w-8 h-8 flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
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
            className="w-full h-[52px] px-xl rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            Bayar
          </button>
        </aside>
      </main>

      {/* Mobile Sticky Cart Bar above floating dock (< lg) */}
      <div className="lg:hidden fixed bottom-[calc(92px+env(safe-area-inset-bottom))] inset-x-0 z-20 flex justify-center px-lg pointer-events-none">
        <div className="w-full max-w-[390px] bg-surface border border-divider rounded-surface shadow-[0_-2px_12px_rgba(32,43,36,0.10)] px-lg py-sm flex items-center justify-between gap-md pointer-events-auto">
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
              {cartSummary.totalCount} item
            </span>
            <span className="font-amount text-amount-lg text-primary tabular-nums">
              {formatRupiah(cartSummary.subtotal)}
            </span>
          </div>

          <button
            type="button"
            disabled={cartSummary.totalCount === 0}
            onClick={() => openModal({ type: 'pembayaran' })}
            className="inline-flex items-center justify-center min-h-[48px] px-xl py-md rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg disabled:opacity-40 cursor-pointer"
          >
            Bayar
          </button>
        </div>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ClipboardCheck,
  History,
  PackageMinus,
  PackagePlus,
  Plus,
  Search,
  ShoppingCart,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { formatRupiah } from '../utils/format';

export const StokScreen: React.FC = () => {
  const {
    state,
    stokFilter,
    setStokFilter,
    lowStockIngredients,
    navigate,
    openModal,
  } = useBukuQu();
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState<'bahan' | 'mutasi'>('bahan');

  const filteredIngredients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.ingredients.filter((ing) => {
      if (ing.isActive === false) return false;
      const isLow = ing.stock <= ing.minStock;
      const matchesFilter = stokFilter === 'all' || isLow;
      const matchesQuery = !q || ing.name.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [state.ingredients, stokFilter, search]);

  const filteredMovements = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.inventoryMovements.filter(
      (m) => !q || m.ingredientName.toLowerCase().includes(q) || m.reason.toLowerCase().includes(q)
    );
  }, [state.inventoryMovements, search]);

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[112px] lg:pb-2xl">
      {/* Clean Top Bar */}
      <header className="px-lg lg:px-xl pt-lg pb-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md">
        <div className="flex flex-col gap-[2px]">
          <p className="font-label text-label-sm text-on-surface-secondary">{state.warungName}</p>
          <h1 className="font-headline text-headline-lg text-on-surface">Stok bahan</h1>
        </div>

        <div className="flex items-center gap-sm">
          <label className="flex-1 lg:w-[280px] flex items-center gap-sm min-h-[46px] px-lg rounded-full bg-surface border border-divider shadow-[var(--shadow-card)] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/15">
            <Search className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari bahan…"
              aria-label="Cari bahan"
              className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
            />
          </label>

          <button
            type="button"
            onClick={() => navigate('tambah-bahan')}
            className="hidden lg:inline-flex items-center gap-xs min-h-[46px] px-lg rounded-full bg-surface border border-divider text-on-surface font-label text-label-sm hover:bg-primary-soft cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Tambah bahan</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('stok-masuk')}
            className="hidden lg:inline-flex items-center gap-xs min-h-[46px] px-lg rounded-full bg-primary hover-primary text-on-primary font-label text-label-md cursor-pointer shrink-0"
          >
            <PackagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Stok masuk</span>
          </button>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-xs flex flex-col gap-lg">
        {/* Desktop Stock Health KPI Strip */}
        <section aria-label="Ringkasan stok desktop" className="hidden lg:grid lg:grid-cols-3 gap-md">
          <article className="card-elevated rounded-surface p-lg flex items-center justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-on-surface-secondary">Total bahan aktif</span>
              <p className="font-amount text-headline-lg text-on-surface tabular-nums">
                {state.ingredients.filter((i) => i.isActive !== false).length} bahan
              </p>
            </div>
            <span className="w-11 h-11 rounded-[14px] bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <PackagePlus className="w-5 h-5" aria-hidden="true" />
            </span>
          </article>

          <article className="card-elevated rounded-surface p-lg flex items-center justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-on-surface-secondary">Stok menipis</span>
              <p
                className={`font-amount text-headline-lg tabular-nums ${
                  lowStockIngredients.length > 0 ? 'text-on-warning' : 'text-primary'
                }`}
              >
                {lowStockIngredients.length} bahan
              </p>
            </div>
            <span
              className={`w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 ${
                lowStockIngredients.length > 0
                  ? 'bg-warning text-on-warning'
                  : 'bg-primary-soft text-primary'
              }`}
            >
              <AlertTriangle className="w-5 h-5" aria-hidden="true" />
            </span>
          </article>

          <button
            type="button"
            onClick={() => navigate('daftar-belanja')}
            className="card-elevated rounded-surface p-lg flex items-center justify-between gap-md text-left hover:bg-primary-soft/45 cursor-pointer"
          >
            <div className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-on-surface-secondary">Siap dibelanjakan</span>
              <p className="font-amount text-headline-lg text-primary tabular-nums">
                {state.shoppingItems.filter((s) => !s.checked).length} item
              </p>
            </div>
            <span className="w-11 h-11 rounded-[14px] bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <ShoppingCart className="w-5 h-5" aria-hidden="true" />
            </span>
          </button>
        </section>

        {/* Pill Segmented Control + Quick Actions */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md">
          <section aria-label="Filter stok" className="lg:w-[320px]">
            <div
              className="bg-surface border border-divider rounded-full p-[4px] grid grid-cols-2 gap-xs shadow-[var(--shadow-card)]"
              role="group"
              aria-label="Tampilkan stok"
            >
              <button
                type="button"
                aria-pressed={stokFilter === 'all'}
                onClick={() => setStokFilter('all')}
                className={`min-h-[42px] px-md rounded-full font-label text-label-sm cursor-pointer ${
                  stokFilter === 'all'
                    ? 'bg-obsidian text-on-obsidian shadow-xs'
                    : 'text-on-surface-secondary hover:text-on-surface'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                aria-pressed={stokFilter === 'menipis'}
                onClick={() => setStokFilter('menipis')}
                className={`min-h-[42px] px-md rounded-full font-label text-label-sm cursor-pointer tabular-nums ${
                  stokFilter === 'menipis'
                    ? 'bg-obsidian text-on-obsidian shadow-xs'
                    : 'text-on-surface-secondary hover:text-on-surface'
                }`}
              >
                Menipis ({lowStockIngredients.length})
              </button>
            </div>
          </section>

          <section aria-label="Aksi stok" className="flex items-center gap-xs overflow-x-auto no-scrollbar py-[2px]">
            <button
              type="button"
              onClick={() => navigate('stok-masuk')}
              className="lg:hidden inline-flex items-center justify-center gap-xs min-h-[42px] px-lg rounded-full bg-primary hover-primary text-on-primary font-label text-label-sm whitespace-nowrap shrink-0 cursor-pointer"
            >
              <PackagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Stok masuk</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('hitung-stok')}
              className="inline-flex items-center justify-center gap-xs min-h-[42px] px-md rounded-full bg-surface border border-divider text-on-surface font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-primary-soft cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>Hitung stok</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('daftar-belanja')}
              className="inline-flex items-center justify-center gap-xs min-h-[42px] px-md rounded-full bg-surface border border-divider text-on-surface font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-primary-soft cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>Belanja</span>
            </button>

            <button
              type="button"
              disabled={state.ingredients.length === 0}
              onClick={() => openModal({ type: 'stok-rusak' })}
              className="inline-flex items-center justify-center gap-xs min-h-[42px] px-md rounded-full bg-surface border border-divider text-on-surface font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-primary-soft disabled:opacity-40 cursor-pointer"
            >
              <PackageMinus className="w-4 h-4 text-danger shrink-0" aria-hidden="true" />
              <span>Rusak</span>
            </button>

            <button
              type="button"
              aria-pressed={viewMode === 'mutasi'}
              onClick={() => setViewMode((m) => (m === 'bahan' ? 'mutasi' : 'bahan'))}
              className={`inline-flex items-center justify-center gap-xs min-h-[42px] px-md rounded-full font-label text-label-sm whitespace-nowrap shrink-0 border cursor-pointer ${
                viewMode === 'mutasi'
                  ? 'bg-primary-soft border-primary text-primary'
                  : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
              }`}
            >
              <History className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{viewMode === 'mutasi' ? 'Daftar bahan' : 'Mutasi'}</span>
            </button>
          </section>
        </div>

        {/* Daftar stok bahan atau Riwayat mutasi */}
        {viewMode === 'mutasi' ? (
          <section aria-label="Riwayat mutasi stok">
            <div className="card-elevated rounded-surface overflow-hidden">
              {filteredMovements.length === 0 ? (
                <div className="p-xl text-center font-body text-body-md text-on-surface-secondary">
                  Belum ada riwayat pergerakan stok.
                </div>
              ) : (
                <>
                  <ul className="lg:hidden divide-y divide-divider">
                    {filteredMovements.map((mov) => (
                      <li
                        key={mov.id}
                        className="px-lg py-md flex items-center justify-between gap-md"
                      >
                        <div className="flex flex-col gap-[2px] min-w-0">
                          <p className="font-title text-title-md text-on-surface truncate">
                            {mov.ingredientName}
                          </p>
                          <p className="font-label text-label-xs text-on-surface-secondary truncate">
                            {mov.reason} · {mov.dateKey}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p
                            className={`font-amount text-amount-md tabular-nums ${
                              mov.quantityDelta >= 0 ? 'text-success' : 'text-danger'
                            }`}
                          >
                            {mov.quantityDelta >= 0 ? '+' : ''}
                            {mov.quantityDelta} {mov.unit}
                          </p>
                          <p className="font-label text-label-xs text-on-surface-secondary tabular-nums">
                            Sisa {mov.balanceAfter} {mov.unit}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-background border-b border-divider font-label text-label-xs uppercase tracking-wider text-on-surface-secondary">
                          <th className="py-md px-lg">Tanggal</th>
                          <th className="py-md px-lg">Bahan</th>
                          <th className="py-md px-lg">Keterangan</th>
                          <th className="py-md px-lg text-right">Perubahan</th>
                          <th className="py-md px-lg text-right">Sisa akhir</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-divider">
                        {filteredMovements.map((mov) => (
                          <tr key={mov.id} className="hover:bg-background/70">
                            <td className="py-md px-lg font-label text-label-sm text-on-surface-secondary tabular-nums whitespace-nowrap">
                              {mov.dateKey}
                            </td>
                            <td className="py-md px-lg font-title text-title-md text-on-surface">
                              {mov.ingredientName}
                            </td>
                            <td className="py-md px-lg font-body text-body-md text-on-surface-secondary">
                              {mov.reason}
                            </td>
                            <td
                              className={`py-md px-lg text-right font-amount text-amount-md tabular-nums ${
                                mov.quantityDelta >= 0 ? 'text-success' : 'text-danger'
                              }`}
                            >
                              {mov.quantityDelta >= 0 ? '+' : ''}
                              {mov.quantityDelta} {mov.unit}
                            </td>
                            <td className="py-md px-lg text-right font-label text-label-md text-on-surface tabular-nums">
                              {mov.balanceAfter} {mov.unit}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </section>
        ) : (
          <section aria-label="Daftar bahan">
            <div className="card-elevated rounded-surface overflow-hidden">
              {filteredIngredients.length === 0 ? (
                <div className="p-xl text-center font-body text-body-md text-on-surface-secondary">
                  Tidak ada bahan yang cocok dengan filter ini.
                </div>
              ) : (
                <>
                  <ul className="lg:hidden divide-y divide-divider">
                    {filteredIngredients.map((ing) => {
                      const isLow = ing.stock <= ing.minStock;
                      const ratio = Math.min(
                        100,
                        Math.max(8, Math.round((ing.stock / Math.max(1, ing.minStock * 2.5)) * 100))
                      );
                      return (
                        <li
                          key={ing.id}
                          className="px-lg py-md flex flex-col gap-sm"
                        >
                          <div className="flex items-start justify-between gap-md">
                            <div className="flex items-center gap-sm flex-wrap min-w-0">
                              <p className="font-title text-title-md text-on-surface">{ing.name}</p>
                              {isLow && (
                                <span
                                  role="status"
                                  className="inline-flex items-center gap-1 px-sm py-[2px] rounded-full bg-warning text-on-warning font-label text-label-xs shrink-0"
                                >
                                  <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                                  <span>Menipis</span>
                                </span>
                              )}
                            </div>
                            <p className="font-amount text-amount-md text-on-surface text-right tabular-nums shrink-0">
                              {ing.stock} {ing.unit}
                            </p>
                          </div>

                          <div className="flex items-center gap-md">
                            <div className="flex-1 h-[6px] rounded-full bg-background overflow-hidden">
                              <div
                                className={`h-full rounded-full progress-bar-grow ${isLow ? 'bg-amber-500' : 'bg-primary'}`}
                                style={{ width: `${ratio}%` }}
                              />
                            </div>
                            <span className="font-label text-label-xs text-on-surface-secondary tabular-nums shrink-0">
                              Min {ing.minStock} {ing.unit}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-background border-b border-divider font-label text-label-xs uppercase tracking-wider text-on-surface-secondary">
                          <th className="py-md px-lg">Nama bahan</th>
                          <th className="py-md px-lg">Status</th>
                          <th className="py-md px-lg text-right">Stok saat ini</th>
                          <th className="py-md px-lg text-right">Batas minimum</th>
                          <th className="py-md px-lg text-right">Saran beli</th>
                          <th className="py-md px-lg text-right">Harga beli terakhir</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-divider">
                        {filteredIngredients.map((ing) => {
                          const isLow = ing.stock <= ing.minStock;
                          return (
                            <tr key={ing.id} className="hover:bg-background/70">
                              <td className="py-md px-lg font-title text-title-md text-on-surface">
                                {ing.name}
                              </td>
                              <td className="py-md px-lg">
                                {isLow ? (
                                  <span
                                    role="status"
                                    className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-warning text-on-warning font-label text-label-xs"
                                  >
                                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                    <span>Menipis</span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center px-sm py-xs rounded-full bg-primary-soft text-primary font-label text-label-xs">
                                    Aman
                                  </span>
                                )}
                              </td>
                              <td className="py-md px-lg text-right font-amount text-amount-md text-on-surface tabular-nums">
                                {ing.stock} {ing.unit}
                              </td>
                              <td className="py-md px-lg text-right font-label text-label-md text-on-surface-secondary tabular-nums">
                                {ing.minStock} {ing.unit}
                              </td>
                              <td className="py-md px-lg text-right font-label text-label-md text-on-surface-secondary tabular-nums">
                                {ing.suggestedRestock} {ing.unit}
                              </td>
                              <td className="py-md px-lg text-right font-amount text-amount-md text-on-surface tabular-nums">
                                {typeof ing.lastPurchasePrice === 'number'
                                  ? formatRupiah(ing.lastPurchasePrice)
                                  : '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </section>
        )}

        {/* Tombol Tambah bahan (mobile) */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => navigate('tambah-bahan')}
            className="w-full min-h-[48px] px-xl rounded-full bg-surface border border-primary/40 text-primary font-label text-label-md inline-flex items-center justify-center gap-sm shadow-[var(--shadow-card)] hover:bg-primary-soft cursor-pointer"
          >
            <Plus className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Tambah bahan baru</span>
          </button>
        </div>
      </main>
    </div>
  );
};

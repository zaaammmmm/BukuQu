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
    <div className="w-full max-w-[430px] lg:max-w-5xl mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header bertingkat */}
      <header className="flex flex-col">
        <div className="bg-primary text-on-primary px-lg lg:px-xl pt-xl pb-[44px] rounded-b-surface flex flex-col gap-xs">
          <p className="font-label text-label-md text-primary-soft">{state.warungName}</p>
          <h1 className="font-headline text-headline-lg text-on-primary">Stok bahan</h1>
          <p className="font-label text-label-sm text-primary-soft">
            Pantau sisa bahan baku warung
          </p>
        </div>

        <div className="px-lg lg:px-xl -mt-[24px]">
          <label className="w-full lg:max-w-md flex items-center gap-sm min-h-[48px] px-lg rounded-surface bg-surface border border-divider shadow-[0_4px_12px_rgba(32,43,36,0.08)] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
            <Search className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari bahan…"
              aria-label="Cari bahan"
              className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
            />
          </label>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-lg flex flex-col gap-lg">
        {/* Segmented control + Action row */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-md">
          <section aria-label="Filter stok" className="lg:w-[320px]">
            <div
              className="bg-surface border border-divider rounded-control p-xs grid grid-cols-2 gap-xs"
              role="group"
              aria-label="Tampilkan stok"
            >
              <button
                type="button"
                aria-pressed={stokFilter === 'all'}
                onClick={() => setStokFilter('all')}
                className={`min-h-[48px] px-md rounded-control font-label text-label-md transition-colors cursor-pointer ${
                  stokFilter === 'all'
                    ? 'bg-primary-soft border border-primary text-primary'
                    : 'bg-surface border border-transparent text-on-surface hover:bg-primary-soft'
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                aria-pressed={stokFilter === 'menipis'}
                onClick={() => setStokFilter('menipis')}
                className={`min-h-[48px] px-md rounded-control font-label text-label-md transition-colors cursor-pointer tabular-nums ${
                  stokFilter === 'menipis'
                    ? 'bg-primary-soft border border-primary text-primary'
                    : 'bg-surface border border-transparent text-on-surface hover:bg-primary-soft'
                }`}
              >
                Menipis ({lowStockIngredients.length})
              </button>
            </div>
          </section>

          <section aria-label="Aksi stok" className="flex flex-wrap gap-sm">
            <button
              type="button"
              onClick={() => navigate('stok-masuk')}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-md rounded-control bg-primary text-on-primary font-label text-label-sm whitespace-nowrap transition-colors hover:opacity-95 cursor-pointer"
            >
              <PackagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Stok masuk</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('hitung-stok')}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-md rounded-control bg-surface border border-primary text-primary font-label text-label-sm whitespace-nowrap transition-colors hover:bg-primary-soft cursor-pointer"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Hitung stok</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('daftar-belanja')}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-md rounded-control bg-surface border border-primary text-primary font-label text-label-sm whitespace-nowrap transition-colors hover:bg-primary-soft cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Daftar belanja</span>
            </button>

            <button
              type="button"
              disabled={state.ingredients.length === 0}
              onClick={() => openModal({ type: 'stok-rusak' })}
              className="inline-flex items-center justify-center gap-xs min-h-[48px] px-md rounded-control bg-surface border border-divider text-on-surface font-label text-label-sm whitespace-nowrap transition-colors hover:bg-primary-soft disabled:opacity-40 cursor-pointer"
            >
              <PackageMinus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Stok rusak</span>
            </button>

            <button
              type="button"
              aria-pressed={viewMode === 'mutasi'}
              onClick={() => setViewMode((m) => (m === 'bahan' ? 'mutasi' : 'bahan'))}
              className={`inline-flex items-center justify-center gap-xs min-h-[48px] px-md rounded-control font-label text-label-sm whitespace-nowrap border transition-colors cursor-pointer ${
                viewMode === 'mutasi'
                  ? 'bg-primary-soft border-primary text-primary'
                  : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
              }`}
            >
              <History className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{viewMode === 'mutasi' ? 'Lihat daftar bahan' : 'Riwayat mutasi'}</span>
            </button>
          </section>
        </div>

        {/* Daftar stok bahan atau Riwayat mutasi */}
        {viewMode === 'mutasi' ? (
          <section aria-label="Riwayat mutasi stok">
            <div className="bg-surface border border-divider rounded-surface overflow-hidden">
              {filteredMovements.length === 0 ? (
                <div className="p-xl text-center font-body text-body-md text-on-surface-secondary">
                  Belum ada riwayat pergerakan stok.
                </div>
              ) : (
                <ul className="divide-y divide-divider">
                  {filteredMovements.map((mov) => (
                    <li
                      key={mov.id}
                      className="px-lg py-md flex items-start justify-between gap-md"
                    >
                      <div className="flex flex-col gap-xs min-w-0">
                        <p className="font-title text-title-md text-on-surface">
                          {mov.ingredientName}
                        </p>
                        <p className="font-label text-label-sm text-on-surface-secondary">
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
                        <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                          Sisa {mov.balanceAfter} {mov.unit}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ) : (
        <section aria-label="Daftar bahan">
          <div className="bg-surface border border-divider rounded-surface overflow-hidden">
            {filteredIngredients.length === 0 ? (
              <div className="p-xl text-center font-body text-body-md text-on-surface-secondary">
                Tidak ada bahan yang cocok dengan filter ini.
              </div>
            ) : (
              <ul className="divide-y divide-divider">
                {filteredIngredients.map((ing) => {
                  const isLow = ing.stock <= ing.minStock;
                  return (
                    <li
                      key={ing.id}
                      className="px-lg py-md min-h-[64px] flex items-start justify-between gap-md"
                    >
                      <div className="flex flex-col gap-xs min-w-0">
                        <div className="flex items-center gap-sm flex-wrap">
                          <p className="font-body text-body-md text-on-surface">{ing.name}</p>
                          {isLow && (
                            <span
                              role="status"
                              className="inline-flex items-center gap-xs px-sm py-xs rounded-full bg-warning text-on-warning font-label text-label-sm shrink-0"
                            >
                              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>Menipis</span>
                            </span>
                          )}
                        </div>
                        <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                          Batas minimum {ing.minStock} {ing.unit}
                        </p>
                      </div>
                      <p className="font-amount text-amount-md text-on-surface text-right tabular-nums shrink-0">
                        {ing.stock} {ing.unit}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
        )}

        {/* Tombol Tambah bahan */}
        <div>
          <button
            type="button"
            onClick={() => navigate('tambah-bahan')}
            className="w-full lg:w-auto min-h-[48px] px-xl rounded-control bg-surface border border-primary text-primary font-label text-label-lg inline-flex items-center justify-center gap-sm hover:bg-primary-soft transition-colors cursor-pointer"
          >
            <Plus className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Tambah bahan</span>
          </button>
        </div>
      </main>
    </div>
  );
};

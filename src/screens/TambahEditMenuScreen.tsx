import React, { useEffect, useState } from 'react';
import { ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { calculateRecipeCostPerPortion } from '../domain/accounting';
import { MenuCategory, RecipeItem } from '../types';
import { formatRupiah, getInitials, parseRupiahInput } from '../utils/format';

interface Props {
  mode: 'add' | 'edit';
}

export const TambahEditMenuScreen: React.FC<Props> = ({ mode }) => {
  const {
    state,
    editingMenuId,
    navigate,
    saveMenuItem,
    saveMenuRecipe,
    deleteMenuItem,
    showToast,
  } = useBukuQu();

  const existing = mode === 'edit' ? state.menus.find((m) => m.id === editingMenuId) : undefined;
  const existingRecipe = existing
    ? state.recipes.find((r) => r.menuId === existing.id)
    : undefined;

  const [name, setName] = useState(existing?.name || '');
  const [price, setPrice] = useState<number>(existing?.price || 0);
  const [cost, setCost] = useState<number>(existing?.cost || 0);
  const [category, setCategory] = useState<Exclude<MenuCategory, 'semua'>>(
    existing?.category || 'makanan'
  );
  const [favorite, setFavorite] = useState<boolean>(existing?.favorite ?? false);
  const [outOfStock, setOutOfStock] = useState<boolean>(existing?.outOfStock ?? false);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [batchYield, setBatchYield] = useState<number>(existingRecipe?.batchYield || 1);
  const [recipeItems, setRecipeItems] = useState<RecipeItem[]>(existingRecipe?.items || []);

  useEffect(() => {
    setConfirmDelete(false);
    if (mode === 'edit' && existing) {
      setName(existing.name);
      setPrice(existing.price);
      setCost(existing.cost || 0);
      setCategory(existing.category);
      setFavorite(existing.favorite);
      setOutOfStock(Boolean(existing.outOfStock));
      setBatchYield(existingRecipe?.batchYield || 1);
      setRecipeItems(existingRecipe?.items || []);
    } else if (mode === 'add') {
      setName('');
      setPrice(0);
      setCost(0);
      setCategory('makanan');
      setFavorite(false);
      setOutOfStock(false);
      setBatchYield(1);
      setRecipeItems([]);
    }
  }, [mode, existing?.id, existingRecipe?.id]);

  const recipeCalc = calculateRecipeCostPerPortion({
    items: recipeItems,
    ingredients: state.ingredients,
    batchYield,
  });

  const margin = price > 0 && cost > 0 ? price - cost : null;

  const handleSave = () => {
    if (!name.trim()) {
      showToast('Isi nama menu terlebih dahulu', 'danger');
      return;
    }
    if (price <= 0) {
      showToast('Isi harga jual lebih dari Rp0', 'danger');
      return;
    }
    const savedId = saveMenuItem({
      id: mode === 'edit' ? existing?.id : undefined,
      name: name.trim(),
      price,
      cost: cost > 0 ? cost : undefined,
      category,
      favorite,
      outOfStock: mode === 'edit' ? outOfStock : false,
    });
    saveMenuRecipe(savedId, batchYield, recipeItems);
    navigate('daftar-menu');
  };

  const handleDelete = () => {
    if (!existing) return;
    deleteMenuItem(existing.id);
    navigate('daftar-menu');
  };

  return (
    <div className="w-full max-w-[430px] lg:max-w-3xl mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl lg:px-lg lg:pt-lg">
      <header className="bg-header text-on-header px-lg pt-md pb-lg rounded-b-surface lg:rounded-surface flex items-center gap-sm">
        <button
          type="button"
          onClick={() => navigate('daftar-menu')}
          aria-label="Kembali ke Daftar menu jualan"
          className="w-[42px] h-[42px] inline-flex items-center justify-center rounded-full bg-surface border border-divider text-on-surface shadow-[var(--shadow-card)] hover:bg-primary-soft shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-6 h-6" aria-hidden="true" />
        </button>
        <div className="flex flex-col">
          <p className="font-label text-label-sm text-on-header-muted">Daftar menu jualan</p>
          <h1 className="font-headline text-headline-lg text-on-header">
            {mode === 'edit' ? 'Edit menu' : 'Tambah menu'}
          </h1>
        </div>
      </header>

      <main className="px-lg pt-lg flex flex-col gap-xl">
        {/* Preview ikon / foto */}
        <section className="flex items-center gap-md">
          {existing?.imageUrl ? (
            <img
              src={existing.imageUrl}
              alt={name}
              referrerPolicy="no-referrer"
              className="w-16 h-16 rounded-surface object-cover border border-primary shrink-0"
            />
          ) : (
            <span className="w-16 h-16 rounded-surface bg-primary-soft border border-primary/30 text-primary font-headline text-headline-lg flex items-center justify-center shrink-0">
              {getInitials(name || 'MN')}
            </span>
          )}
          <div className="flex flex-col gap-xs min-w-0">
            <p className="font-title text-title-md text-on-surface truncate">
              {name.trim() || 'Nama menu baru'}
            </p>
            <p className="font-label text-label-sm text-on-surface-secondary">
              {price > 0 ? formatRupiah(price) : 'Rp0'},{' '}
              <span className="capitalize">{category}</span>
            </p>
          </div>
        </section>

        {/* Nama menu */}
        <section className="flex flex-col gap-xs">
          <label htmlFor="menu-name" className="font-label text-label-md text-on-surface">
            Nama menu
          </label>
          <input
            id="menu-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Soto Ayam"
            className="w-full min-h-[52px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </section>

        {/* Kategori */}
        <section className="flex flex-col gap-sm">
          <p className="font-label text-label-md text-on-surface">Kategori</p>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-sm">
            {(
              [
                { id: 'makanan', label: 'Makanan' },
                { id: 'minuman', label: 'Minuman' },
                { id: 'lauk', label: 'Lauk' },
                { id: 'camilan', label: 'Camilan' },
                { id: 'tambahan', label: 'Tambahan' },
              ] as const
            ).map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategory(cat.id)}
                  className={`min-h-[48px] px-xs rounded-control font-label text-label-sm border cursor-pointer ${
                    active
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Harga jual & Modal */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <div className="flex flex-col gap-xs">
            <label htmlFor="menu-price" className="font-label text-label-md text-on-surface">
              Harga jual
            </label>
            <input
              id="menu-price"
              type="text"
              inputMode="numeric"
              value={price > 0 ? formatRupiah(price) : ''}
              onChange={(e) => setPrice(parseRupiahInput(e.target.value))}
              placeholder="Rp15.000"
              className="w-full min-h-[52px] px-lg rounded-control bg-surface border border-input-border font-amount text-amount-lg text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor="menu-cost" className="font-label text-label-md text-on-surface">
              Modal bahan{' '}
              <span className="text-on-surface-secondary font-normal">(opsional)</span>
            </label>
            <input
              id="menu-cost"
              type="text"
              inputMode="numeric"
              value={cost > 0 ? formatRupiah(cost) : ''}
              onChange={(e) => setCost(parseRupiahInput(e.target.value))}
              placeholder="Rp8.000"
              className="w-full min-h-[52px] px-lg rounded-control bg-surface border border-input-border font-amount text-amount-lg text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </section>

        {margin !== null && (
          <div className="bg-primary-soft rounded-control px-lg py-md flex items-center justify-between gap-md">
            <span className="font-body text-body-md text-on-primary-soft">
              Perkiraan untung per porsi
            </span>
            <span
              className={`font-amount text-amount-md tabular-nums ${
                margin >= 0 ? 'text-primary' : 'text-danger'
              }`}
            >
              {formatRupiah(margin)}
            </span>
          </div>
        )}

        {/* Resep bahan baku & hitung HPP otomatis */}
        {state.ingredients.length > 0 && (
          <section className="bg-surface border border-divider rounded-surface p-lg flex flex-col gap-md">
            <div className="flex items-center justify-between gap-sm">
              <div>
                <h2 className="font-title text-title-md text-on-surface">
                  Resep bahan (opsional)
                </h2>
                <p className="font-label text-label-sm text-on-surface-secondary">
                  Hitung perkiraan modal per porsi dari harga beli terakhir bahan
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setRecipeItems((prev) => [
                    ...prev,
                    { ingredientId: state.ingredients[0].id, qty: 1 },
                  ])
                }
                className="min-h-[44px] px-md rounded-control border border-primary text-primary font-label text-label-sm inline-flex items-center gap-xs hover:bg-primary-soft shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Bahan</span>
              </button>
            </div>

            {recipeItems.length > 0 && (
              <>
                <div className="flex items-center justify-between gap-md">
                  <label htmlFor="recipe-yield" className="font-label text-label-md text-on-surface">
                    Hasil porsi per 1× masak (batch)
                  </label>
                  <input
                    id="recipe-yield"
                    type="number"
                    min={1}
                    inputMode="numeric"
                    value={batchYield}
                    onChange={(e) =>
                      setBatchYield(Math.max(1, parseInt(e.target.value || '1', 10) || 1))
                    }
                    className="w-24 min-h-[44px] px-md rounded-control bg-background border border-input-border font-amount text-amount-md text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="flex flex-col gap-sm">
                  {recipeItems.map((ri, idx) => {
                    const selectedIng = state.ingredients.find((i) => i.id === ri.ingredientId);
                    return (
                      <div key={idx} className="grid grid-cols-12 gap-xs items-center">
                        <select
                          aria-label={`Bahan resep ${idx + 1}`}
                          value={ri.ingredientId}
                          onChange={(e) =>
                            setRecipeItems((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, ingredientId: e.target.value } : item
                              )
                            )
                          }
                          className="col-span-6 min-h-[44px] px-sm rounded-control bg-background border border-input-border font-body text-label-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        >
                          {state.ingredients.map((ing) => (
                            <option key={ing.id} value={ing.id}>
                              {ing.name} ({ing.unit})
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          inputMode="decimal"
                          step="any"
                          min={0}
                          aria-label={`Takaran ${selectedIng?.name || 'bahan'}`}
                          value={ri.qty}
                          onChange={(e) => {
                            const q = Math.max(0, parseFloat(e.target.value || '0') || 0);
                            setRecipeItems((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, qty: q } : item))
                            );
                          }}
                          className="col-span-4 min-h-[44px] px-sm rounded-control bg-background border border-input-border font-amount text-amount-md text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                        <button
                          type="button"
                          aria-label={`Hapus bahan resep ${idx + 1}`}
                          onClick={() =>
                            setRecipeItems((prev) => prev.filter((_, i) => i !== idx))
                          }
                          className="col-span-2 min-h-[44px] inline-flex items-center justify-center rounded-control text-danger hover:bg-danger/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-primary-soft rounded-control px-md py-sm flex items-center justify-between gap-sm flex-wrap">
                  <div className="flex flex-col">
                    <span className="font-label text-label-sm text-on-primary-soft">
                      {recipeCalc.costPerPortion !== null
                        ? `Estimasi HPP resep: ${formatRupiah(recipeCalc.costPerPortion)} / porsi`
                        : `Isi harga beli bahan dulu (${recipeCalc.missingPriceIngredients.join(', ')})`}
                    </span>
                  </div>
                  {recipeCalc.costPerPortion !== null && (
                    <button
                      type="button"
                      onClick={() => setCost(recipeCalc.costPerPortion!)}
                      className="min-h-[40px] px-md rounded-control bg-primary text-on-primary font-label text-label-sm cursor-pointer"
                    >
                      Pakai modal ini
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        )}

        {/* Pengaturan switch */}
        <section className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider">
          <div className="px-lg py-md min-h-[64px] flex items-center justify-between gap-md">
            <div className="flex flex-col gap-xs">
              <span className="font-body text-body-md text-on-surface">Tampilkan di Favorit</span>
              <span className="font-label text-label-sm text-on-surface-secondary">
                Muncul paling atas di halaman Jual
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-label="Tampilkan di Favorit"
              aria-checked={favorite}
              onClick={() => setFavorite((v) => !v)}
              className={`relative inline-flex items-center w-[48px] h-[28px] rounded-full p-xs shrink-0 transition-colors cursor-pointer ${
                favorite ? 'bg-primary' : 'bg-switch-track'
              }`}
            >
              <span
                className={`w-[20px] h-[20px] rounded-full bg-switch-thumb shadow-xs transition-transform ${
                  favorite ? 'translate-x-[20px]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {mode === 'edit' && (
            <div className="px-lg py-md min-h-[64px] flex items-center justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <span className="font-body text-body-md text-on-surface">Menu sedang habis</span>
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Tidak bisa dipilih di halaman Jual
                </span>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="Menu sedang habis"
                aria-checked={outOfStock}
                onClick={() => setOutOfStock((v) => !v)}
                className={`relative inline-flex items-center w-[48px] h-[28px] rounded-full p-xs shrink-0 transition-colors cursor-pointer ${
                  outOfStock ? 'bg-primary' : 'bg-switch-track'
                }`}
              >
                <span
                  className={`w-[20px] h-[20px] rounded-full bg-switch-thumb shadow-xs transition-transform ${
                    outOfStock ? 'translate-x-[20px]' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          )}
        </section>

        {mode === 'edit' && existing && (
          confirmDelete ? (
            <div className="bg-surface border border-danger rounded-surface p-md flex flex-col gap-sm">
              <p className="font-label text-label-md text-danger">
                Yakin hapus menu &ldquo;{existing.name}&rdquo;?
              </p>
              <div className="grid grid-cols-2 gap-sm">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[48px] px-md rounded-control bg-surface border border-divider text-on-surface font-label text-label-md cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="min-h-[48px] px-md rounded-control bg-danger text-on-danger font-label text-label-md cursor-pointer"
                >
                  Ya, hapus menu
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-danger text-danger font-label text-label-md inline-flex items-center justify-center gap-sm hover:bg-danger/5 cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>Hapus menu ini</span>
            </button>
          )
        )}

        <div className="hidden lg:block">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg cursor-pointer"
          >
            {mode === 'edit' ? 'Simpan perubahan' : 'Simpan menu'}
          </button>
        </div>
      </main>

      <footer className="lg:hidden fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none">
        <div className="w-full max-w-[430px] bg-surface border-t border-divider px-lg pt-md pb-[calc(16px+env(safe-area-inset-bottom))] pointer-events-auto">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center cursor-pointer"
          >
            {mode === 'edit' ? 'Simpan perubahan' : 'Simpan menu'}
          </button>
        </div>
      </footer>
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { MenuCategory } from '../types';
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
    deleteMenuItem,
    showToast,
  } = useBukuQu();

  const existing = mode === 'edit' ? state.menus.find((m) => m.id === editingMenuId) : undefined;

  const [name, setName] = useState(existing?.name || '');
  const [price, setPrice] = useState<number>(existing?.price || 0);
  const [cost, setCost] = useState<number>(existing?.cost || 0);
  const [category, setCategory] = useState<Exclude<MenuCategory, 'semua'>>(
    existing?.category || 'makanan'
  );
  const [favorite, setFavorite] = useState<boolean>(existing?.favorite ?? false);
  const [outOfStock, setOutOfStock] = useState<boolean>(existing?.outOfStock ?? false);
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  useEffect(() => {
    setConfirmDelete(false);
    if (mode === 'edit' && existing) {
      setName(existing.name);
      setPrice(existing.price);
      setCost(existing.cost || 0);
      setCategory(existing.category);
      setFavorite(existing.favorite);
      setOutOfStock(Boolean(existing.outOfStock));
    } else if (mode === 'add') {
      setName('');
      setPrice(0);
      setCost(0);
      setCategory('makanan');
      setFavorite(false);
      setOutOfStock(false);
    }
  }, [mode, existing?.id]);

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
    saveMenuItem({
      id: mode === 'edit' ? existing?.id : undefined,
      name: name.trim(),
      price,
      cost: cost > 0 ? cost : undefined,
      category,
      favorite,
      outOfStock: mode === 'edit' ? outOfStock : false,
    });
    navigate('daftar-menu');
  };

  const handleDelete = () => {
    if (!existing) return;
    deleteMenuItem(existing.id);
    navigate('daftar-menu');
  };

  return (
    <div className="w-full max-w-[430px] lg:max-w-3xl mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      <header className="bg-primary text-on-primary px-lg pt-md pb-lg rounded-b-surface flex items-center gap-sm">
        <button
          type="button"
          onClick={() => navigate('daftar-menu')}
          aria-label="Kembali ke Daftar menu jualan"
          className="w-[48px] h-[48px] -ml-sm inline-flex items-center justify-center rounded-control text-on-primary hover:bg-white/10 shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-6 h-6" aria-hidden="true" />
        </button>
        <div className="flex flex-col">
          <p className="font-label text-label-sm text-primary-soft">Daftar menu jualan</p>
          <h1 className="font-headline text-headline-lg text-on-primary">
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
              {price > 0 ? formatRupiah(price) : 'Rp0'} ·{' '}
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
            className="w-full min-h-[52px] px-lg rounded-control bg-surface border border-divider font-body text-body-md focus:border-primary focus:ring-0"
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
              className="w-full min-h-[52px] px-lg rounded-control bg-surface border border-divider font-amount text-amount-lg text-right tabular-nums focus:border-primary focus:ring-0"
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
              className="w-full min-h-[52px] px-lg rounded-control bg-surface border border-divider font-amount text-amount-lg text-right tabular-nums focus:border-primary focus:ring-0"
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
              aria-checked={favorite}
              onClick={() => setFavorite((v) => !v)}
              className={`relative inline-flex items-center w-[48px] h-[28px] rounded-full p-xs shrink-0 transition-colors cursor-pointer ${
                favorite ? 'bg-primary' : 'bg-divider'
              }`}
            >
              <span
                className={`w-[20px] h-[20px] rounded-full bg-surface transition-transform ${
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
                aria-checked={outOfStock}
                onClick={() => setOutOfStock((v) => !v)}
                className={`relative inline-flex items-center w-[48px] h-[28px] rounded-full p-xs shrink-0 transition-colors cursor-pointer ${
                  outOfStock ? 'bg-primary' : 'bg-divider'
                }`}
              >
                <span
                  className={`w-[20px] h-[20px] rounded-full bg-surface transition-transform ${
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
            className="w-full h-[56px] px-lg rounded-control bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center hover:opacity-95 cursor-pointer"
          >
            {mode === 'edit' ? 'Simpan perubahan' : 'Simpan menu'}
          </button>
        </div>
      </footer>
    </div>
  );
};

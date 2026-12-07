import React, { useState } from 'react';
import { ArrowLeft, Minus, PackagePlus, Plus } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';

export const TambahBahanScreen: React.FC = () => {
  const { navigate, addIngredient, showToast } = useBukuQu();

  const [name, setName] = useState('');
  const [unit, setUnit] = useState('kg');
  const [customUnit, setCustomUnit] = useState('');
  const [stock, setStock] = useState(5);
  const [minStock, setMinStock] = useState(2);
  const [suggestedRestock, setSuggestedRestock] = useState(5);

  const unitOptions = ['kg', 'gram', 'liter', 'butir', 'botol', 'tabung', 'ikat', 'pcs'];
  const effectiveUnit = customUnit.trim() || unit;

  const handleSave = () => {
    if (!name.trim()) {
      showToast('Isi nama bahan terlebih dahulu', 'danger');
      return;
    }
    addIngredient({
      name: name.trim(),
      stock: Math.max(0, stock),
      minStock: Math.max(0, minStock),
      unit: effectiveUnit,
      suggestedRestock: Math.max(1, suggestedRestock),
    });
    navigate('stok');
  };

  return (
    <div className="w-full max-w-[430px] lg:max-w-3xl mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      <header className="bg-primary text-on-primary px-lg pt-md pb-lg rounded-b-surface flex items-center gap-sm">
        <button
          type="button"
          onClick={() => navigate('stok')}
          aria-label="Kembali ke Stok bahan"
          className="w-[48px] h-[48px] -ml-sm inline-flex items-center justify-center rounded-control text-on-primary hover:bg-white/10 shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-6 h-6" aria-hidden="true" />
        </button>
        <div className="flex flex-col">
          <p className="font-label text-label-sm text-primary-soft">Stok bahan</p>
          <h1 className="font-headline text-headline-lg text-on-primary">Tambah bahan</h1>
        </div>
      </header>

      <main className="px-lg pt-lg flex flex-col gap-xl">
        {/* Nama bahan */}
        <section className="flex flex-col gap-xs">
          <label htmlFor="nama-bahan" className="font-label text-label-md text-on-surface">
            Nama bahan
          </label>
          <input
            id="nama-bahan"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Contoh: Bawang merah"
            className="w-full min-h-[52px] px-lg rounded-control bg-surface border border-divider font-body text-body-md text-on-surface placeholder:text-on-surface-secondary focus:border-primary focus:ring-0"
          />
        </section>

        {/* Satuan */}
        <section className="flex flex-col gap-sm">
          <label className="font-label text-label-md text-on-surface">Satuan hitung</label>
          <div className="flex flex-wrap gap-sm" role="group" aria-label="Pilih satuan bahan">
            {unitOptions.map((u) => {
              const active = unit === u && !customUnit.trim();
              return (
                <button
                  key={u}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setUnit(u);
                    setCustomUnit('');
                  }}
                  className={`min-h-[44px] px-md rounded-control font-label text-label-md border transition-colors cursor-pointer ${
                    active
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
                  }`}
                >
                  {u}
                </button>
              );
            })}
          </div>
          <input
            type="text"
            value={customUnit}
            onChange={(e) => setCustomUnit(e.target.value)}
            placeholder="Atau ketik satuan lain (mis. pak, dus)"
            className="w-full min-h-[44px] px-lg rounded-control bg-surface border border-divider font-body text-body-md text-on-surface placeholder:text-on-surface-secondary focus:border-primary focus:ring-0"
          />
        </section>

        {/* Stok awal & Batas minimum */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <div className="bg-surface border border-divider rounded-surface p-lg flex flex-col gap-sm">
            <label htmlFor="stok-awal" className="font-label text-label-md text-on-surface">
              Stok saat ini ({effectiveUnit})
            </label>
            <div className="inline-flex items-center justify-between rounded-control bg-background border border-divider overflow-hidden">
              <button
                type="button"
                aria-label="Kurangi stok awal"
                onClick={() => setStock((v) => Math.max(0, v - 1))}
                className="w-[48px] h-[48px] flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
              >
                <Minus className="w-5 h-5" />
              </button>
              <input
                id="stok-awal"
                type="number"
                inputMode="numeric"
                value={stock}
                onChange={(e) => setStock(Math.max(0, parseInt(e.target.value || '0', 10) || 0))}
                className="w-20 h-[48px] border-0 bg-transparent text-center font-amount text-amount-lg text-on-surface tabular-nums focus:ring-0"
              />
              <button
                type="button"
                aria-label="Tambah stok awal"
                onClick={() => setStock((v) => v + 1)}
                className="w-[48px] h-[48px] flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="bg-surface border border-divider rounded-surface p-lg flex flex-col gap-sm">
            <label htmlFor="batas-min" className="font-label text-label-md text-on-surface">
              Batas menipis ({effectiveUnit})
            </label>
            <div className="inline-flex items-center justify-between rounded-control bg-background border border-divider overflow-hidden">
              <button
                type="button"
                aria-label="Kurangi batas minimum"
                onClick={() => setMinStock((v) => Math.max(0, v - 1))}
                className="w-[48px] h-[48px] flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
              >
                <Minus className="w-5 h-5" />
              </button>
              <input
                id="batas-min"
                type="number"
                inputMode="numeric"
                value={minStock}
                onChange={(e) => setMinStock(Math.max(0, parseInt(e.target.value || '0', 10) || 0))}
                className="w-20 h-[48px] border-0 bg-transparent text-center font-amount text-amount-lg text-on-surface tabular-nums focus:ring-0"
              />
              <button
                type="button"
                aria-label="Tambah batas minimum"
                onClick={() => setMinStock((v) => v + 1)}
                className="w-[48px] h-[48px] flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>
        </section>

        <div className="bg-primary-soft rounded-control px-lg py-md flex items-center gap-sm">
          <PackagePlus className="w-5 h-5 text-primary shrink-0" />
          <p className="font-label text-label-sm text-on-primary-soft">
            BukuQu otomatis memberi tanda Menipis jika sisa {name.trim() || 'bahan'} mencapai{' '}
            {minStock} {effectiveUnit} atau kurang.
          </p>
        </div>

        {/* Perkiraan jumlah beli */}
        <section className="flex flex-col gap-xs">
          <label htmlFor="saran-beli" className="font-label text-label-md text-on-surface">
            Jumlah beli standar untuk daftar belanja{' '}
            <span className="text-on-surface-secondary font-normal">(opsional)</span>
          </label>
          <div className="flex items-center gap-sm">
            <input
              id="saran-beli"
              type="number"
              inputMode="numeric"
              value={suggestedRestock}
              onChange={(e) =>
                setSuggestedRestock(Math.max(1, parseInt(e.target.value || '1', 10) || 1))
              }
              className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-divider font-amount text-amount-md text-right tabular-nums focus:border-primary focus:ring-0"
            />
            <span className="min-h-[48px] px-lg rounded-control bg-surface border border-divider font-label text-label-md text-on-surface-secondary inline-flex items-center justify-center shrink-0">
              {effectiveUnit}
            </span>
          </div>
        </section>

        <div className="hidden lg:block">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary text-on-primary font-label text-label-lg cursor-pointer hover:opacity-95"
          >
            Simpan bahan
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
            Simpan bahan
          </button>
        </div>
      </footer>
    </div>
  );
};

import React, { useState } from 'react';
import { ArrowLeft, ClipboardCheck, Minus, Plus } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';

export const HitungStokScreen: React.FC = () => {
  const { state, navigate, saveStockCount } = useBukuQu();

  const [counts, setCounts] = useState<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    state.ingredients.forEach((ing) => {
      // Match Stitch Hitung_stok.html initial Telur variance (-2) for demonstration
      map[ing.id] = ing.id === 'telur' && ing.stock === 8 ? 6 : ing.stock;
    });
    return map;
  });

  const handleSave = () => {
    saveStockCount(counts);
    navigate('stok');
  };

  return (
    <div className="w-full max-w-[430px] lg:max-w-3xl mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl lg:px-lg lg:pt-lg">
      {/* Header Task Flow */}
      <header className="bg-header text-on-header px-lg pt-md pb-lg rounded-b-surface lg:rounded-surface flex items-center gap-sm">
        <button
          type="button"
          onClick={() => navigate('stok')}
          aria-label="Kembali ke Stok bahan"
          className="w-[42px] h-[42px] inline-flex items-center justify-center rounded-full bg-surface border border-divider text-on-surface shadow-[var(--shadow-card)] hover:bg-primary-soft shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-6 h-6" aria-hidden="true" />
        </button>
        <div className="flex flex-col">
          <p className="font-label text-label-sm text-on-header-muted">Stok bahan</p>
          <h1 className="font-headline text-headline-lg text-on-header">Hitung stok</h1>
        </div>
      </header>

      <main className="px-lg pt-md flex flex-col gap-md">
        {/* Petunjuk */}
        <section aria-label="Petunjuk hitung stok">
          <div className="bg-primary-soft rounded-control px-lg py-md flex items-center gap-sm">
            <ClipboardCheck className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            <p className="font-label text-label-sm text-on-primary-soft">
              Isi jumlah fisik di dapur agar catatan stok tetap akurat.
            </p>
          </div>
        </section>

        {/* Daftar hitung stok */}
        <section aria-label="Daftar hitung stok">
          <div className="bg-surface border border-divider rounded-surface overflow-hidden">
            <ul className="divide-y divide-divider">
              {state.ingredients.map((ing) => {
                const actual = counts[ing.id] ?? ing.stock;
                const diff = actual - ing.stock;

                return (
                  <li
                    key={ing.id}
                    className="px-lg py-md flex items-center justify-between gap-md"
                  >
                    <div className="flex flex-col gap-xs min-w-0">
                      <p className="font-title text-title-md text-on-surface">{ing.name}</p>
                      <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                        Catatan: {ing.stock} {ing.unit}
                      </p>
                      <p
                        className={`font-label text-label-sm tabular-nums ${
                          diff === 0
                            ? 'text-success'
                            : diff < 0
                              ? 'text-danger'
                              : 'text-primary'
                        }`}
                      >
                        {diff === 0
                          ? 'Sesuai'
                          : `Selisih ${diff > 0 ? '+' : ''}${diff} ${ing.unit}`}
                      </p>
                    </div>

                    <div className="inline-flex items-center rounded-control bg-surface border border-input-border overflow-hidden shrink-0">
                      <button
                        type="button"
                        aria-label={`Kurangi ${ing.name}`}
                        onClick={() =>
                          setCounts((prev) => ({
                            ...prev,
                            [ing.id]: Math.max(0, (prev[ing.id] ?? ing.stock) - 1),
                          }))
                        }
                        className="w-[44px] h-[48px] flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        value={actual}
                        aria-label={`Jumlah fisik ${ing.name}`}
                        onChange={(e) =>
                          setCounts((prev) => ({
                            ...prev,
                            [ing.id]: Math.max(0, parseInt(e.target.value || '0', 10) || 0),
                          }))
                        }
                        className="w-[52px] h-[48px] border-0 p-0 text-center font-amount text-amount-md text-on-surface tabular-nums focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label={`Tambah ${ing.name}`}
                        onClick={() =>
                          setCounts((prev) => ({
                            ...prev,
                            [ing.id]: (prev[ing.id] ?? ing.stock) + 1,
                          }))
                        }
                        className="w-[44px] h-[48px] flex items-center justify-center text-primary hover:bg-primary-soft cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <div className="hidden lg:block pt-sm">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center cursor-pointer"
          >
            Simpan hasil hitungan
          </button>
        </div>
      </main>

      {/* Mobile Sticky CTA */}
      <footer className="lg:hidden fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none">
        <div className="w-full max-w-[430px] bg-surface border-t border-divider px-lg pt-md pb-[calc(16px+env(safe-area-inset-bottom))] pointer-events-auto">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm cursor-pointer"
          >
            Simpan hasil hitungan
          </button>
        </div>
      </footer>
    </div>
  );
};

import React, { useState } from 'react';
import { ArrowLeft, PackagePlus } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { formatRupiah, parseRupiahInput } from '../utils/format';

export const StokMasukScreen: React.FC = () => {
  const { state, navigate, addStockIn, showToast } = useBukuQu();

  const [selectedId, setSelectedId] = useState<string>(state.ingredients[0]?.id || 'telur');
  const [qtyIn, setQtyIn] = useState<number>(30);
  const [buyPrice, setBuyPrice] = useState<number>(65000);
  const [recordCashOut, setRecordCashOut] = useState<boolean>(true);
  const [supplierNote, setSupplierNote] = useState<string>('');

  const selected = state.ingredients.find((i) => i.id === selectedId) || state.ingredients[0];

  const handleSave = () => {
    if (!selected) return;
    if (qtyIn <= 0) {
      showToast('Isi jumlah masuk lebih dari 0', 'danger');
      return;
    }
    addStockIn({
      ingredientId: selected.id,
      qty: qtyIn,
      buyPrice,
      recordCashOut,
      supplierNote,
    });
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
          <h1 className="font-headline text-headline-lg text-on-header">Stok masuk</h1>
        </div>
      </header>

      <main className="px-lg pt-md flex flex-col gap-md">
        {/* Pilih bahan */}
        <section aria-label="Pilih bahan" className="flex flex-col gap-sm">
          <h2 className="font-label text-label-md text-on-surface">Pilih bahan</h2>
          <div className="flex flex-wrap gap-sm" role="group" aria-label="Daftar bahan">
            {state.ingredients.map((ing) => {
              const active = ing.id === selected?.id;
              return (
                <button
                  key={ing.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedId(ing.id)}
                  className={`min-h-[48px] px-lg py-sm rounded-control font-label text-label-md inline-flex items-center justify-center cursor-pointer ${
                    active
                      ? 'bg-primary-soft border border-primary text-primary'
                      : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                  }`}
                >
                  {ing.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* Ringkasan stok */}
        {selected && (
          <section aria-label="Ringkasan stok">
            <div className="bg-primary-soft rounded-control px-lg py-md flex items-center justify-between gap-md">
              <div className="flex flex-col gap-xs">
                <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                  Stok {selected.name} saat ini: {selected.stock} {selected.unit}
                </span>
                <span className="font-title text-title-md text-primary tabular-nums">
                  Setelah masuk: {selected.stock + Math.max(0, qtyIn)} {selected.unit}
                </span>
              </div>
              <PackagePlus className="w-6 h-6 text-primary shrink-0" aria-hidden="true" />
            </div>
          </section>
        )}

        {/* Jumlah masuk */}
        <section aria-label="Jumlah masuk" className="flex flex-col gap-xs">
          <label htmlFor="jumlah-masuk" className="font-label text-label-md text-on-surface">
            Jumlah masuk
          </label>
          <div className="flex items-center gap-sm">
            <input
              id="jumlah-masuk"
              type="number"
              inputMode="numeric"
              value={qtyIn || ''}
              onChange={(e) => setQtyIn(Math.max(0, parseInt(e.target.value || '0', 10) || 0))}
              className="w-full min-h-[56px] px-lg rounded-control bg-surface border border-input-border font-headline text-headline-lg text-on-surface text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
            <span className="min-h-[56px] px-lg rounded-control bg-surface border border-divider font-label text-label-md text-on-surface-secondary inline-flex items-center justify-center shrink-0">
              {selected?.unit || 'unit'}
            </span>
          </div>
          <div className="flex items-center gap-sm pt-xs" role="group" aria-label="Tambah cepat">
            {[10, 25, 50].map((inc) => (
              <button
                key={inc}
                type="button"
                onClick={() => setQtyIn((q) => q + inc)}
                className="min-h-[48px] px-md rounded-control bg-surface border border-divider font-label text-label-sm text-on-surface hover:bg-primary-soft tabular-nums cursor-pointer"
              >
                +{inc}
              </button>
            ))}
          </div>
        </section>

        {/* Total harga beli */}
        <section aria-label="Total harga beli" className="flex flex-col gap-xs">
          <label htmlFor="harga-beli" className="font-label text-label-md text-on-surface">
            Total harga beli{' '}
            <span className="text-on-surface-secondary font-normal">(opsional)</span>
          </label>
          <input
            id="harga-beli"
            type="text"
            inputMode="numeric"
            value={buyPrice > 0 ? formatRupiah(buyPrice) : ''}
            onChange={(e) => setBuyPrice(parseRupiahInput(e.target.value))}
            placeholder="Rp0"
            className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-amount text-amount-lg text-on-surface text-right tabular-nums placeholder:text-on-surface-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </section>

        {/* Catat di kas keluar */}
        <section aria-label="Pengaturan kas">
          <div className="bg-surface border border-divider rounded-surface px-lg py-md min-h-[64px] flex items-center justify-between gap-md">
            <div className="flex flex-col gap-xs min-w-0">
              <span className="font-body text-body-md text-on-surface">Catat di kas keluar</span>
              <span className="font-label text-label-sm text-on-surface-secondary">
                Menambah stok. Belum jadi biaya.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={recordCashOut}
              aria-label="Catat di kas keluar"
              onClick={() => setRecordCashOut((v) => !v)}
              className={`relative inline-flex items-center w-[48px] h-[28px] rounded-full p-xs shrink-0 transition-colors cursor-pointer ${
                recordCashOut ? 'bg-primary' : 'bg-switch-track'
              }`}
            >
              <span
                className={`w-[20px] h-[20px] rounded-full bg-switch-thumb shadow-xs transition-transform ${
                  recordCashOut ? 'translate-x-[20px]' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </section>

        {/* Pemasok / catatan */}
        <section aria-label="Pemasok atau catatan" className="flex flex-col gap-xs">
          <label htmlFor="pemasok" className="font-label text-label-md text-on-surface">
            Pemasok / catatan{' '}
            <span className="text-on-surface-secondary font-normal">(opsional)</span>
          </label>
          <input
            id="pemasok"
            type="text"
            value={supplierNote}
            onChange={(e) => setSupplierNote(e.target.value)}
            placeholder="Contoh: Agen Telur Pak Budi"
            className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md text-on-surface placeholder:text-on-surface-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </section>

        <div className="hidden lg:block pt-sm">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center cursor-pointer"
          >
            Simpan stok masuk
          </button>
        </div>
      </main>

      {/* Mobile Sticky Primary CTA */}
      <footer className="lg:hidden fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none">
        <div className="w-full max-w-[430px] bg-surface border-t border-divider px-lg pt-md pb-[calc(16px+env(safe-area-inset-bottom))] pointer-events-auto">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm cursor-pointer"
          >
            Simpan stok masuk
          </button>
        </div>
      </footer>
    </div>
  );
};

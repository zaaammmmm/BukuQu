import React from 'react';
import { ArrowLeft, Plus, Share2 } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';

export const DaftarBelanjaScreen: React.FC = () => {
  const {
    state,
    navigate,
    toggleShoppingItem,
    openModal,
    convertShoppingToStock,
    showToast,
  } = useBukuQu();

  const remainingCount = state.shoppingItems.filter((item) => !item.checked).length;

  const handleShare = async () => {
    const toBuy = state.shoppingItems.filter((i) => !i.checked);
    const lines = [
      `*Daftar Belanja ${state.warungName}*`,
      ...toBuy.map((i) => `- ${i.name}: ${i.buyQty} ${i.unit}`),
    ];
    const text = lines.join('\n');
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Daftar Belanja Warung', text });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        showToast('Daftar belanja disalin untuk dibagikan');
      }
    } catch {
      showToast('Daftar belanja siap dibagikan');
    }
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
          <h1 className="font-headline text-headline-lg text-on-header">Daftar belanja</h1>
        </div>
      </header>

      <main className="px-lg pt-md flex flex-col gap-md">
        {/* Ringkasan & aksi bagikan */}
        <section aria-label="Ringkasan belanja">
          <div className="bg-surface border border-divider rounded-surface px-lg py-md flex items-center justify-between gap-md">
            <div className="flex flex-col gap-xs min-w-0">
              <p className="font-title text-title-md text-on-surface tabular-nums">
                {remainingCount} bahan perlu dibeli
              </p>
              <p className="font-label text-label-sm text-on-surface-secondary">
                Otomatis dari stok menipis
              </p>
            </div>
            <button
              type="button"
              onClick={handleShare}
              className="min-h-[48px] px-md rounded-control bg-surface border border-primary text-primary font-label text-label-sm inline-flex items-center justify-center gap-xs shrink-0 hover:bg-primary-soft cursor-pointer"
            >
              <Share2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Bagikan</span>
            </button>
          </div>
        </section>

        {/* Checklist bahan belanja */}
        <section aria-label="Daftar item belanja">
          <div className="bg-surface border border-divider rounded-surface overflow-hidden">
            {state.shoppingItems.length === 0 ? (
              <div className="p-xl text-center font-body text-body-md text-on-surface-secondary">
                Semua daftar belanja sudah selesai dicatat ke stok.
              </div>
            ) : (
              <ul className="divide-y divide-divider">
                {state.shoppingItems.map((item) => (
                  <li
                    key={item.id}
                    className={item.checked ? 'bg-background' : 'bg-surface'}
                  >
                    <label className="px-lg py-md min-h-[68px] flex items-center justify-between gap-md cursor-pointer hover:bg-primary-soft transition-colors">
                      <div className="flex items-center gap-md min-w-0">
                        <input
                          type="checkbox"
                          checked={item.checked}
                          onChange={() => toggleShoppingItem(item.id)}
                          className="w-5 h-5 rounded border-divider text-primary focus:ring-primary shrink-0"
                        />
                        <div className="flex flex-col gap-xs min-w-0">
                          <span
                            className={`font-body text-body-md ${
                              item.checked
                                ? 'text-on-surface-secondary line-through'
                                : 'text-on-surface'
                            }`}
                          >
                            {item.name}
                          </span>
                          <span
                            className={`font-label text-label-sm tabular-nums ${
                              item.checked ? 'text-primary' : 'text-on-warning'
                            }`}
                          >
                            {item.checked ? 'Sudah dibeli' : item.remainingText}
                          </span>
                        </div>
                      </div>
                      <span
                        className={`font-amount text-amount-md tabular-nums shrink-0 ${
                          item.checked ? 'text-on-surface-secondary' : 'text-on-surface'
                        }`}
                      >
                        {item.buyQty} {item.unit}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Tambah item belanja manual */}
        <section aria-label="Tambah item belanja">
          <button
            type="button"
            onClick={() => openModal({ type: 'tambah-belanja' })}
            className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-primary text-primary font-label text-label-md inline-flex items-center justify-center gap-sm hover:bg-primary-soft cursor-pointer"
          >
            <Plus className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>Tambah ke daftar belanja</span>
          </button>
        </section>

        <div className="hidden lg:block pt-sm">
          <button
            type="button"
            onClick={convertShoppingToStock}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center cursor-pointer"
          >
            Catat ke stok masuk
          </button>
        </div>
      </main>

      {/* Mobile Sticky CTA */}
      <footer className="lg:hidden fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none">
        <div className="w-full max-w-[430px] bg-surface border-t border-divider px-lg pt-md pb-[calc(16px+env(safe-area-inset-bottom))] pointer-events-auto">
          <button
            type="button"
            onClick={convertShoppingToStock}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm cursor-pointer"
          >
            Catat ke stok masuk
          </button>
        </div>
      </footer>
    </div>
  );
};

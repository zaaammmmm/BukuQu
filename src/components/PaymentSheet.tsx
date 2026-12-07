import React, { useEffect, useState } from 'react';
import {
  ArrowLeftRight,
  Banknote,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Info,
  Loader2,
  Percent,
  QrCode,
  Share2,
  X,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { PaymentMethod, SaleTransaction } from '../types';
import { formatRupiah, parseRupiahInput } from '../utils/format';

export const PaymentSheet: React.FC = () => {
  const {
    modal,
    closeModal,
    cartSummary,
    recordSale,
    clearCart,
    unpaidDebts,
    state,
    showToast,
  } = useBukuQu();

  const [method, setMethod] = useState<PaymentMethod>('Tunai');
  const [cashReceived, setCashReceived] = useState<number>(50000);
  const [customerName, setCustomerName] = useState<string>('');
  const [discountOpen, setDiscountOpen] = useState<boolean>(false);
  const [noteOpen, setNoteOpen] = useState<boolean>(false);
  const [discount, setDiscount] = useState<number>(0);
  const [note, setNote] = useState<string>('');
  const [phase, setPhase] = useState<'form' | 'saving' | 'saved'>('form');
  const [savedTx, setSavedTx] = useState<SaleTransaction | null>(null);

  const isOpen = modal.type === 'pembayaran';

  useEffect(() => {
    if (isOpen) {
      setMethod('Tunai');
      const total = cartSummary.subtotal;
      setCashReceived(total <= 50000 ? 50000 : Math.ceil(total / 50000) * 50000);
      setCustomerName('');
      setDiscountOpen(false);
      setNoteOpen(false);
      setDiscount(0);
      setNote('');
      setPhase('form');
      setSavedTx(null);
    }
  }, [isOpen, cartSummary.subtotal]);

  if (!isOpen) return null;

  const finalTotal = Math.max(0, cartSummary.subtotal - Math.min(cartSummary.subtotal, discount));
  const change = Math.max(0, cashReceived - finalTotal);
  const isCashInsufficient = method === 'Tunai' && cashReceived < finalTotal;

  const handleSave = () => {
    if (isCashInsufficient) {
      showToast('Uang diterima kurang dari total tagihan', 'danger');
      return;
    }
    setPhase('saving');
    setTimeout(() => {
      const tx = recordSale({
        method,
        discount,
        note,
        cashReceived: method === 'Tunai' ? cashReceived : undefined,
        customerName: method === 'Utang' ? customerName : undefined,
      });
      setSavedTx(tx);
      setPhase('saved');
    }, 450);
  };

  const handleNewSale = () => {
    clearCart();
    closeModal();
  };

  const handleShareReceipt = async () => {
    if (!savedTx) return;
    const lines = [
      `*${state.warungName}*`,
      `Waktu: ${savedTx.dateKey} ${savedTx.timeLabel}`,
      `---`,
      ...savedTx.items.map(
        (it) => `${it.name} x${it.qty} = ${formatRupiah(it.price * it.qty)}`
      ),
      ...(savedTx.discount > 0 ? [`Diskon: -${formatRupiah(savedTx.discount)}`] : []),
      `---`,
      `Total: ${formatRupiah(savedTx.total)}`,
      `Bayar (${savedTx.method}): ${
        savedTx.method === 'Tunai' && savedTx.cashReceived !== undefined
          ? `${formatRupiah(savedTx.cashReceived)} (Kembalian ${formatRupiah(savedTx.change || 0)})`
          : savedTx.method === 'Utang'
            ? `Dicatat atas nama ${savedTx.customerName}`
            : 'Lunas'
      }`,
      `Terima kasih!`,
    ];
    const receiptText = lines.join('\n');

    try {
      if (navigator.share) {
        await navigator.share({ title: `Nota ${state.warungName}`, text: receiptText });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(receiptText);
        showToast('Nota disalin untuk dibagikan ke WhatsApp');
      } else {
        showToast('Nota siap dibagikan');
      }
    } catch {
      showToast('Nota disalin ke papan klip');
    }
  };

  const methodOptions: {
    id: PaymentMethod;
    label: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'Tunai', label: 'Tunai', icon: Banknote },
    { id: 'QRIS', label: 'QRIS', icon: QrCode },
    { id: 'Transfer', label: 'Transfer', icon: ArrowLeftRight },
    { id: 'Utang', label: 'Utang', icon: Clock },
  ];

  const uniqueDebtCustomers = Array.from(
    new Set(unpaidDebts.map((d) => d.customerName))
  ).slice(0, 4);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div
        className="absolute inset-0 bg-on-surface/50 backdrop-blur-[1px]"
        onClick={() => {
          if (phase !== 'saving') closeModal();
        }}
        aria-hidden="true"
      />

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        className="relative z-10 w-full max-w-[430px] max-h-[92vh] overflow-y-auto bg-surface rounded-t-surface sm:rounded-surface shadow-[0_-6px_24px_rgba(32,43,36,0.18)] px-lg pt-md pb-xl flex flex-col gap-lg"
      >
        <div className="w-10 h-1 rounded-full bg-divider mx-auto sm:hidden" aria-hidden="true" />

        {phase === 'saved' && savedTx ? (
          <>
            <div className="pt-md flex flex-col items-center text-center gap-md">
              <span className="w-16 h-16 rounded-full bg-primary-soft flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-success" aria-hidden="true" />
              </span>

              <div className="flex flex-col gap-xs">
                <h1
                  id="sheet-title"
                  className="font-headline text-headline-lg text-on-surface"
                >
                  Transaksi tersimpan
                </h1>
                <p className="font-body text-body-md text-on-surface-secondary">
                  {savedTx.method === 'Tunai'
                    ? `Tunai ${formatRupiah(savedTx.cashReceived || savedTx.total)}, kembalian ${formatRupiah(savedTx.change || 0)}`
                    : savedTx.method === 'Utang'
                      ? `Utang dicatat untuk ${savedTx.customerName}`
                      : `Dibayar lunas via ${savedTx.method}`}
                </p>
              </div>
            </div>

            <div className="bg-background border border-divider rounded-surface px-lg py-md divide-y divide-divider">
              <div className="pb-sm flex items-center justify-between gap-md">
                <span className="font-body text-body-md text-on-surface-secondary">
                  Total penjualan
                </span>
                <span className="font-amount text-amount-lg text-on-surface text-right tabular-nums">
                  {formatRupiah(savedTx.total)}
                </span>
              </div>
              <div className="pt-sm flex items-center justify-between gap-md">
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Jumlah item
                </span>
                <span className="font-label text-label-md text-on-surface text-right tabular-nums">
                  {savedTx.itemCount} item
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-sm">
              <button
                type="button"
                onClick={handleNewSale}
                className="w-full h-[56px] px-lg rounded-control bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center transition-colors hover:opacity-95 active:scale-[0.99] cursor-pointer"
              >
                Catat penjualan lagi
              </button>
              <button
                type="button"
                onClick={handleShareReceipt}
                className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-primary text-primary font-label text-label-lg inline-flex items-center justify-center gap-sm hover:bg-primary-soft transition-colors cursor-pointer"
              >
                <Share2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Bagikan nota</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <header className="flex items-center justify-between gap-md">
              <h1 id="sheet-title" className="font-headline text-headline-lg text-on-surface">
                Pembayaran
              </h1>
              <button
                type="button"
                disabled={phase === 'saving'}
                onClick={closeModal}
                aria-label="Tutup pembayaran"
                className="w-[48px] h-[48px] -mr-sm inline-flex items-center justify-center rounded-control text-on-surface-secondary hover:bg-primary-soft cursor-pointer disabled:opacity-50"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            <div className="flex items-baseline justify-between gap-md pb-md border-b border-divider">
              <span className="font-body text-body-md text-on-surface-secondary">
                Total tagihan
              </span>
              <span className="font-headline text-headline-lg text-on-surface text-right tabular-nums">
                {formatRupiah(finalTotal)}
              </span>
            </div>

            {/* Metode pembayaran */}
            <div className="flex flex-col gap-sm">
              <p className="font-label text-label-md text-on-surface">Metode bayar</p>
              <div
                className="grid grid-cols-4 gap-xs"
                role="group"
                aria-label="Pilih metode pembayaran"
              >
                {methodOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = method === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={phase === 'saving'}
                      aria-pressed={active}
                      onClick={() => setMethod(opt.id)}
                      className={`min-h-[56px] px-xs py-sm rounded-control flex flex-col items-center justify-center gap-xs transition-colors cursor-pointer disabled:cursor-not-allowed ${
                        active
                          ? 'bg-primary-soft border border-primary text-primary'
                          : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                      }`}
                    >
                      <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span className="font-label text-label-sm">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Detail sesuai metode bayar */}
            {method === 'Tunai' && (
              <div className="flex flex-col gap-md">
                <div className="flex flex-col gap-xs">
                  <label
                    htmlFor="uang-diterima"
                    className="font-label text-label-md text-on-surface"
                  >
                    Uang diterima
                  </label>
                  <input
                    id="uang-diterima"
                    type="text"
                    inputMode="numeric"
                    disabled={phase === 'saving'}
                    value={formatRupiah(cashReceived)}
                    onChange={(e) => setCashReceived(parseRupiahInput(e.target.value))}
                    className={`w-full min-h-[48px] px-lg rounded-control border font-amount text-amount-lg text-right tabular-nums focus:ring-0 ${
                      phase === 'saving'
                        ? 'bg-background border-divider text-on-surface-secondary'
                        : isCashInsufficient
                          ? 'bg-surface border-danger text-danger focus:border-danger'
                          : 'bg-surface border-divider text-on-surface focus:border-primary'
                    }`}
                  />
                </div>

                {phase !== 'saving' && (
                  <div className="grid grid-cols-3 gap-sm">
                    <button
                      type="button"
                      onClick={() => setCashReceived(finalTotal)}
                      className={`min-h-[48px] px-sm py-xs rounded-control font-label text-label-sm transition-colors cursor-pointer ${
                        cashReceived === finalTotal
                          ? 'bg-primary-soft border border-primary text-primary'
                          : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                      }`}
                    >
                      Uang pas
                    </button>
                    <button
                      type="button"
                      onClick={() => setCashReceived(50000)}
                      className={`min-h-[48px] px-sm py-xs rounded-control font-label text-label-sm tabular-nums transition-colors cursor-pointer ${
                        cashReceived === 50000
                          ? 'bg-primary-soft border border-primary text-primary'
                          : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                      }`}
                    >
                      Rp50.000
                    </button>
                    <button
                      type="button"
                      onClick={() => setCashReceived(100000)}
                      className={`min-h-[48px] px-sm py-xs rounded-control font-label text-label-sm tabular-nums transition-colors cursor-pointer ${
                        cashReceived === 100000
                          ? 'bg-primary-soft border border-primary text-primary'
                          : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                      }`}
                    >
                      Rp100.000
                    </button>
                  </div>
                )}

                <div
                  className={`rounded-control px-lg py-md flex items-center justify-between gap-md ${
                    isCashInsufficient ? 'bg-warning' : 'bg-primary-soft'
                  }`}
                >
                  <span
                    className={`font-body text-body-md ${
                      isCashInsufficient ? 'text-on-warning' : 'text-on-primary-soft'
                    }`}
                  >
                    {isCashInsufficient ? 'Kurang bayar' : 'Kembalian'}
                  </span>
                  <span
                    className={`font-amount text-amount-lg text-right tabular-nums ${
                      isCashInsufficient ? 'text-on-warning' : 'text-primary'
                    }`}
                  >
                    {isCashInsufficient
                      ? formatRupiah(finalTotal - cashReceived)
                      : formatRupiah(change)}
                  </span>
                </div>
              </div>
            )}

            {(method === 'QRIS' || method === 'Transfer') && (
              <div className="bg-primary-soft rounded-control px-lg py-md flex items-start gap-sm">
                <Info className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                <p className="font-label text-label-md text-on-primary-soft">
                  {method === 'QRIS'
                    ? 'Dicatat sebagai pembayaran non-tunai. BukuQu tidak memeriksa uang masuk.'
                    : 'Dicatat sebagai pembayaran transfer bank. Pastikan mutasi masuk sudah sesuai.'}
                </p>
              </div>
            )}

            {method === 'Utang' && (
              <div className="flex flex-col gap-sm">
                <div className="flex flex-col gap-xs">
                  <label
                    htmlFor="nama-pelanggan"
                    className="font-label text-label-md text-on-surface"
                  >
                    Nama pelanggan (boleh dikosongkan)
                  </label>
                  <input
                    id="nama-pelanggan"
                    type="text"
                    disabled={phase === 'saving'}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Pak Slamet"
                    className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-divider font-body text-body-md text-on-surface placeholder:text-on-surface-secondary focus:border-primary focus:ring-0"
                  />
                </div>
                {uniqueDebtCustomers.length > 0 && phase !== 'saving' && (
                  <div className="flex flex-wrap gap-xs">
                    {uniqueDebtCustomers.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setCustomerName(name)}
                        className={`min-h-[40px] px-md py-xs rounded-control font-label text-label-sm border transition-colors cursor-pointer ${
                          customerName === name
                            ? 'bg-primary-soft border-primary text-primary'
                            : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
                        }`}
                      >
                        {name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Baris lipat opsional (disembunyikan saat Menyimpan... persis desain) */}
            {phase !== 'saving' && (
              <div className="border-t border-b border-divider divide-y divide-divider">
                <div>
                  <button
                    type="button"
                    aria-expanded={discountOpen}
                    onClick={() => setDiscountOpen((v) => !v)}
                    className="w-full min-h-[48px] py-sm flex items-center justify-between gap-md text-on-surface hover:text-primary cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-sm">
                      <Percent className="w-4 h-4 text-on-surface-secondary shrink-0" />
                      <span className="font-body text-body-md">
                        Tambah diskon{discount > 0 ? ` (${formatRupiah(discount)})` : ''}
                      </span>
                    </span>
                    {discountOpen ? (
                      <ChevronUp className="w-5 h-5 text-on-surface-secondary shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-on-surface-secondary shrink-0" />
                    )}
                  </button>
                  {discountOpen && (
                    <div className="pb-md">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={discount > 0 ? formatRupiah(discount) : ''}
                        onChange={(e) => setDiscount(parseRupiahInput(e.target.value))}
                        placeholder="Contoh: Rp2.000"
                        className="w-full min-h-[44px] px-md rounded-control bg-background border border-divider font-amount text-amount-md text-on-surface text-right tabular-nums focus:border-primary focus:ring-0"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    aria-expanded={noteOpen}
                    onClick={() => setNoteOpen((v) => !v)}
                    className="w-full min-h-[48px] py-sm flex items-center justify-between gap-md text-on-surface hover:text-primary cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-sm">
                      <FileText className="w-4 h-4 text-on-surface-secondary shrink-0" />
                      <span className="font-body text-body-md">Tambah catatan</span>
                    </span>
                    {noteOpen ? (
                      <ChevronUp className="w-5 h-5 text-on-surface-secondary shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-on-surface-secondary shrink-0" />
                    )}
                  </button>
                  {noteOpen && (
                    <div className="pb-md">
                      <input
                        type="text"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Contoh: Sambal dipisah, tanpa kecap"
                        className="w-full min-h-[44px] px-md rounded-control bg-background border border-divider font-body text-body-md text-on-surface focus:border-primary focus:ring-0"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Simpan transaksi / Menyimpan... */}
            {phase === 'saving' ? (
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="w-full h-[56px] px-lg rounded-control bg-background border border-divider text-on-surface-secondary font-label text-label-lg inline-flex items-center justify-center gap-sm cursor-not-allowed"
              >
                <Loader2 className="w-5 h-5 shrink-0 animate-spin" aria-hidden="true" />
                <span>Menyimpan...</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSave}
                className="w-full h-[56px] px-lg rounded-control bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center transition-colors hover:opacity-95 active:scale-[0.99] cursor-pointer"
              >
                Simpan transaksi
              </button>
            )}
          </>
        )}
      </section>
    </div>
  );
};

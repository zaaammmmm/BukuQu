import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Banknote,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Info,
  Percent,
  QrCode,
  Share2,
  X,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { PaymentMethod, SaleTransaction } from '../types';
import { formatRupiah, parseRupiahInput } from '../utils/format';
import { useDialogA11y } from './Modals';

export const PaymentSheet: React.FC = () => {
  const {
    modal,
    closeModal,
    cartSummary,
    setCartItemPrice,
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
  const [priceEditOpen, setPriceEditOpen] = useState<boolean>(false);
  const [discount, setDiscount] = useState<number>(0);
  const [note, setNote] = useState<string>('');
  const [phase, setPhase] = useState<'form' | 'saved'>('form');
  const [savedTx, setSavedTx] = useState<SaleTransaction | null>(null);
  const dialogRef = useRef<HTMLElement | null>(null);
  const isSavingRef = useRef(false);

  const isOpen = modal.type === 'pembayaran';
  useDialogA11y(isOpen, closeModal, dialogRef);

  useEffect(() => {
    if (isOpen) {
      isSavingRef.current = false;
      setMethod('Tunai');
      const total = cartSummary.subtotal;
      setCashReceived(total <= 50000 ? 50000 : Math.ceil(total / 50000) * 50000);
      setCustomerName('');
      setDiscountOpen(false);
      setNoteOpen(false);
      setPriceEditOpen(false);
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
    if (isSavingRef.current) return;
    if (isCashInsufficient) {
      showToast('Uang diterima kurang dari total tagihan', 'danger');
      return;
    }
    isSavingRef.current = true;
    const tx = recordSale({
      method,
      discount,
      note,
      cashReceived: method === 'Tunai' ? cashReceived : undefined,
      customerName: method === 'Utang' ? customerName : undefined,
    });
    setSavedTx(tx);
    setPhase('saved');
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
        className="backdrop-enter absolute inset-0 bg-on-surface/50"
        onClick={closeModal}
        aria-hidden="true"
      />

      <section
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="sheet-title"
        className="sheet-enter overscroll-contain relative z-10 w-full max-w-[430px] max-h-[92dvh] overflow-y-auto bg-surface rounded-t-surface sm:rounded-surface shadow-[0_-6px_24px_rgba(32,43,36,0.18)] px-lg pt-md pb-[calc(24px+env(safe-area-inset-bottom))] flex flex-col gap-lg"
      >
        <div className="w-10 h-1 rounded-full bg-divider mx-auto sm:hidden" aria-hidden="true" />

        {phase === 'saved' && savedTx ? (
          <>
            <div className="pt-md flex flex-col items-center text-center gap-md">
              <span className="w-16 h-16 rounded-full bg-primary-soft flex items-center justify-center">
                <CheckCircle2 className="w-10 h-10 text-success" aria-hidden="true" />
              </span>

              <div className="flex flex-col gap-xs">
                <h2
                  id="sheet-title"
                  className="font-headline text-headline-lg text-on-surface"
                >
                  Transaksi tersimpan
                </h2>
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
                className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center cursor-pointer"
              >
                Catat penjualan lagi
              </button>
              <button
                type="button"
                onClick={handleShareReceipt}
                className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-primary text-primary font-label text-label-lg inline-flex items-center justify-center gap-sm hover:bg-primary-soft cursor-pointer"
              >
                <Share2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Bagikan nota</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <header className="flex items-center justify-between gap-md">
              <h2 id="sheet-title" className="font-headline text-headline-lg text-on-surface">
                Pembayaran
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup pembayaran"
                className="w-[48px] h-[48px] -mr-sm inline-flex items-center justify-center rounded-control text-on-surface-secondary hover:bg-primary-soft cursor-pointer"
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
                      aria-pressed={active}
                      onClick={() => setMethod(opt.id)}
                      className={`min-h-[56px] px-xs py-sm rounded-control flex flex-col items-center justify-center gap-xs cursor-pointer ${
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
                    value={formatRupiah(cashReceived)}
                    onChange={(e) => setCashReceived(parseRupiahInput(e.target.value))}
                    className={`w-full min-h-[48px] px-lg rounded-control border font-amount text-amount-lg text-right tabular-nums focus:outline-none focus:ring-2 ${
                      isCashInsufficient
                        ? 'bg-surface border-danger text-danger focus:border-danger focus:ring-danger/20'
                        : 'bg-surface border-divider text-on-surface focus:border-primary focus:ring-primary/20'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-3 gap-sm">
                  <button
                    type="button"
                    onClick={() => setCashReceived(finalTotal)}
                    className={`min-h-[48px] px-sm py-xs rounded-control font-label text-label-sm cursor-pointer ${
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
                    className={`min-h-[48px] px-sm py-xs rounded-control font-label text-label-sm tabular-nums cursor-pointer ${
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
                    className={`min-h-[48px] px-sm py-xs rounded-control font-label text-label-sm tabular-nums cursor-pointer ${
                      cashReceived === 100000
                        ? 'bg-primary-soft border border-primary text-primary'
                        : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                    }`}
                  >
                    Rp100.000
                  </button>
                </div>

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
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Contoh: Pak Slamet…"
                    className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md text-on-surface placeholder:text-on-surface-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                {uniqueDebtCustomers.length > 0 && (
                  <div className="flex flex-wrap gap-xs">
                    {uniqueDebtCustomers.map((name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => setCustomerName(name)}
                        className={`min-h-[44px] px-md py-xs rounded-control font-label text-label-sm border cursor-pointer ${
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

            {/* Baris lipat opsional */}
            <div className="border-t border-b border-divider divide-y divide-divider">
              <div>
                <button
                  type="button"
                  aria-expanded={priceEditOpen}
                  onClick={() => setPriceEditOpen((v) => !v)}
                  className="w-full min-h-[48px] py-sm flex items-center justify-between gap-md text-on-surface hover:text-primary cursor-pointer"
                >
                  <span className="inline-flex items-center gap-sm">
                    <Banknote className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
                    <span className="font-body text-body-md">
                      Ubah harga item transaksi
                      {cartSummary.items.some((i) => i.isPriceOverridden) ? ' (diubah)' : ''}
                    </span>
                  </span>
                  {priceEditOpen ? (
                    <ChevronUp className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
                  )}
                </button>
                {priceEditOpen && (
                  <div className="pb-md flex flex-col gap-sm">
                    {cartSummary.items.map((item) => (
                      <div
                        key={item.menu.id}
                        className="flex items-center justify-between gap-sm bg-background border border-divider rounded-control px-md py-sm"
                      >
                        <div className="min-w-0">
                          <p className="font-label text-label-md text-on-surface truncate">
                            {item.menu.name} × {item.qty}
                          </p>
                          <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                            Harga normal {formatRupiah(item.menu.price)}
                          </p>
                        </div>
                        <input
                          type="text"
                          inputMode="numeric"
                          aria-label={`Harga khusus ${item.menu.name}`}
                          value={formatRupiah(item.effectivePrice)}
                          onChange={(e) =>
                            setCartItemPrice(item.menu.id, parseRupiahInput(e.target.value))
                          }
                          className="w-32 min-h-[44px] px-sm rounded-control bg-surface border border-input-border font-amount text-amount-md text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <button
                  type="button"
                  aria-expanded={discountOpen}
                  onClick={() => setDiscountOpen((v) => !v)}
                  className="w-full min-h-[48px] py-sm flex items-center justify-between gap-md text-on-surface hover:text-primary cursor-pointer"
                >
                  <span className="inline-flex items-center gap-sm">
                    <Percent className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
                    <span className="font-body text-body-md">
                      Tambah diskon{discount > 0 ? ` (${formatRupiah(discount)})` : ''}
                    </span>
                  </span>
                  {discountOpen ? (
                    <ChevronUp className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
                  )}
                </button>
                {discountOpen && (
                  <div className="pb-md">
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label="Nominal diskon"
                      value={discount > 0 ? formatRupiah(discount) : ''}
                      onChange={(e) => setDiscount(parseRupiahInput(e.target.value))}
                      placeholder="Contoh: Rp2.000…"
                      className="w-full min-h-[44px] px-md rounded-control bg-background border border-input-border font-amount text-amount-md text-on-surface text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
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
                    <FileText className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
                    <span className="font-body text-body-md">Tambah catatan</span>
                  </span>
                  {noteOpen ? (
                    <ChevronUp className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
                  )}
                </button>
                {noteOpen && (
                  <div className="pb-md">
                    <input
                      type="text"
                      aria-label="Catatan transaksi"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      placeholder="Contoh: Sambal dipisah, tanpa kecap…"
                      className="w-full min-h-[44px] px-md rounded-control bg-background border border-input-border font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={handleSave}
              className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center cursor-pointer"
            >
              Simpan transaksi
            </button>
          </>
        )}
      </section>
    </div>
  );
};

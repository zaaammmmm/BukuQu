import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowLeftRight,
  Banknote,
  Calendar,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Plus,
  QrCode,
  Store,
} from 'lucide-react';
import { AnimatedRupiah } from '../components/AnimatedRupiah';
import { useBukuQu } from '../context/BukuQuContext';
import { ExpensePurpose, PaymentMethod } from '../types';
import { formatRupiah, formatShortTime, offsetDateKey, parseRupiahInput, toLocalDateKey } from '../utils/format';

export const CatatPengeluaranScreen: React.FC = () => {
  const { state, navigate, recordExpense, showToast } = useBukuQu();

  const [purpose, setPurpose] = useState<ExpensePurpose>('biaya-usaha');
  const [amount, setAmount] = useState<number>(0);
  const [touched, setTouched] = useState<boolean>(false);
  const [category, setCategory] = useState<string>('Gas');
  const [method, setMethod] = useState<Exclude<PaymentMethod, 'Utang'>>('Tunai');
  const [dateChoice, setDateChoice] = useState<'hari-ini' | 'kemarin' | 'kustom'>('hari-ini');
  const [customDate, setCustomDate] = useState(() => toLocalDateKey());
  const [note, setNote] = useState('');
  const [supplierOpen, setSupplierOpen] = useState(false);
  const [supplier, setSupplier] = useState('');
  const [receiptPreview, setReceiptPreview] = useState<string | undefined>(undefined);

  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const purposes: { id: ExpensePurpose; title: string; subtitle: string }[] = [
    {
      id: 'beli-bahan',
      title: 'Beli bahan (masuk stok)',
      subtitle: 'Menambah stok. Belum jadi biaya.',
    },
    {
      id: 'biaya-usaha',
      title: 'Biaya usaha',
      subtitle: 'Gas, listrik, sewa, gaji, dan sejenisnya.',
    },
    {
      id: 'ambil-pribadi',
      title: 'Ambil uang pribadi',
      subtitle: 'Tidak dihitung sebagai biaya usaha.',
    },
    {
      id: 'tambah-modal',
      title: 'Tambah modal',
      subtitle: 'Uang pribadi yang Anda masukkan ke usaha.',
    },
  ];

  const categories = [
    'Bahan baku',
    'Gas',
    'Listrik',
    'Air',
    'Sewa',
    'Gaji',
    'Transportasi',
    'Peralatan',
    'Perawatan',
    'Lainnya',
  ];

  const showZeroError = amount <= 0;
  const recordedTimeText =
    dateChoice === 'hari-ini'
      ? `Tercatat: Hari ini, ${formatShortTime().replace(':', '.')}`
      : dateChoice === 'kemarin'
        ? 'Tercatat: Kemarin'
        : `Tercatat: ${customDate}`;

  const resolvedDateKey =
    dateChoice === 'hari-ini'
      ? toLocalDateKey()
      : dateChoice === 'kemarin'
        ? offsetDateKey(-1)
        : customDate;

  const handleSubmit = () => {
    setTouched(true);
    if (amount <= 0) {
      showToast('Isi nominal lebih dari Rp0', 'danger');
      return;
    }
    recordExpense({
      purpose,
      amount,
      category,
      method,
      dateKey: resolvedDateKey,
      dateLabel: recordedTimeText.replace('Tercatat: ', ''),
      note: note.trim() || category,
      supplier: supplier.trim() || undefined,
      receiptImage: receiptPreview,
    });
    navigate('beranda');
  };

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header Task Flow */}
      <header className="bg-header text-on-header px-lg lg:px-xl pt-lg pb-md flex items-center gap-sm">
        <button
          type="button"
          onClick={() => navigate('beranda')}
          aria-label="Kembali ke Beranda"
          className="w-[42px] h-[42px] inline-flex items-center justify-center rounded-full bg-surface border border-divider text-on-surface shadow-[var(--shadow-card)] hover:bg-primary-soft shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-6 h-6" aria-hidden="true" />
        </button>
        <div className="flex flex-col">
          <p className="font-label text-label-sm text-on-header-muted">{state.warungName}</p>
          <h1 className="font-headline text-headline-lg text-on-header">Catat pengeluaran</h1>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-xs grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-xl">
        {/* Pertanyaan pertama: Uang ini untuk apa? */}
        <section aria-label="Tujuan pengeluaran" className="flex flex-col gap-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Uang ini untuk apa?</h2>

          <div
            className="grid grid-cols-1 lg:grid-cols-2 gap-sm"
            role="radiogroup"
            aria-label="Uang ini untuk apa?"
          >
            {purposes.map((p) => {
              const checked = purpose === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => {
                    setPurpose(p.id);
                    if (p.id === 'beli-bahan') setCategory('Bahan baku');
                  }}
                  className={`w-full text-left px-lg py-md min-h-[48px] rounded-control flex items-start justify-between gap-md cursor-pointer ${
                    checked
                      ? 'bg-primary-soft border border-primary'
                      : 'bg-surface border border-divider hover:bg-primary-soft'
                  }`}
                >
                  <div className="flex flex-col gap-xs">
                    <span
                      className={`font-title text-title-md ${
                        checked ? 'text-primary' : 'text-on-surface'
                      }`}
                    >
                      {p.title}
                    </span>
                    <span
                      className={`font-label text-label-sm ${
                        checked ? 'text-on-primary-soft' : 'text-on-surface-secondary'
                      }`}
                    >
                      {p.subtitle}
                    </span>
                  </div>
                  {checked ? (
                    <CheckCircle2
                      className="w-5 h-5 text-primary shrink-0 mt-xs"
                      aria-hidden="true"
                    />
                  ) : (
                    <Circle
                      className="w-5 h-5 text-on-surface-secondary shrink-0 mt-xs"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Field Nominal */}
        <section aria-label="Nominal pengeluaran" className="flex flex-col gap-xs">
          <label
            htmlFor="nominal-input"
            className="font-headline text-headline-md text-on-surface"
          >
            Nominal
          </label>
          <input
            id="nominal-input"
            type="text"
            inputMode="numeric"
            value={formatRupiah(amount)}
            onChange={(e) => {
              setTouched(true);
              setAmount(parseRupiahInput(e.target.value));
            }}
            aria-invalid={showZeroError}
            aria-describedby={showZeroError ? 'nominal-error' : undefined}
            className={`w-full min-h-[56px] px-lg rounded-control bg-surface border font-headline text-headline-lg text-on-surface text-right tabular-nums focus:outline-none focus:ring-2 ${
              showZeroError
                ? 'border-danger focus:border-danger focus:ring-danger/20'
                : 'border-input-border focus:border-primary focus:ring-primary/20'
            }`}
          />
          {showZeroError && (
            <p
              id="nominal-error"
              className={`inline-flex items-center gap-xs font-label text-label-md pt-xs ${
                touched ? 'text-danger font-semibold' : 'text-danger'
              }`}
              role="alert"
            >
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Isi nominal lebih dari Rp0</span>
            </p>
          )}
        </section>

        {/* Chip kategori */}
        {(purpose === 'biaya-usaha' || purpose === 'beli-bahan') && (
          <section aria-label="Kategori biaya" className="flex flex-col gap-sm">
            <h2 className="font-label text-label-md text-on-surface">Kategori</h2>
            <div className="flex flex-wrap gap-sm" role="group" aria-label="Pilih kategori pengeluaran">
              {categories.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={`min-h-[48px] px-md py-sm rounded-control font-label text-label-md cursor-pointer ${
                      active
                        ? 'bg-primary-soft border border-primary text-primary'
                        : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Metode bayar, Tanggal, Catatan */}
        <section aria-label="Detail pengeluaran" className="flex flex-col gap-lg">
          <div className="flex flex-col gap-sm">
            <p className="font-label text-label-md text-on-surface">Metode bayar</p>
            <div className="grid grid-cols-3 gap-sm" role="group" aria-label="Pilih metode bayar">
              {[
                { id: 'Tunai' as const, icon: Banknote },
                { id: 'QRIS' as const, icon: QrCode },
                { id: 'Transfer' as const, icon: ArrowLeftRight },
              ].map((m) => {
                const Icon = m.icon;
                const active = method === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMethod(m.id)}
                    className={`min-h-[48px] px-sm rounded-control font-label text-label-md inline-flex items-center justify-center gap-xs cursor-pointer ${
                      active
                        ? 'bg-primary-soft border border-primary text-primary'
                        : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{m.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-sm">
            <span className="font-label text-label-md text-on-surface">Tanggal</span>
            <div className="grid grid-cols-3 gap-sm" role="group" aria-label="Pilih tanggal pengeluaran">
              <button
                type="button"
                aria-pressed={dateChoice === 'hari-ini'}
                onClick={() => setDateChoice('hari-ini')}
                className={`min-h-[48px] px-sm rounded-control font-label text-label-sm inline-flex items-center justify-center cursor-pointer ${
                  dateChoice === 'hari-ini'
                    ? 'bg-primary-soft border border-primary text-primary'
                    : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                }`}
              >
                Hari ini
              </button>
              <button
                type="button"
                aria-pressed={dateChoice === 'kemarin'}
                onClick={() => setDateChoice('kemarin')}
                className={`min-h-[48px] px-sm rounded-control font-label text-label-sm inline-flex items-center justify-center cursor-pointer ${
                  dateChoice === 'kemarin'
                    ? 'bg-primary-soft border border-primary text-primary'
                    : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                }`}
              >
                Kemarin
              </button>
              <button
                type="button"
                aria-pressed={dateChoice === 'kustom'}
                onClick={() => setDateChoice('kustom')}
                className={`min-h-[48px] px-sm rounded-control font-label text-label-sm inline-flex items-center justify-center gap-xs cursor-pointer ${
                  dateChoice === 'kustom'
                    ? 'bg-primary-soft border border-primary text-primary'
                    : 'bg-surface border border-divider text-on-surface hover:bg-primary-soft'
                }`}
              >
                <Calendar className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Pilih tanggal</span>
              </button>
            </div>
            {dateChoice === 'kustom' && (
              <input
                type="date"
                aria-label="Pilih tanggal pengeluaran"
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
                className="w-full min-h-[44px] px-md rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            )}
            <p className="font-label text-label-sm text-on-surface-secondary">
              {recordedTimeText}
            </p>
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor="catatan-input" className="font-label text-label-md text-on-surface">
              Catatan
            </label>
            <input
              id="catatan-input"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Contoh: Beli 2 tabung gas 3 kg"
              className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md text-on-surface placeholder:text-on-surface-secondary focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </section>

        {/* Baris opsional */}
        <section
          aria-label="Tambahan opsional"
          className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider"
        >
          <div>
            <button
              type="button"
              aria-expanded={supplierOpen}
              onClick={() => setSupplierOpen((v) => !v)}
              className="w-full min-h-[48px] px-lg py-md flex items-center justify-between gap-md text-on-surface hover:bg-primary-soft cursor-pointer"
            >
              <span className="inline-flex items-center gap-sm">
                <Store className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
                <span className="font-body text-body-md">
                  Pemasok{supplier ? `: ${supplier}` : ''}
                </span>
              </span>
              {supplierOpen ? (
                <ChevronUp className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
              )}
            </button>
            {supplierOpen && (
              <div className="px-lg pb-md">
                <input
                  type="text"
                  aria-label="Nama pemasok"
                  value={supplier}
                  onChange={(e) => setSupplier(e.target.value)}
                  placeholder="Contoh: Agen Gas Pak RT"
                  className="w-full min-h-[44px] px-md rounded-control bg-background border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            )}
          </div>

          <div>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === 'string') {
                    setReceiptPreview(reader.result);
                  }
                };
                reader.readAsDataURL(file);
              }}
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="w-full min-h-[48px] px-lg py-md flex items-center justify-between gap-md text-on-surface hover:bg-primary-soft cursor-pointer"
            >
              <span className="inline-flex items-center gap-sm">
                <Camera className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
                <span className="font-body text-body-md">
                  {receiptPreview ? 'Ganti foto nota' : 'Tambah foto nota'}
                </span>
              </span>
              <Plus className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
            </button>
            {receiptPreview && (
              <div className="px-lg pb-md flex items-center justify-between gap-md">
                <img
                  src={receiptPreview}
                  alt="Foto nota"
                  className="h-20 w-20 rounded-control object-cover border border-divider"
                />
                <button
                  type="button"
                  onClick={() => setReceiptPreview(undefined)}
                  className="font-label text-label-sm text-danger hover:underline cursor-pointer"
                >
                  Hapus foto
                </button>
              </div>
            )}
          </div>
        </section>

        </div>

        {/* Desktop Live Summary & Submit Panel */}
        <aside className="hidden lg:flex lg:col-span-5 xl:col-span-4 lg:sticky lg:top-lg flex-col gap-lg card-elevated rounded-surface p-xl">
          <div className="flex flex-col gap-xs pb-md border-b border-divider">
            <span className="font-label text-label-xs uppercase tracking-wider text-on-surface-secondary">
              Ringkasan catatan
            </span>
            <p className="font-amount text-[28px] leading-[34px] font-extrabold text-on-surface tabular-nums tracking-tight">
              <AnimatedRupiah value={amount} duration={260} />
            </p>
          </div>

          <dl className="flex flex-col gap-sm text-body-md">
            <div className="flex items-center justify-between gap-md">
              <dt className="font-label text-label-sm text-on-surface-secondary">Tujuan</dt>
              <dd className="font-title text-label-md text-on-surface text-right">
                {purposes.find((p) => p.id === purpose)?.title}
              </dd>
            </div>
            {(purpose === 'biaya-usaha' || purpose === 'beli-bahan') && (
              <div className="flex items-center justify-between gap-md">
                <dt className="font-label text-label-sm text-on-surface-secondary">Kategori</dt>
                <dd className="font-title text-label-md text-on-surface text-right">{category}</dd>
              </div>
            )}
            <div className="flex items-center justify-between gap-md">
              <dt className="font-label text-label-sm text-on-surface-secondary">Metode</dt>
              <dd className="font-title text-label-md text-on-surface text-right">{method}</dd>
            </div>
          </dl>

          <button
            type="button"
            onClick={handleSubmit}
            className="w-full h-[52px] px-lg rounded-full bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center cursor-pointer"
          >
            Simpan pengeluaran
          </button>
        </aside>
      </main>

      {/* Sticky bottom primary button (mobile) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none">
        <div className="w-full max-w-[430px] bg-surface border-t border-divider px-lg pt-md pb-[calc(16px+env(safe-area-inset-bottom))] pointer-events-auto">
          <button
            type="button"
            onClick={handleSubmit}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center cursor-pointer"
          >
            Simpan pengeluaran
          </button>
        </div>
      </div>
    </div>
  );
};

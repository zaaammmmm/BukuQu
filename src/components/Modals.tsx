import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  FileJson,
  Landmark,
  Pencil,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { BackupPreviewMeta, parseAndValidateBackupJson } from '../domain/accounting';
import { decryptBackupPayload, isEncryptedBackupJson } from '../services/cryptoBackup';
import { PaymentMethod } from '../types';
import { formatRupiah, parseRupiahInput, toLocalDateKey } from '../utils/format';

export function useDialogA11y(
  isOpen: boolean,
  onClose: () => void,
  dialogRef: React.RefObject<HTMLElement | null>,
  canClose = true
) {
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const container = dialogRef.current;
    if (container) {
      const focusable = container.querySelectorAll<HTMLElement>(
        'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        container.focus();
      }
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && canClose) {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && container) {
        const focusable = Array.from(
          container.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose, dialogRef, canClose]);
}

export const ToastHost: React.FC = () => {
  const { toast } = useBukuQu();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-lg inset-x-0 z-[60] flex justify-center px-lg pointer-events-none"
    >
      <div
        className={`pointer-events-auto max-w-[380px] w-full px-lg py-md rounded-surface shadow-lg border flex items-center gap-sm font-label text-label-md ${
          toast.variant === 'danger'
            ? 'bg-danger text-on-danger border-danger'
            : toast.variant === 'info'
              ? 'bg-surface text-on-surface border-divider'
              : 'bg-primary text-on-primary border-primary'
        }`}
      >
        {toast.variant === 'danger' ? (
          <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
        ) : (
          <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
        )}
        <span>{toast.text}</span>
      </div>
    </div>
  );
};

export const AppModals: React.FC = () => {
  const {
    modal,
    closeModal,
    state,
    saveMenuCosts,
    cashBalance,
    closeDailyBook,
    getPeriodMetrics,
    restoreFromBackupJson,
    eraseAllData,
    addShoppingItem,
    recordStockWaste,
    correctTransaction,
    voidTransaction,
    setBerandaPeriod,
    setLaporanPeriod,
    setCustomDateRange,
    showToast,
  } = useBukuQu();

  // Modal Bahan per Menu (HPP)
  const [costDrafts, setCostDrafts] = useState<Record<string, string>>({});

  // Tutup Buku
  const [countedCash, setCountedCash] = useState(cashBalance);
  const [closingNote, setClosingNote] = useState('');

  // Tambah Belanja
  const [shopName, setShopName] = useState('');
  const [shopQty, setShopQty] = useState('1');
  const [shopUnit, setShopUnit] = useState('kg');

  // Custom date range
  const [startDate, setStartDate] = useState(() => state.customStartDate || toLocalDateKey());
  const [endDate, setEndDate] = useState(() => state.customEndDate || toLocalDateKey());

  // Cadangan Pulihkan Sheet
  const [restoreFileName, setRestoreFileName] = useState<string>('');
  const [restoreJsonText, setRestoreJsonText] = useState<string>('');
  const [restoreEncrypted, setRestoreEncrypted] = useState<boolean>(false);
  const [restorePassword, setRestorePassword] = useState<string>('');
  const [restorePlainJson, setRestorePlainJson] = useState<string>('');
  const [restoreError, setRestoreError] = useState<string>('');
  const [restorePreviewMeta, setRestorePreviewMeta] = useState<BackupPreviewMeta | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Cadangan Hapus Sheet, Koreksi & Void / Waste
  const [confirmWipeChecked, setConfirmWipeChecked] = useState(false);
  const [confirmVoidTx, setConfirmVoidTx] = useState(false);
  const [voidReason, setVoidReason] = useState('');
  const [editTxOpen, setEditTxOpen] = useState(false);
  const [editMethod, setEditMethod] = useState<PaymentMethod>('Tunai');
  const [editDiscount, setEditDiscount] = useState(0);
  const [editCustomerName, setEditCustomerName] = useState('');
  const [editTxNote, setEditTxNote] = useState('');
  const [editCorrectionReason, setEditCorrectionReason] = useState('');
  const [wasteIngId, setWasteIngId] = useState('');
  const [wasteQty, setWasteQty] = useState('1');
  const [wasteReason, setWasteReason] = useState('');
  const dialogRef = useRef<HTMLElement | null>(null);
  const isModalOpen = modal.type !== 'none' && modal.type !== 'pembayaran';

  useDialogA11y(isModalOpen, closeModal, dialogRef);

  useEffect(() => {
    if (modal.type === 'modal-menu') {
      const map: Record<string, string> = {};
      state.menus
        .filter((m) => !m.isArchived)
        .forEach((m) => {
          map[m.id] = m.cost ? String(m.cost) : '';
        });
      setCostDrafts(map);
    } else if (modal.type === 'tutup-buku') {
      setCountedCash(cashBalance);
      setClosingNote('');
    } else if (modal.type === 'tambah-belanja') {
      setShopName('');
      setShopQty('1');
      setShopUnit('kg');
    } else if (modal.type === 'cadangan-pulihkan') {
      setRestoreFileName('');
      setRestoreJsonText('');
      setRestoreEncrypted(false);
      setRestorePassword('');
      setRestorePlainJson('');
      setRestoreError('');
      setRestorePreviewMeta(null);
    } else if (modal.type === 'cadangan-hapus') {
      setConfirmWipeChecked(false);
    } else if (modal.type === 'detail-transaksi') {
      setConfirmVoidTx(false);
      setVoidReason('');
      setEditTxOpen(false);
      setEditCorrectionReason('');
    } else if (modal.type === 'stok-rusak') {
      setWasteIngId(state.ingredients[0]?.id || '');
      setWasteQty('1');
      setWasteReason('');
    } else if (modal.type === 'pilih-tanggal') {
      setStartDate(state.customStartDate || toLocalDateKey());
      setEndDate(state.customEndDate || toLocalDateKey());
    }
  }, [modal, state.menus, state.ingredients, state.customStartDate, state.customEndDate, cashBalance]);

  if (!isModalOpen) return null;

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
        aria-labelledby="modal-title"
        className="sheet-enter overscroll-contain relative z-10 w-full max-w-[430px] max-h-[90dvh] overflow-y-auto bg-surface rounded-t-surface sm:rounded-surface shadow-[0_-6px_24px_rgba(32,43,36,0.18)] px-lg pt-md pb-[calc(24px+env(safe-area-inset-bottom))] flex flex-col gap-lg"
      >
        <div className="w-10 h-1 rounded-full bg-divider mx-auto sm:hidden" aria-hidden="true" />

        {/* 1. MODAL BAHAN PER MENU */}
        {modal.type === 'modal-menu' && (
          <>
            <header className="flex items-center justify-between gap-md">
              <div>
                <h2 id="modal-title" className="font-headline text-headline-lg text-on-surface">
                  Modal bahan per menu
                </h2>
                <p className="font-label text-label-sm text-on-surface-secondary">
                  Isi perkiraan modal per porsi agar laba kotor bisa dihitung otomatis
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup"
                className="w-[44px] h-[44px] inline-flex items-center justify-center rounded-control text-on-surface-secondary hover:bg-primary-soft cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            <div className="divide-y divide-divider border border-divider rounded-surface overflow-hidden">
              {state.menus.filter((m) => !m.isArchived).map((m) => (
                <div
                  key={m.id}
                  className="px-lg py-md flex items-center justify-between gap-md bg-surface"
                >
                  <div className="min-w-0">
                    <p className="font-body text-body-md text-on-surface truncate">{m.name}</p>
                    <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                      Jual {formatRupiah(m.price)}
                    </p>
                  </div>
                  <div className="w-[140px] shrink-0">
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label={`Modal ${m.name}`}
                      placeholder="Modal Rp0"
                      value={
                        costDrafts[m.id]
                          ? formatRupiah(parseInt(costDrafts[m.id], 10) || 0)
                          : ''
                      }
                      onChange={(e) => {
                        const val = parseRupiahInput(e.target.value);
                        setCostDrafts((prev) => ({
                          ...prev,
                          [m.id]: val > 0 ? String(val) : '',
                        }));
                      }}
                      className="w-full min-h-[44px] px-md rounded-control bg-background border border-input-border font-amount text-amount-md text-on-surface text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-sm">
              <button
                type="button"
                onClick={() => {
                  const suggested: Record<string, string> = {};
                  state.menus
                    .filter((m) => !m.isArchived)
                    .forEach((m) => {
                      suggested[m.id] = String(Math.round((m.price * 0.52) / 500) * 500);
                    });
                  setCostDrafts(suggested);
                }}
                className="min-h-[48px] px-md rounded-control bg-surface border border-divider text-on-surface font-label text-label-md hover:bg-primary-soft cursor-pointer"
              >
                Isi contoh (52%)
              </button>
              <button
                type="button"
                onClick={() => {
                  const parsed: Record<string, number | undefined> = {};
                  Object.entries(costDrafts).forEach(([k, v]) => {
                    const n = parseInt(v, 10);
                    parsed[k] = !isNaN(n) && n > 0 ? n : undefined;
                  });
                  saveMenuCosts(parsed);
                  closeModal();
                }}
                className="flex-1 min-h-[48px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg cursor-pointer"
              >
                Simpan modal menu
              </button>
            </div>
          </>
        )}

        {/* 2. TUTUP BUKU HARIAN */}
        {modal.type === 'tutup-buku' && (
          <>
            <header className="flex items-center justify-between gap-md">
              <div className="flex items-center gap-sm">
                <Landmark className="w-6 h-6 text-primary" aria-hidden="true" />
                <h2 id="modal-title" className="font-headline text-headline-lg text-on-surface">
                  Tutup buku harian
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup"
                className="w-[44px] h-[44px] inline-flex items-center justify-center rounded-control text-on-surface-secondary hover:bg-primary-soft cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            {(() => {
              const todayStats = getPeriodMetrics('hari-ini');
              const diff = countedCash - cashBalance;
              return (
                <div className="flex flex-col gap-md">
                  <div className="bg-background border border-divider rounded-surface divide-y divide-divider">
                    <div className="px-lg py-md flex justify-between">
                      <span className="font-body text-body-md text-on-surface-secondary">
                        Omzet hari ini
                      </span>
                      <span className="font-amount text-amount-md text-on-surface tabular-nums">
                        {formatRupiah(todayStats.sales)}
                      </span>
                    </div>
                    <div className="px-lg py-md flex justify-between">
                      <span className="font-body text-body-md text-on-surface-secondary">
                        Pengeluaran hari ini
                      </span>
                      <span className="font-amount text-amount-md text-on-surface tabular-nums">
                        {formatRupiah(todayStats.expenses)}
                      </span>
                    </div>
                    <div className="px-lg py-md flex justify-between">
                      <span className="font-body text-body-md text-on-surface-secondary">
                        Catatan saldo kas laci
                      </span>
                      <span className="font-amount text-amount-md text-primary tabular-nums">
                        {formatRupiah(cashBalance)}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-xs">
                    <label htmlFor="counted-cash" className="font-label text-label-md text-on-surface">
                      Uang tunai fisik di laci sekarang
                    </label>
                    <input
                      id="counted-cash"
                      type="text"
                      inputMode="numeric"
                      value={formatRupiah(countedCash)}
                      onChange={(e) => setCountedCash(parseRupiahInput(e.target.value))}
                      className="w-full min-h-[52px] px-lg rounded-control bg-surface border border-input-border font-amount text-amount-lg text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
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
                        ? 'Cocok dengan catatan kas'
                        : `Selisih kas: ${diff > 0 ? '+' : ''}${formatRupiah(diff)}`}
                    </p>
                  </div>

                  <div className="flex flex-col gap-xs">
                    <label htmlFor="closing-note" className="font-label text-label-md text-on-surface">
                      Catatan tutup buku (opsional)
                    </label>
                    <input
                      id="closing-note"
                      type="text"
                      value={closingNote}
                      onChange={(e) => setClosingNote(e.target.value)}
                      placeholder="Contoh: Setor ke rekening Rp500.000…"
                      className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      closeDailyBook(countedCash, closingNote);
                      closeModal();
                    }}
                    className="w-full h-[56px] rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg cursor-pointer"
                  >
                    Simpan tutup buku
                  </button>
                </div>
              );
            })()}
          </>
        )}

        {/* 3. CADANGAN PULIHKAN SHEET */}
        {modal.type === 'cadangan-pulihkan' && (
          <>
            <header className="flex items-center justify-between gap-md">
              <h2 id="modal-title" className="font-headline text-headline-lg text-on-surface">
                Pulihkan cadangan
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup"
                className="w-[44px] h-[44px] inline-flex items-center justify-center rounded-control text-on-surface-secondary hover:bg-primary-soft cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            <div className="bg-warning rounded-control px-lg py-md flex items-start gap-sm">
              <AlertTriangle className="w-5 h-5 text-on-warning shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-label text-label-md text-on-warning">
                Catatan yang ada di HP ini sekarang akan diganti dengan isi file cadangan yang Anda
                pilih.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setRestoreFileName(file.name);
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === 'string') {
                    setRestoreJsonText(reader.result);
                    setRestorePassword('');
                    setRestorePlainJson('');
                    if (isEncryptedBackupJson(reader.result)) {
                      setRestoreEncrypted(true);
                      setRestoreError('');
                      setRestorePreviewMeta(null);
                      return;
                    }
                    setRestoreEncrypted(false);
                    const validated = parseAndValidateBackupJson(reader.result);
                    if (validated.ok) {
                      setRestoreError('');
                      setRestorePlainJson(reader.result);
                      setRestorePreviewMeta(validated.meta);
                    } else {
                      setRestoreError(validated.error);
                      setRestorePreviewMeta(null);
                    }
                  }
                };
                reader.readAsText(file);
              }}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full min-h-[96px] px-lg py-md rounded-surface border-2 border-dashed border-primary/50 bg-primary-soft/50 flex flex-col items-center justify-center gap-xs hover:bg-primary-soft cursor-pointer"
            >
              {restoreFileName ? (
                <>
                  <FileJson className="w-7 h-7 text-primary" aria-hidden="true" />
                  <span className="font-title text-title-md text-primary">{restoreFileName}</span>
                  {restoreEncrypted ? (
                    <span className="font-label text-label-sm text-primary">
                      File terenkripsi — masukkan kata sandi di bawah
                    </span>
                  ) : restorePreviewMeta ? (
                    <span className="font-label text-label-sm text-on-surface-secondary">
                      {restorePreviewMeta.warungName}, {restorePreviewMeta.txCount} transaksi (v
                      {restorePreviewMeta.schemaVersion})
                    </span>
                  ) : restoreError ? (
                    <span className="font-label text-label-sm text-danger">{restoreError}</span>
                  ) : null}
                </>
              ) : (
                <>
                  <Upload className="w-7 h-7 text-primary" aria-hidden="true" />
                  <span className="font-title text-title-md text-primary">
                    Pilih file cadangan (.json)
                  </span>
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    Ketuk untuk mencari file di HP Anda
                  </span>
                </>
              )}
            </button>

            {restoreEncrypted && !restorePlainJson && (
              <div className="flex flex-col gap-xs">
                <label
                  htmlFor="restore-password"
                  className="font-label text-label-md text-on-surface"
                >
                  Kata sandi cadangan
                </label>
                <div className="flex gap-sm">
                  <input
                    id="restore-password"
                    type="password"
                    value={restorePassword}
                    onChange={(e) => {
                      setRestorePassword(e.target.value);
                      setRestoreError('');
                    }}
                    placeholder="Masukkan kata sandi…"
                    className="flex-1 min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const plain = await decryptBackupPayload(restoreJsonText, restorePassword);
                        const validated = parseAndValidateBackupJson(plain);
                        if (!validated.ok) {
                          setRestoreError(validated.error);
                          return;
                        }
                        setRestorePlainJson(plain);
                        setRestorePreviewMeta(validated.meta);
                        setRestoreError('');
                      } catch (err) {
                        setRestoreError(
                          err instanceof Error ? err.message : 'Gagal mendekripsi cadangan.'
                        );
                      }
                    }}
                    className="min-h-[48px] px-md rounded-control border border-primary text-primary font-label text-label-sm hover:bg-primary-soft shrink-0 cursor-pointer"
                  >
                    Periksa isi
                  </button>
                </div>
                {restoreError && (
                  <p className="font-label text-label-sm text-danger">{restoreError}</p>
                )}
              </div>
            )}

            {restorePreviewMeta && (
              <div className="bg-background border border-divider rounded-surface overflow-hidden">
                <div className="grid grid-cols-3 bg-surface px-md py-xs border-b border-divider font-label text-label-sm text-on-surface-secondary">
                  <span>Data</span>
                  <span className="text-right">Saat ini</span>
                  <span className="text-right text-primary font-semibold">Cadangan</span>
                </div>
                <div className="divide-y divide-divider font-label text-label-sm">
                  <div className="grid grid-cols-3 px-md py-xs">
                    <span className="text-on-surface-secondary">Warung</span>
                    <span className="text-right truncate">{state.warungName}</span>
                    <span className="text-right text-primary truncate font-medium">
                      {restorePreviewMeta.warungName}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 px-md py-xs tabular-nums">
                    <span className="text-on-surface-secondary">Menu</span>
                    <span className="text-right">{state.menus.length}</span>
                    <span className="text-right text-primary font-medium">
                      {restorePreviewMeta.menuCount}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 px-md py-xs tabular-nums">
                    <span className="text-on-surface-secondary">Transaksi</span>
                    <span className="text-right">{state.transactions.length}</span>
                    <span className="text-right text-primary font-medium">
                      {restorePreviewMeta.txCount}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 px-md py-xs tabular-nums">
                    <span className="text-on-surface-secondary">Pengeluaran</span>
                    <span className="text-right">{state.expenses.length}</span>
                    <span className="text-right text-primary font-medium">
                      {restorePreviewMeta.expenseCount}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 px-md py-xs tabular-nums">
                    <span className="text-on-surface-secondary">Bahan baku</span>
                    <span className="text-right">{state.ingredients.length}</span>
                    <span className="text-right text-primary font-medium">
                      {restorePreviewMeta.ingredientCount}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 px-md py-xs tabular-nums">
                    <span className="text-on-surface-secondary">Piutang</span>
                    <span className="text-right">{state.debts.length}</span>
                    <span className="text-right text-primary font-medium">
                      {restorePreviewMeta.debtCount}
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-sm">
              <button
                type="button"
                disabled={!restorePlainJson}
                onClick={() => {
                  if (restoreFromBackupJson(restorePlainJson)) closeModal();
                }}
                className="w-full h-[52px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                Pulihkan data sekarang
              </button>
              <button
                type="button"
                onClick={closeModal}
                className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-divider text-on-surface font-label text-label-md cursor-pointer"
              >
                Batal
              </button>
            </div>
          </>
        )}

        {/* 4. CADANGAN HAPUS SHEET */}
        {modal.type === 'cadangan-hapus' && (
          <>
            <header className="flex items-center justify-between gap-md">
              <h2 id="modal-title" className="font-headline text-headline-lg text-on-surface">
                Hapus semua data?
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup"
                className="w-[44px] h-[44px] inline-flex items-center justify-center rounded-control text-on-surface-secondary hover:bg-primary-soft cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            <div className="flex flex-col items-center text-center gap-sm py-xs">
              <span className="w-14 h-14 rounded-full bg-danger/10 text-danger flex items-center justify-center">
                <AlertTriangle className="w-8 h-8" aria-hidden="true" />
              </span>
              <p className="font-body text-body-md text-on-surface">
                Semua catatan penjualan, pengeluaran, stok bahan, dan utang pelanggan di HP ini akan
                dihapus permanen.
              </p>
            </div>

            <label className="bg-background border border-divider rounded-control px-lg py-md flex items-center gap-md cursor-pointer">
              <input
                type="checkbox"
                checked={confirmWipeChecked}
                onChange={(e) => setConfirmWipeChecked(e.target.checked)}
                className="w-5 h-5 rounded border-divider text-danger focus:ring-danger shrink-0"
              />
              <span className="font-label text-label-md text-on-surface">
                Saya paham data tidak bisa dikembalikan kecuali ada file cadangan
              </span>
            </label>

            <div className="flex flex-col gap-sm">
              <button
                type="button"
                disabled={!confirmWipeChecked}
                onClick={() => {
                  eraseAllData();
                  closeModal();
                }}
                className="w-full h-[52px] px-lg rounded-control bg-danger text-on-danger font-label text-label-lg inline-flex items-center justify-center gap-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Trash2 className="w-5 h-5" aria-hidden="true" />
                <span>Ya, hapus semua data</span>
              </button>
              <button
                type="button"
                onClick={closeModal}
                className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-divider text-on-surface font-label text-label-md cursor-pointer"
              >
                Batal
              </button>
            </div>
          </>
        )}

        {/* 5. TAMBAH BELANJA */}
        {modal.type === 'tambah-belanja' && (
          <>
            <header className="flex items-center justify-between gap-md">
              <h2 id="modal-title" className="font-headline text-headline-lg text-on-surface">
                Tambah ke daftar belanja
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup"
                className="w-[44px] h-[44px] inline-flex items-center justify-center rounded-control text-on-surface-secondary hover:bg-primary-soft cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!shopName.trim()) {
                  showToast('Isi nama barang belanja', 'danger');
                  return;
                }
                addShoppingItem({
                  name: shopName,
                  buyQty: Math.max(1, parseInt(shopQty || '1', 10) || 1),
                  unit: shopUnit,
                });
                closeModal();
              }}
              className="flex flex-col gap-md"
            >
              <div className="flex flex-col gap-xs">
                <label htmlFor="shop-name" className="font-label text-label-md text-on-surface">
                  Nama bahan
                </label>
                <input
                  id="shop-name"
                  type="text"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Contoh: Gula pasir…"
                  className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-sm">
                <div className="flex flex-col gap-xs">
                  <label htmlFor="shop-qty" className="font-label text-label-md text-on-surface">
                    Jumlah beli
                  </label>
                  <input
                    id="shop-qty"
                    type="number"
                    inputMode="numeric"
                    value={shopQty}
                    onChange={(e) => setShopQty(e.target.value)}
                    className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-amount text-amount-md text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
                <div className="flex flex-col gap-xs">
                  <label htmlFor="shop-unit" className="font-label text-label-md text-on-surface">
                    Satuan
                  </label>
                  <input
                    id="shop-unit"
                    type="text"
                    value={shopUnit}
                    onChange={(e) => setShopUnit(e.target.value)}
                    placeholder="kg…"
                    className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full h-[52px] rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg cursor-pointer"
              >
                Tambahkan
              </button>
            </form>
          </>
        )}

        {/* 6. DETAIL TRANSAKSI */}
        {modal.type === 'detail-transaksi' && (() => {
          const tx = state.transactions.find((t) => t.id === modal.txId);
          if (!tx) return null;
          return (
            <>
              <header className="flex items-center justify-between gap-md">
                <div>
                  <h2 id="modal-title" className="font-headline text-headline-lg text-on-surface">
                    Detail transaksi
                  </h2>
                  <p className="font-label text-label-sm text-on-surface-secondary">
                    {tx.timeLabel}, {tx.method}
                    {tx.customerName ? ` (${tx.customerName})` : ''}
                    {tx.voided ? ', Dibatalkan' : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeModal}
                  aria-label="Tutup"
                  className="w-[44px] h-[44px] inline-flex items-center justify-center rounded-control text-on-surface-secondary hover:bg-primary-soft cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </header>

              <div className="bg-background border border-divider rounded-surface divide-y divide-divider">
                {tx.items.map((item, idx) => (
                  <div key={idx} className="px-lg py-md flex justify-between gap-md">
                    <span className="font-body text-body-md text-on-surface">
                      {item.name} × {item.qty}
                    </span>
                    <span className="font-amount text-amount-md text-on-surface tabular-nums">
                      {formatRupiah(item.price * item.qty)}
                    </span>
                  </div>
                ))}
                {tx.discount > 0 && (
                  <div className="px-lg py-md flex justify-between gap-md text-on-surface-secondary">
                    <span className="font-label text-label-md">Diskon</span>
                    <span className="font-amount text-amount-md tabular-nums">
                      -{formatRupiah(tx.discount)}
                    </span>
                  </div>
                )}
                <div className="px-lg py-md flex justify-between gap-md">
                  <span className="font-title text-title-md text-on-surface">Total</span>
                  <span className="font-amount text-amount-lg text-primary tabular-nums">
                    {formatRupiah(tx.total)}
                  </span>
                </div>
              </div>

              {tx.voided && tx.voidReason && (
                <div className="bg-background border border-danger/40 rounded-control px-lg py-md">
                  <p className="font-label text-label-sm text-danger">
                    Alasan pembatalan: {tx.voidReason}
                  </p>
                </div>
              )}

              {!tx.voided && tx.correctionNote && (
                <div className="bg-primary-soft border border-primary/25 rounded-control px-lg py-sm">
                  <p className="font-label text-label-sm text-on-primary-soft">
                    Dikoreksi: {tx.correctionNote}
                  </p>
                </div>
              )}

              {!tx.voided && editTxOpen && (
                <div className="bg-background border border-primary rounded-surface p-md flex flex-col gap-sm">
                  <p className="font-title text-title-md text-on-surface">Koreksi transaksi</p>

                  <div className="grid grid-cols-4 gap-xs" role="group" aria-label="Metode pembayaran koreksi">
                    {(['Tunai', 'QRIS', 'Transfer', 'Utang'] as PaymentMethod[]).map((m) => (
                      <button
                        key={m}
                        type="button"
                        aria-pressed={editMethod === m}
                        onClick={() => setEditMethod(m)}
                        className={`min-h-[40px] rounded-control font-label text-label-sm border cursor-pointer ${
                          editMethod === m
                            ? 'bg-primary-soft border-primary text-primary'
                            : 'bg-surface border-divider text-on-surface'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>

                  {editMethod === 'Utang' && (
                    <input
                      type="text"
                      aria-label="Nama pelanggan utang"
                      value={editCustomerName}
                      onChange={(e) => setEditCustomerName(e.target.value)}
                      placeholder="Nama pelanggan…"
                      className="w-full min-h-[44px] px-md rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                  )}

                  <div className="grid grid-cols-2 gap-sm">
                    <div className="flex flex-col gap-xs">
                      <label htmlFor="edit-tx-discount" className="font-label text-label-sm text-on-surface-secondary">
                        Diskon
                      </label>
                      <input
                        id="edit-tx-discount"
                        type="text"
                        inputMode="numeric"
                        value={editDiscount > 0 ? formatRupiah(editDiscount) : ''}
                        onChange={(e) => setEditDiscount(parseRupiahInput(e.target.value))}
                        placeholder="Rp0"
                        className="w-full min-h-[44px] px-md rounded-control bg-surface border border-input-border font-amount text-amount-md text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div className="flex flex-col gap-xs">
                      <label htmlFor="edit-tx-note" className="font-label text-label-sm text-on-surface-secondary">
                        Catatan nota
                      </label>
                      <input
                        id="edit-tx-note"
                        type="text"
                        value={editTxNote}
                        onChange={(e) => setEditTxNote(e.target.value)}
                        placeholder="Opsional"
                        className="w-full min-h-[44px] px-md rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  <input
                    type="text"
                    aria-label="Alasan koreksi"
                    value={editCorrectionReason}
                    onChange={(e) => setEditCorrectionReason(e.target.value)}
                    placeholder="Alasan koreksi (mis. ubah ke QRIS)…"
                    className="w-full min-h-[44px] px-md rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />

                  <div className="grid grid-cols-2 gap-sm">
                    <button
                      type="button"
                      onClick={() => setEditTxOpen(false)}
                      className="min-h-[44px] px-md rounded-control bg-surface border border-divider text-on-surface font-label text-label-md cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        correctTransaction({
                          txId: tx.id,
                          method: editMethod,
                          discount: editDiscount,
                          customerName: editCustomerName,
                          note: editTxNote,
                          correctionNote: editCorrectionReason || 'Koreksi catatan',
                        });
                        setEditTxOpen(false);
                      }}
                      className="min-h-[44px] px-md rounded-control bg-primary hover-primary text-on-primary font-label text-label-md cursor-pointer"
                    >
                      Simpan koreksi
                    </button>
                  </div>
                </div>
              )}

              {!tx.voided && !editTxOpen && (
                confirmVoidTx ? (
                  <div className="bg-background border border-danger rounded-surface p-md flex flex-col gap-sm">
                    <p className="font-label text-label-md text-danger">
                      Batalkan transaksi {formatRupiah(tx.total)}? Saldo kas, stok resep, piutang, dan laporan akan disesuaikan.
                    </p>
                    <input
                      type="text"
                      aria-label="Alasan pembatalan transaksi"
                      value={voidReason}
                      onChange={(e) => setVoidReason(e.target.value)}
                      placeholder="Alasan (mis. salah input menu)…"
                      className="w-full min-h-[44px] px-md rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                    />
                    <div className="grid grid-cols-2 gap-sm">
                      <button
                        type="button"
                        onClick={() => setConfirmVoidTx(false)}
                        className="min-h-[48px] px-md rounded-control bg-surface border border-divider text-on-surface font-label text-label-md cursor-pointer"
                      >
                        Kembali
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          voidTransaction(tx.id, voidReason);
                          closeModal();
                        }}
                        className="min-h-[48px] px-md rounded-control bg-danger text-on-danger font-label text-label-md cursor-pointer"
                      >
                        Ya, batalkan
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-sm">
                    <button
                      type="button"
                      onClick={() => {
                        setEditMethod(tx.method);
                        setEditDiscount(tx.discount || 0);
                        setEditCustomerName(tx.customerName || '');
                        setEditTxNote(tx.note || '');
                        setEditCorrectionReason('');
                        setEditTxOpen(true);
                      }}
                      className="min-h-[48px] px-md rounded-control bg-surface border border-primary text-primary font-label text-label-md inline-flex items-center justify-center gap-xs hover:bg-primary-soft cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                      <span>Koreksi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmVoidTx(true)}
                      className="min-h-[48px] px-md rounded-control bg-surface border border-danger text-danger font-label text-label-md inline-flex items-center justify-center gap-xs hover:bg-danger/5 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>Batalkan</span>
                    </button>
                  </div>
                )
              )}
            </>
          );
        })()}

        {/* 7. PILIH RENTANG TANGGAL */}
        {modal.type === 'pilih-tanggal' && (
          <>
            <header className="flex items-center justify-between gap-md">
              <h2 id="modal-title" className="font-headline text-headline-lg text-on-surface">
                Pilih tanggal
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup"
                className="w-[44px] h-[44px] inline-flex items-center justify-center rounded-control text-on-surface-secondary hover:bg-primary-soft cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            <div className="grid grid-cols-2 gap-sm">
              <div className="flex flex-col gap-xs">
                <label htmlFor="range-start" className="font-label text-label-md text-on-surface">
                  Dari tanggal
                </label>
                <input
                  id="range-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full min-h-[48px] px-md rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label htmlFor="range-end" className="font-label text-label-md text-on-surface">
                  Sampai
                </label>
                <input
                  id="range-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full min-h-[48px] px-md rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setCustomDateRange(startDate, endDate);
                if (modal.target === 'beranda') setBerandaPeriod('kustom');
                if (modal.target === 'laporan') setLaporanPeriod('kustom');
                closeModal();
              }}
              className="w-full h-[52px] rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg cursor-pointer"
            >
              Terapkan tanggal
            </button>
          </>
        )}

        {/* 8. STOK RUSAK / TERBUANG */}
        {modal.type === 'stok-rusak' && (
          <>
            <header className="flex items-center justify-between gap-md">
              <h2 id="modal-title" className="font-headline text-headline-lg text-on-surface">
                Catat stok rusak / terbuang
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup"
                className="w-[44px] h-[44px] inline-flex items-center justify-center rounded-control text-on-surface-secondary hover:bg-primary-soft cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </header>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const qty = parseFloat(wasteQty || '0');
                if (!wasteIngId || isNaN(qty) || qty <= 0) {
                  showToast('Isi bahan dan jumlah rusak lebih dari 0', 'danger');
                  return;
                }
                recordStockWaste({
                  ingredientId: wasteIngId,
                  qty,
                  reason: wasteReason,
                });
                closeModal();
              }}
              className="flex flex-col gap-md"
            >
              <div className="flex flex-col gap-xs">
                <label htmlFor="waste-ing" className="font-label text-label-md text-on-surface">
                  Bahan baku
                </label>
                <select
                  id="waste-ing"
                  value={wasteIngId}
                  onChange={(e) => setWasteIngId(e.target.value)}
                  className="w-full min-h-[48px] px-md rounded-control bg-surface border border-input-border font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  {state.ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.name} (sisa {ing.stock} {ing.unit})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-xs">
                <label htmlFor="waste-qty" className="font-label text-label-md text-on-surface">
                  Jumlah terbuang
                </label>
                <input
                  id="waste-qty"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={wasteQty}
                  onChange={(e) => setWasteQty(e.target.value)}
                  className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-amount text-amount-md text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <div className="flex flex-col gap-xs">
                <label htmlFor="waste-reason" className="font-label text-label-md text-on-surface">
                  Keterangan (opsional)
                </label>
                <input
                  id="waste-reason"
                  type="text"
                  value={wasteReason}
                  onChange={(e) => setWasteReason(e.target.value)}
                  placeholder="Contoh: Basi, pecah, atau tumpah…"
                  className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>
              <button
                type="submit"
                className="w-full h-[52px] rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg cursor-pointer"
              >
                Simpan pengurangan stok
              </button>
            </form>
          </>
        )}
      </section>
    </div>
  );
};

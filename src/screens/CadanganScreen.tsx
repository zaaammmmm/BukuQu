import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  HardDriveDownload,
  Lock,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';

export const CadanganScreen: React.FC = () => {
  const {
    state,
    storageStatus,
    navigate,
    openModal,
    runBackupDownload,
    exportCsvReport,
    resetDemoData,
  } = useBukuQu();
  const [backupPassword, setBackupPassword] = useState('');

  const totalRecords =
    state.transactions.length + state.expenses.length + state.ingredients.length + state.debts.length;
  const isEmptyData =
    state.menus.length === 0 && state.transactions.length === 0 && state.expenses.length === 0;

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header bertingkat */}
      <header className="flex flex-col lg:px-xl lg:pt-lg">
        <div className="bg-header text-on-header px-lg lg:px-xl pt-lg pb-[44px] lg:py-lg rounded-b-surface lg:rounded-surface flex flex-col lg:flex-row lg:items-center lg:justify-between gap-sm lg:gap-lg">
          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={() => navigate('lainnya')}
              aria-label="Kembali ke Lainnya"
              className="w-[48px] h-[48px] -ml-sm inline-flex items-center justify-center rounded-control text-on-header hover:bg-white/12 shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-6 h-6" aria-hidden="true" />
            </button>
            <div className="flex flex-col">
              <p className="font-label text-label-sm text-on-header-muted">Lainnya</p>
              <h1 className="font-headline text-headline-lg text-on-header">
                Cadangan dan pemulihan
              </h1>
            </div>
          </div>

          <div className="hidden lg:inline-flex items-center gap-sm px-md py-sm rounded-control bg-on-header/12 border border-on-header/20 text-on-header shrink-0">
            {state.hasBackedUp ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span className="font-label text-label-sm tabular-nums">
              {state.hasBackedUp
                ? `${state.lastBackupLabel} (${totalRecords} catatan)`
                : 'Belum pernah dicadangkan'}
            </span>
          </div>
        </div>

        {/* Floating status card mobile (-mt-24px) */}
        <div className="px-lg -mt-[24px] lg:hidden">
          {state.hasBackedUp ? (
            <div className="w-full px-lg py-md rounded-surface bg-surface border border-divider shadow-[0_4px_12px_rgba(32,43,36,0.08)] flex items-start gap-sm">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-xs min-w-0">
                <p className="font-title text-title-md text-on-surface">
                  {state.lastBackupLabel}
                </p>
                <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                  {state.lastBackupDateText}, {totalRecords} catatan tersimpan
                </p>
              </div>
            </div>
          ) : (
            <div className="w-full px-lg py-md rounded-surface bg-warning border border-warning shadow-[0_4px_12px_rgba(32,43,36,0.08)] flex items-start gap-sm">
              <AlertTriangle
                className="w-5 h-5 text-on-warning shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-xs min-w-0">
                <p className="font-title text-title-md text-on-warning">
                  Belum pernah dicadangkan
                </p>
                <p className="font-label text-label-sm text-on-warning/90">
                  Simpan salinan data warung ke HP ini agar aman jika ganti HP atau aplikasi
                  terhapus.
                </p>
              </div>
            </div>
          )}
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-lg grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        {/* Buat cadangan utama */}
        <section
          aria-label="Buat cadangan"
          className="lg:col-span-6 bg-surface border border-divider rounded-surface p-lg flex flex-col gap-md"
        >
          <div className="flex items-start gap-md">
            <span className="w-12 h-12 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
              <HardDriveDownload className="w-6 h-6" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-xs">
              <h2 className="font-headline text-headline-md text-on-surface">
                {state.hasBackedUp ? 'Simpan cadangan baru' : 'Buat cadangan pertama'}
              </h2>
              <p className="font-body text-body-md text-on-surface-secondary">
                Menyimpan semua penjualan, pengeluaran, menu, stok bahan, dan utang pelanggan dalam
                satu file aman.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-xs">
            <label
              htmlFor="backup-password"
              className="font-label text-label-sm text-on-surface-secondary inline-flex items-center gap-xs"
            >
              <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Kata sandi enkripsi backup (opsional, min. 4 karakter)</span>
            </label>
            <input
              id="backup-password"
              type="password"
              value={backupPassword}
              onChange={(e) => setBackupPassword(e.target.value)}
              placeholder="Kosongkan untuk file JSON biasa…"
              className="w-full min-h-[44px] px-md rounded-control bg-background border border-input-border font-body text-body-md text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <button
            type="button"
            onClick={() => runBackupDownload(backupPassword || undefined)}
            className="w-full h-[52px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm cursor-pointer"
          >
            <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              {backupPassword.trim()
                ? 'Buat cadangan terenkripsi'
                : state.hasBackedUp
                  ? 'Buat cadangan sekarang'
                  : 'Buat cadangan pertama'}
            </span>
          </button>
        </section>

        <div className="lg:col-span-6 flex flex-col gap-xl">
        {/* Pulihkan & Ekspor CSV */}
        <section aria-label="Opsi pemulihan dan ekspor" className="flex flex-col gap-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Pemulihan & ekspor</h2>

          <div className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider">
            <button
              type="button"
              onClick={() => openModal({ type: 'cadangan-pulihkan' })}
              className="w-full text-left px-lg py-md min-h-[68px] flex items-center justify-between gap-md hover:bg-primary-soft cursor-pointer"
            >
              <div className="flex items-center gap-md min-w-0">
                <span className="w-11 h-11 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
                  <Upload className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs min-w-0">
                  <p className="font-title text-title-md text-on-surface">Pulihkan cadangan</p>
                  <p className="font-label text-label-sm text-on-surface-secondary">
                    Kembalikan data dari file cadangan (.json)
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={exportCsvReport}
              className="w-full text-left px-lg py-md min-h-[68px] flex items-center justify-between gap-md hover:bg-primary-soft cursor-pointer"
            >
              <div className="flex items-center gap-md min-w-0">
                <span className="w-11 h-11 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs min-w-0">
                  <p className="font-title text-title-md text-on-surface">Ekspor laporan CSV</p>
                  <p className="font-label text-label-sm text-on-surface-secondary">
                    Buka catatan di Excel atau Google Sheets
                  </p>
                </div>
              </div>
            </button>

            {isEmptyData && (
              <button
                type="button"
                onClick={resetDemoData}
                className="w-full text-left px-lg py-md min-h-[68px] flex items-center justify-between gap-md hover:bg-primary-soft cursor-pointer"
              >
                <div className="flex items-center gap-md min-w-0">
                  <span className="w-11 h-11 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
                    <RotateCcw className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col gap-xs min-w-0">
                    <p className="font-title text-title-md text-on-surface">
                      Isi ulang data contoh Warung Bu Tini
                    </p>
                    <p className="font-label text-label-sm text-on-surface-secondary">
                      Kembalikan data awal bawaan aplikasi
                    </p>
                  </div>
                </div>
              </button>
            )}
          </div>
        </section>

        {/* Status penyimpanan IndexedDB */}
        <section aria-label="Status penyimpanan lokal" className="flex flex-col gap-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Penyimpanan perangkat</h2>
          <div className="bg-surface border border-divider rounded-surface px-lg py-md flex flex-col gap-xs">
            <p className="font-title text-title-md text-on-surface">
              {storageStatus.persisted
                ? 'Penyimpanan persisten aktif (IndexedDB)'
                : 'Penyimpanan browser standar (IndexedDB)'}
            </p>
            <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
              {storageStatus.usageBytes !== null && storageStatus.quotaBytes !== null
                ? `Terpakai ${(storageStatus.usageBytes / (1024 * 1024)).toFixed(2)} MB dari ${(
                    storageStatus.quotaBytes /
                    (1024 * 1024)
                  ).toFixed(0)} MB. `
                : ''}
              Tetap buat cadangan JSON berkala agar data aman bila ganti HP atau hapus data browser.
            </p>
          </div>
        </section>

        {/* Zona berbahaya: Hapus semua data */}
        <section aria-label="Hapus semua data" className="flex flex-col gap-sm">
          <h2 className="font-headline text-headline-md text-danger">Hapus data</h2>
          <div className="bg-surface border border-divider rounded-surface p-lg flex flex-col gap-md">
            <p className="font-body text-body-md text-on-surface-secondary">
              Menghapus seluruh catatan transaksi, pengeluaran, stok bahan, dan utang pelanggan di
              HP ini.
            </p>
            <button
              type="button"
              onClick={() => openModal({ type: 'cadangan-hapus' })}
              className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-danger text-danger font-label text-label-lg inline-flex items-center justify-center gap-sm hover:bg-danger/5 cursor-pointer"
            >
              <Trash2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Hapus semua data</span>
            </button>
          </div>
        </section>
        </div>
      </main>
    </div>
  );
};

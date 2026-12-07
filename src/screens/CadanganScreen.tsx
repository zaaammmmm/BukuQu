import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  HardDriveDownload,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';

export const CadanganScreen: React.FC = () => {
  const {
    state,
    navigate,
    openModal,
    runBackupDownload,
    exportCsvReport,
    resetDemoData,
    toggleNeverBackedUpPreview,
  } = useBukuQu();

  const totalRecords =
    state.transactions.length + state.expenses.length + state.ingredients.length + state.debts.length;

  return (
    <div className="w-full max-w-[430px] lg:max-w-3xl mx-auto min-h-screen flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header bertingkat */}
      <header className="flex flex-col">
        <div className="bg-primary text-on-primary px-lg pt-lg pb-[44px] lg:rounded-b-surface flex items-center gap-sm">
          <button
            type="button"
            onClick={() => navigate('lainnya')}
            aria-label="Kembali ke Lainnya"
            className="w-[48px] h-[48px] -ml-sm inline-flex items-center justify-center rounded-control text-on-primary hover:opacity-90 shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-6 h-6" aria-hidden="true" />
          </button>
          <div className="flex flex-col">
            <p className="font-label text-label-sm text-primary-soft">Lainnya</p>
            <h1 className="font-headline text-headline-lg text-on-primary">
              Cadangan dan pemulihan
            </h1>
          </div>
        </div>

        {/* Floating status card (-mt-24px) */}
        <div className="px-lg -mt-[24px]">
          {state.hasBackedUp ? (
            <div className="w-full px-lg py-md rounded-surface bg-surface border border-divider shadow-[0_4px_12px_rgba(32,43,36,0.08)] flex items-start gap-sm">
              <CheckCircle2 className="w-5 h-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <div className="flex flex-col gap-xs min-w-0">
                <p className="font-title text-title-md text-on-surface">
                  {state.lastBackupLabel}
                </p>
                <p className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                  {state.lastBackupDateText} · {totalRecords} catatan tersimpan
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

      <main className="px-lg pt-lg flex flex-col gap-xl">
        {/* Buat cadangan utama */}
        <section
          aria-label="Buat cadangan"
          className="bg-surface border border-divider rounded-surface p-lg flex flex-col gap-md"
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

          <button
            type="button"
            onClick={runBackupDownload}
            className="w-full h-[52px] px-lg rounded-control bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-sm hover:opacity-95 transition-colors cursor-pointer"
          >
            <Download className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              {state.hasBackedUp ? 'Buat cadangan sekarang' : 'Buat cadangan pertama'}
            </span>
          </button>
        </section>

        {/* Pulihkan & Ekspor CSV */}
        <section aria-label="Opsi pemulihan dan ekspor" className="flex flex-col gap-sm">
          <h2 className="font-headline text-headline-md text-on-surface">Pemulihan & ekspor</h2>

          <div className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider">
            <button
              type="button"
              onClick={() => openModal({ type: 'cadangan-pulihkan' })}
              className="w-full text-left px-lg py-md min-h-[68px] flex items-center justify-between gap-md hover:bg-primary-soft transition-colors cursor-pointer"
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
              className="w-full text-left px-lg py-md min-h-[68px] flex items-center justify-between gap-md hover:bg-primary-soft transition-colors cursor-pointer"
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

            {state.dataClearedEmpty && (
              <button
                type="button"
                onClick={resetDemoData}
                className="w-full text-left px-lg py-md min-h-[68px] flex items-center justify-between gap-md hover:bg-primary-soft transition-colors cursor-pointer"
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

        {/* Switch pratinjau state Belum pernah dicadangkan */}
        <section aria-label="Mode pratinjau cadangan">
          <div className="bg-surface border border-divider rounded-surface px-lg py-md flex items-center justify-between gap-md">
            <div className="flex flex-col gap-xs min-w-0">
              <span className="font-body text-body-md text-on-surface">
                Pratinjau status belum pernah dicadangkan
              </span>
              <span className="font-label text-label-sm text-on-surface-secondary">
                Tampilkan banner peringatan untuk pengguna baru
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={!state.hasBackedUp}
              onClick={toggleNeverBackedUpPreview}
              className={`relative inline-flex items-center w-[48px] h-[28px] rounded-full p-xs shrink-0 transition-colors cursor-pointer ${
                !state.hasBackedUp ? 'bg-primary' : 'bg-divider'
              }`}
            >
              <span
                className={`w-[20px] h-[20px] rounded-full bg-surface transition-transform ${
                  !state.hasBackedUp ? 'translate-x-[20px]' : 'translate-x-0'
                }`}
              />
            </button>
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
              className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-danger text-danger font-label text-label-lg inline-flex items-center justify-center gap-sm hover:bg-danger/5 transition-colors cursor-pointer"
            >
              <Trash2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Hapus semua data</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
};

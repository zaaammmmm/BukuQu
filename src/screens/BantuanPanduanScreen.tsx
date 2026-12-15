import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Search,
  ShoppingBag,
  Smartphone,
} from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_LIST: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Apa bedanya Saldo kas dengan Omzet?',
    answer:
      'Omzet adalah total seluruh penjualan (termasuk QRIS, Transfer, dan Utang). Sedangkan Saldo kas hanya menghitung uang tunai fisik yang ada di laci warung setelah ditambah penjualan tunai dan dikurangi pengeluaran tunai.',
  },
  {
    id: 'faq-2',
    question: 'Kenapa Perkiraan laba bertuliskan "Belum bisa dihitung"?',
    answer:
      'Agar hitungan laba jujur dan akurat, BukuQu memerlukan perkiraan modal bahan per porsi menu. Ketuk "Isi modal bahan per menu" di Beranda atau menu Lainnya untuk mengisi modal tiap menu.',
  },
  {
    id: 'faq-3',
    question: 'Bagaimana cara mencatat pelanggan yang mengutang (kasbon)?',
    answer:
      'Saat mencatat penjualan di halaman Jual, tekan Bayar lalu pilih metode bayar Utang dan masukkan nama pelanggan. Utang tersebut otomatis muncul di halaman Utang pelanggan dan bisa dicicil atau dilunasi kapan saja.',
  },
  {
    id: 'faq-4',
    question: 'Apakah belanja bahan langsung mengurangi laba?',
    answer:
      'Saat Anda mencatat "Beli bahan (masuk stok)" atau Stok masuk, uang tunai di laci berkurang dan stok dapur bertambah, namun itu dihitung sebagai persediaan bahan—bukan langsung jadi biaya usaha habis pakai.',
  },
  {
    id: 'faq-5',
    question: 'Bagaimana cara memindahkan data ke HP baru?',
    answer:
      'Buka menu Cadangan dan pemulihan, lalu tekan "Buat cadangan sekarang" untuk menyimpan file cadangan (.json). Di HP baru, buka menu yang sama dan pilih "Pulihkan cadangan" untuk mengembalikan semua catatan.',
  },
  {
    id: 'faq-6',
    question: 'Apakah transaksi yang salah bisa dibatalkan?',
    answer:
      'Bisa. Buka Riwayat transaksi atau ketuk salah satu Transaksi terbaru di Beranda, lalu pilih "Batalkan transaksi ini". Transaksi yang dibatalkan otomatis dikeluarkan dari laporan dan saldo kas.',
  },
];

export const BantuanPanduanScreen: React.FC = () => {
  const { navigate } = useBukuQu();
  const [search, setSearch] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-1');

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return FAQ_LIST;
    return FAQ_LIST.filter(
      (f) => f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)
    );
  }, [search]);

  return (
    <div className="w-full max-w-[430px] lg:max-w-[1360px] mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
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
              <h1 className="font-headline text-headline-lg text-on-header">Bantuan &amp; panduan</h1>
            </div>
          </div>

          <label className="hidden lg:flex items-center gap-sm w-[320px] min-h-[44px] px-md rounded-control bg-surface border border-input-border focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 shrink-0">
            <Search className="w-4 h-4 text-on-surface-secondary shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pertanyaan atau panduan…"
              aria-label="Cari pertanyaan desktop"
              className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
            />
          </label>
        </div>

        <div className="px-lg -mt-[24px] lg:hidden">
          <label className="w-full flex items-center gap-sm min-h-[48px] px-lg rounded-surface bg-surface border border-input-border shadow-[0_4px_12px_rgba(32,43,36,0.08)] focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
            <Search className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pertanyaan atau panduan…"
              aria-label="Cari pertanyaan"
              className="w-full bg-transparent border-0 p-0 text-body-md font-body text-on-surface placeholder:text-on-surface-secondary focus:outline-none"
            />
          </label>
        </div>
      </header>

      <main className="px-lg lg:px-xl pt-lg flex flex-col gap-xl">
        {/* 3 Langkah Cepat Memulai */}
        <section aria-label="Cara cepat memakai BukuQu" className="flex flex-col gap-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            Mulai cepat dalam 3 langkah
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-md">
            <div className="bg-surface border border-divider rounded-surface p-lg flex items-start gap-md">
              <span className="w-10 h-10 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-xs">
                <p className="font-title text-title-md text-on-surface">1. Catat tiap penjualan</p>
                <p className="font-label text-label-sm text-on-surface-secondary">
                  Ketuk menu di tab Jual, lalu pilih Tunai, QRIS, Transfer, atau Utang.
                </p>
              </div>
            </div>

            <div className="bg-surface border border-divider rounded-surface p-lg flex items-start gap-md">
              <span className="w-10 h-10 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-xs">
                <p className="font-title text-title-md text-on-surface">2. Catat pengeluaran</p>
                <p className="font-label text-label-sm text-on-surface-secondary">
                  Pisahkan beli bahan masuk stok, biaya gas/listrik, dan uang pribadi.
                </p>
              </div>
            </div>

            <div className="bg-surface border border-divider rounded-surface p-lg flex items-start gap-md">
              <span className="w-10 h-10 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-xs">
                <p className="font-title text-title-md text-on-surface">3. Rutin buat cadangan</p>
                <p className="font-label text-label-sm text-on-surface-secondary">
                  Semua catatan disimpan di HP ini. Unduh cadangan berkala agar tetap aman.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pertanyaan yang sering diajukan */}
        <section aria-label="Pertanyaan umum" className="flex flex-col gap-md">
          <h2 className="font-headline text-headline-md text-on-surface">
            Pertanyaan yang sering ditanyakan
          </h2>

          <div className="bg-surface border border-divider rounded-surface overflow-hidden divide-y divide-divider">
            {filteredFaqs.length === 0 ? (
              <div className="p-xl text-center font-body text-body-md text-on-surface-secondary">
                Tidak ada topik yang cocok dengan pencarian Anda.
              </div>
            ) : (
              filteredFaqs.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      className="w-full text-left px-lg py-md min-h-[56px] flex items-center justify-between gap-md hover:bg-primary-soft cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-sm font-title text-title-md text-on-surface">
                        <HelpCircle className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
                        <span>{item.question}</span>
                      </span>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-on-surface-secondary shrink-0" aria-hidden="true" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-lg pb-md pl-[48px] font-body text-body-md text-on-surface-secondary">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Tentang BukuQu & Splash */}
        <section className="bg-primary-soft rounded-surface p-lg flex items-center justify-between gap-md flex-wrap">
          <div>
            <p className="font-title text-title-md text-on-primary-soft">BukuQu</p>
            <p className="font-label text-label-sm text-on-surface-secondary">
              Catatan kas, penjualan, dan stok untuk warung sehari-hari.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('splash')}
            className="min-h-[44px] px-md rounded-control bg-surface border border-primary text-primary font-label text-label-sm hover:bg-background cursor-pointer"
          >
            Lihat layar pembuka
          </button>
        </section>
      </main>
    </div>
  );
};

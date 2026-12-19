import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';

const APP_ICON_URL = '/icons/icon-192.png';

export const SplashScreen: React.FC = () => {
  const { state, navigate } = useBukuQu();
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="w-full max-w-[430px] lg:max-w-[480px] mx-auto min-h-dvh flex flex-col justify-between hero-card-emerald text-white px-xl py-2xl">
      <div />

      <div className="flex flex-col items-center text-center gap-lg">
        {!imgErr ? (
          <img
            src={APP_ICON_URL}
            alt="Ikon Aplikasi BukuQu"
            onError={() => setImgErr(true)}
            className="w-28 h-28 rounded-[28px] object-cover shadow-[0_12px_32px_rgba(0,0,0,0.28)] ring-2 ring-white/25"
          />
        ) : (
          <div className="w-28 h-28 rounded-[28px] bg-white text-primary flex items-center justify-center shadow-[0_12px_32px_rgba(0,0,0,0.28)]">
            <BookOpen className="w-14 h-14" />
          </div>
        )}

        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-brand-lg text-white tracking-tight">BukuQu</h1>
          <p className="font-body text-body-md text-white/80">
            Catatan kas dan penjualan harian
          </p>
        </div>

        <div className="mt-sm px-lg py-sm rounded-full bg-white/14 border border-white/20">
          <p className="font-label text-label-md text-white">{state.warungName}</p>
        </div>
      </div>

      <div className="flex flex-col gap-md items-center">
        <button
          type="button"
          onClick={() => navigate('beranda')}
          className="w-full h-[54px] px-xl rounded-full bg-white text-[#07442B] font-label text-label-lg inline-flex items-center justify-center shadow-md hover:bg-primary-soft cursor-pointer"
        >
          Masuk ke Beranda
        </button>
        <p className="font-label text-label-sm text-white/75 text-center">
          Data tersimpan aman di perangkat ini
        </p>
      </div>
    </div>
  );
};

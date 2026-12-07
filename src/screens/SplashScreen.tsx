import React, { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';

const APP_ICON_URL = '/src/assets/images/bukuqu_icon_512_1796629910188.jpg';

export const SplashScreen: React.FC = () => {
  const { state, navigate } = useBukuQu();
  const [imgErr, setImgErr] = useState(false);

  return (
    <div className="w-full max-w-[430px] lg:max-w-lg mx-auto min-h-screen flex flex-col justify-between bg-primary text-on-primary px-xl py-2xl">
      <div />

      <div className="flex flex-col items-center text-center gap-lg">
        {!imgErr ? (
          <img
            src={APP_ICON_URL}
            alt="Ikon Aplikasi BukuQu"
            onError={() => setImgErr(true)}
            className="w-28 h-28 rounded-[28px] object-cover shadow-[0_12px_32px_rgba(0,0,0,0.24)] border-2 border-primary-soft/30"
          />
        ) : (
          <div className="w-28 h-28 rounded-[28px] bg-surface text-primary flex items-center justify-center shadow-[0_12px_32px_rgba(0,0,0,0.24)]">
            <BookOpen className="w-14 h-14" />
          </div>
        )}

        <div className="flex flex-col gap-xs">
          <h1 className="font-headline text-[32px] leading-[40px] font-bold text-on-primary tracking-tight">
            BukuQu
          </h1>
          <p className="font-body text-body-md text-primary-soft">
            Catatan kas dan penjualan harian
          </p>
        </div>

        <div className="mt-sm px-lg py-sm rounded-surface bg-on-primary/10 border border-on-primary/15">
          <p className="font-label text-label-md text-on-primary">{state.warungName}</p>
        </div>
      </div>

      <div className="flex flex-col gap-md items-center">
        <button
          type="button"
          onClick={() => navigate('beranda')}
          className="w-full h-[56px] px-xl rounded-control bg-surface text-primary font-label text-label-lg inline-flex items-center justify-center shadow-md hover:bg-primary-soft transition-colors cursor-pointer"
        >
          Masuk ke Beranda
        </button>
        <p className="font-label text-label-sm text-primary-soft text-center">
          Data tersimpan aman di HP ini
        </p>
      </div>
    </div>
  );
};

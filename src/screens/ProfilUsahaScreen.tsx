import React, { useState } from 'react';
import { ArrowLeft, Store } from 'lucide-react';
import { useBukuQu } from '../context/BukuQuContext';
import { formatRupiah, parseRupiahInput } from '../utils/format';

const APP_ICON_URL = '/src/assets/images/bukuqu_icon_512_1796629910188.jpg';

export const ProfilUsahaScreen: React.FC = () => {
  const { state, navigate, updateBusinessProfile, showToast } = useBukuQu();

  const [warungName, setWarungName] = useState(state.profile.warungName);
  const [businessType, setBusinessType] = useState(state.profile.businessType);
  const [ownerName, setOwnerName] = useState(state.profile.ownerName);
  const [phone, setPhone] = useState(state.profile.phone);
  const [address, setAddress] = useState(state.profile.address);
  const [receiptFooter, setReceiptFooter] = useState(state.profile.receiptFooter);
  const [initialCash, setInitialCash] = useState<number>(state.initialCashBalance);
  const [iconErr, setIconErr] = useState(false);

  const businessTypes = [
    'Warung makan',
    'Kedai kopi',
    'Toko kelontong',
    'Katering',
    'Jajanan / Camilan',
  ];

  const handleSave = () => {
    if (!warungName.trim()) {
      showToast('Isi nama usaha terlebih dahulu', 'danger');
      return;
    }
    updateBusinessProfile(
      {
        warungName: warungName.trim(),
        businessType,
        ownerName: ownerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        receiptFooter: receiptFooter.trim(),
      },
      initialCash
    );
    navigate('lainnya');
  };

  return (
    <div className="w-full max-w-[430px] lg:max-w-4xl mx-auto min-h-dvh flex flex-col bg-background pb-[104px] lg:pb-2xl">
      {/* Header bertingkat */}
      <header className="flex flex-col lg:px-lg lg:pt-lg">
        <div className="bg-header text-on-header px-lg lg:px-xl pt-lg pb-md lg:py-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-sm lg:gap-lg">
          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={() => navigate('lainnya')}
              aria-label="Kembali ke Lainnya"
              className="w-[42px] h-[42px] inline-flex items-center justify-center rounded-full bg-surface border border-divider text-on-surface shadow-[var(--shadow-card)] hover:bg-primary-soft shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-6 h-6" aria-hidden="true" />
            </button>
            <div className="flex flex-col">
              <p className="font-label text-label-sm text-on-header-muted">Lainnya</p>
              <h1 className="font-headline text-headline-lg text-on-header">Profil usaha</h1>
            </div>
          </div>

          <div className="hidden lg:inline-flex items-center gap-sm px-md py-sm rounded-full bg-surface border border-divider text-on-surface shadow-[var(--shadow-card)] shrink-0">
            <Store className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-label text-label-sm">
              {businessType}, {ownerName || 'Pemilik usaha'}
            </span>
          </div>
        </div>

        {/* Floating business identity card (mobile) */}
        <div className="px-lg lg:hidden">
          <div className="w-full px-lg py-md rounded-surface bg-surface border border-divider shadow-[var(--shadow-card)] flex items-center gap-md">
            {!iconErr ? (
              <img
                src={APP_ICON_URL}
                alt="Ikon BukuQu"
                width={48}
                height={48}
                onError={() => setIconErr(true)}
                className="w-12 h-12 rounded-control object-cover shrink-0 border border-divider"
              />
            ) : (
              <span className="w-12 h-12 rounded-control bg-primary-soft text-primary flex items-center justify-center shrink-0">
                <Store className="w-6 h-6" aria-hidden="true" />
              </span>
            )}
            <div className="min-w-0">
              <p className="font-headline text-headline-md text-on-surface truncate">
                {warungName.trim() || 'Nama usaha'}
              </p>
              <p className="font-label text-label-sm text-on-surface-secondary">
                {businessType}, {ownerName || 'Pemilik usaha'}
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="px-lg pt-lg flex flex-col gap-lg">
        <div className="flex flex-col gap-xs">
          <label htmlFor="profil-nama" className="font-label text-label-md text-on-surface">
            Nama warung / usaha
          </label>
          <input
            id="profil-nama"
            type="text"
            value={warungName}
            onChange={(e) => setWarungName(e.target.value)}
            placeholder="Contoh: Warung Bu Tini"
            className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-col gap-sm">
          <span className="font-label text-label-md text-on-surface">Jenis usaha</span>
          <div className="flex flex-wrap gap-sm">
            {businessTypes.map((bt) => {
              const active = businessType === bt;
              return (
                <button
                  key={bt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setBusinessType(bt)}
                  className={`min-h-[44px] px-md rounded-control font-label text-label-md border cursor-pointer ${
                    active
                      ? 'bg-primary-soft border-primary text-primary'
                      : 'bg-surface border-divider text-on-surface hover:bg-primary-soft'
                  }`}
                >
                  {bt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
          <div className="flex flex-col gap-xs">
            <label htmlFor="profil-pemilik" className="font-label text-label-md text-on-surface">
              Nama pemilik
            </label>
            <input
              id="profil-pemilik"
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Contoh: Ibu Tini"
              className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>

          <div className="flex flex-col gap-xs">
            <label htmlFor="profil-hp" className="font-label text-label-md text-on-surface">
              Nomor HP / WhatsApp{' '}
              <span className="text-on-surface-secondary font-normal">(opsional)</span>
            </label>
            <input
              id="profil-hp"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0812-xxxx-xxxx"
              className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
            />
          </div>
        </div>

        <div className="flex flex-col gap-xs">
          <label htmlFor="profil-alamat" className="font-label text-label-md text-on-surface">
            Alamat usaha{' '}
            <span className="text-on-surface-secondary font-normal">(opsional)</span>
          </label>
          <input
            id="profil-alamat"
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Contoh: Jl. Melati No. 14"
            className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-col gap-xs">
          <label htmlFor="profil-nota" className="font-label text-label-md text-on-surface">
            Catatan di bagian bawah nota{' '}
            <span className="text-on-surface-secondary font-normal">(opsional)</span>
          </label>
          <input
            id="profil-nota"
            type="text"
            value={receiptFooter}
            onChange={(e) => setReceiptFooter(e.target.value)}
            placeholder="Contoh: Terima kasih sudah mampir!"
            className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-body text-body-md focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex flex-col gap-xs">
          <label htmlFor="profil-saldo-awal" className="font-label text-label-md text-on-surface">
            Saldo awal kas laci
          </label>
          <input
            id="profil-saldo-awal"
            type="text"
            inputMode="numeric"
            value={initialCash > 0 ? formatRupiah(initialCash) : ''}
            onChange={(e) => setInitialCash(parseRupiahInput(e.target.value))}
            placeholder="Rp0"
            className="w-full min-h-[48px] px-lg rounded-control bg-surface border border-input-border font-amount text-amount-md text-right tabular-nums focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="hidden lg:block pt-sm">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg cursor-pointer"
          >
            Simpan profil usaha
          </button>
        </div>
      </main>

      <footer className="lg:hidden fixed bottom-0 inset-x-0 z-30 flex justify-center pointer-events-none">
        <div className="w-full max-w-[430px] bg-surface border-t border-divider px-lg pt-md pb-[calc(16px+env(safe-area-inset-bottom))] pointer-events-auto">
          <button
            type="button"
            onClick={handleSave}
            className="w-full h-[56px] px-lg rounded-control bg-primary hover-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center cursor-pointer"
          >
            Simpan profil usaha
          </button>
        </div>
      </footer>
    </div>
  );
};

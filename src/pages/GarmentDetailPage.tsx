import React, { useState } from 'react';
import { BRAND_ASSETS } from '../data/mockData';
import { Garment, SizeKey } from '../types';
import { formatRupiah } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface GarmentDetailPageProps {
  garment: Garment;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onStartBooking: (size: SizeKey) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const GarmentDetailPage: React.FC<GarmentDetailPageProps> = ({
  garment,
  isFavorite,
  onToggleFavorite,
  onStartBooking,
  onShowToast,
}) => {
  const firstAvailable =
    garment.sizes.find((s) => s.stock > 0)?.size || garment.sizes[0]?.size || 'M';
  const [currentSlide, setCurrentSlide] = useState(0);
  const [selectedSize, setSelectedSize] = useState<SizeKey>(firstAvailable);
  const [sizeModalOpen, setSizeModalOpen] = useState(false);

  const selectedSizeObj = garment.sizes.find((s) => s.size === selectedSize);
  const totalStock = garment.sizes.reduce((sum, s) => sum + s.stock, 0);

  return (
    <div className="flex flex-col w-full pb-28">
      <div className="grid grid-cols-1 lg:grid-cols-12 lg:gap-8 lg:px-6 lg:pt-6">
        {/* Left Column: Carousel & Thumbnails */}
        <section className="lg:col-span-6 relative w-full overflow-hidden bg-surface-container-low lg:rounded-2xl lg:self-start">
          <div className="relative w-full aspect-[4/5] max-h-[480px] overflow-hidden">
            <div
              className="flex w-full h-full transition-transform duration-300 ease-out"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {garment.images.map((imgUrl, idx) => (
                <div key={idx} className="w-full h-full flex-shrink-0 relative">
                  <SafeImage
                    src={imgUrl}
                    alt={`${garment.title} foto ${idx + 1}`}
                    fallbackLabel={garment.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-dim/40 via-transparent to-transparent pointer-events-none" />
                </div>
              ))}
            </div>

            {/* Floating Badges Top */}
            <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-lowest/90 backdrop-blur-md shadow-sm text-[11px] text-primary font-semibold">
                <span className="material-symbols-outlined text-[14px]">local_florist</span>
                {garment.category}
              </span>
              <button
                type="button"
                aria-label="Simpan ke Favorit"
                onClick={onToggleFavorite}
                className="pointer-events-auto w-10 h-10 rounded-full bg-surface-container-lowest/90 backdrop-blur-md shadow-sm flex items-center justify-center text-primary active:scale-95 transition-transform"
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    isFavorite ? 'material-symbols-filled text-primary' : ''
                  }`}
                >
                  {isFavorite ? 'favorite' : 'favorite_border'}
                </span>
              </button>
            </div>

            {/* Carousel Pagination */}
            <div className="absolute bottom-4 right-4 px-2.5 py-1 rounded-full bg-inverse-surface/75 text-inverse-on-surface backdrop-blur-sm text-[11px] font-medium flex items-center gap-1 shadow-sm tabular-nums">
              <span className="material-symbols-outlined text-[13px]">photo_library</span>
              <span>
                {currentSlide + 1} / {garment.images.length}
              </span>
            </div>

            {/* Live Availability Tag */}
            <div
              className={`absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold shadow-sm ${
                totalStock > 0
                  ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                  : 'bg-error-container text-on-error-container'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">
                {totalStock > 0 ? 'check_circle' : 'cancel'}
              </span>
              <span>
                {totalStock > 0 ? 'Status: Tersedia (Ready)' : 'Status: Stok Habis'}
              </span>
            </div>
          </div>

          {/* Thumbnail Selector Carousel */}
          <div className="px-4 py-3 flex gap-2.5 overflow-x-auto no-scrollbar">
            {garment.images.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                className={`flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden transition-all ${
                  currentSlide === idx
                    ? 'ring-2 ring-primary opacity-100'
                    : 'ring-1 ring-surface-variant opacity-60 hover:opacity-90'
                }`}
              >
                <SafeImage
                  src={imgUrl}
                  alt={`Thumbnail ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </section>

        {/* Right Column: Product Info, Size, Description, Checklist, Terms */}
        <div className="lg:col-span-6 flex flex-col">
          {/* Title & Rating & Price */}
          <section className="px-4 lg:px-0 pt-3 pb-4 flex flex-col gap-2">
            <div className="flex items-center justify-between text-[12px]">
              <div className="flex items-center gap-1.5 text-on-surface-variant">
                <span>Busana Wisuda &amp; Budaya</span>
                <span className="text-outline-variant">•</span>
                <span className="text-primary font-medium">{garment.vendorDistrict}</span>
              </div>
              <div className="flex items-center gap-1 bg-secondary-fixed/50 px-2 py-0.5 rounded-full text-on-secondary-container text-[12px]">
                <span className="material-symbols-outlined material-symbols-filled text-[15px] text-secondary">
                  star
                </span>
                <span className="font-bold tabular-nums">{garment.rating.toFixed(1)}</span>
                <span className="text-on-surface-variant font-normal tabular-nums">
                  ({garment.reviewCount} ulasan)
                </span>
              </div>
            </div>

            <h2 className="text-[24px] leading-tight text-on-surface font-extrabold tracking-tight">
              {garment.title}
            </h2>

            <div className="flex items-baseline gap-2 pt-1">
              <span className="text-[28px] text-primary font-extrabold tabular-nums">
                {formatRupiah(garment.pricePerDay)}
              </span>
              <span className="text-[14px] text-on-surface-variant">/ hari</span>
              <span className="ml-auto inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-fixed/30 text-secondary text-[11px] font-bold">
                <span className="material-symbols-outlined text-[13px]">verified</span>
                Bebas Cuci
              </span>
            </div>
          </section>

          {/* Dashed Batik Divider */}
          <div className="px-4 lg:px-0 py-1">
            <div className="w-full h-2 flex items-center justify-center opacity-30 text-outline">
              <svg className="w-full h-2" fill="none" xmlns="http://www.w3.org/2000/svg">
                <line
                  stroke="currentColor"
                  strokeDasharray="6 8"
                  strokeWidth="1.5"
                  x1="0"
                  x2="100%"
                  y1="1"
                  y2="1"
                />
              </svg>
            </div>
          </div>

          {/* Vendor Verified Card Banner */}
          <section className="px-4 lg:px-0 py-2">
            <div className="p-3.5 rounded-xl bg-surface-container-low shadow-sm flex items-start gap-3">
              <div className="relative shrink-0">
                <div className="w-12 h-12 rounded-full bg-surface-container-highest overflow-hidden flex items-center justify-center shadow-inner">
                  <SafeImage
                    src={BRAND_ASSETS.vendorAvatar}
                    alt={garment.vendorName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-primary flex items-center justify-center text-on-primary">
                  <span className="material-symbols-outlined text-[12px]">verified</span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <h3 className="text-[16px] text-on-surface font-bold truncate">
                    {garment.vendorName} Malang
                  </h3>
                  <span className="material-symbols-outlined text-outline text-[18px]">
                    chevron_right
                  </span>
                </div>
                <div className="inline-flex items-center gap-1 px-1.5 py-0.5 mt-0.5 rounded bg-surface-container-highest text-primary text-[10px] font-bold">
                  <span className="material-symbols-outlined text-[11px]">workspace_premium</span>
                  Verified Vendor Malang Raya
                </div>
                <p className="text-[12px] text-on-surface-variant flex items-center gap-1 mt-1 truncate">
                  <span className="material-symbols-outlined text-[14px] text-primary shrink-0">
                    near_me
                  </span>
                  {garment.vendorDistrict}{' '}
                  <span className="font-medium text-on-surface">({garment.distanceKm})</span>
                </p>
                <div className="flex items-center gap-2 mt-1.5 pt-1 text-[12px] text-on-surface-variant">
                  <span className="inline-flex items-center gap-1 text-tertiary-container font-medium">
                    Balas cepat (~15 menit)
                  </span>
                  <span>•</span>
                  <span>99% pesanan terlayani</span>
                </div>
              </div>
            </div>
          </section>

          {/* Pilihan Ukuran & Info Stok Live */}
          <section className="px-4 lg:px-0 pt-4 pb-2">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <h3 className="text-[18px] text-on-surface font-bold">Pilih Ukuran</h3>
                <span className="text-[12px] text-on-surface-variant">(Stok Live)</span>
              </div>
              <button
                type="button"
                onClick={() => setSizeModalOpen(true)}
                className="text-[12px] text-primary font-semibold flex items-center gap-1 hover:underline"
              >
                <span className="material-symbols-outlined text-[16px]">straighten</span>
                Panduan Ukuran
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {garment.sizes.map((s) => {
                const isSelected = selectedSize === s.size;
                const isOut = s.stock === 0;
                return (
                  <button
                    key={s.size}
                    type="button"
                    disabled={isOut}
                    onClick={() => setSelectedSize(s.size)}
                    className={`p-2.5 rounded-xl text-center flex flex-col items-center justify-center transition-all ${
                      isOut
                        ? 'bg-surface-variant opacity-60 cursor-not-allowed'
                        : isSelected
                        ? 'bg-primary text-on-primary shadow-md active:scale-95'
                        : 'bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container active:scale-95'
                    }`}
                  >
                    <span
                      className={`text-[16px] font-bold ${
                        isOut ? 'line-through text-on-surface' : ''
                      }`}
                    >
                      {s.size}
                    </span>
                    <span
                      className={`text-[10px] font-bold mt-0.5 ${
                        isOut
                          ? 'text-error'
                          : isSelected
                          ? 'text-on-primary-container'
                          : 'text-on-surface-variant'
                      }`}
                    >
                      {isOut ? 'Stok habis' : `${s.stock} tersisa`}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-2.5 px-3 py-2 rounded-lg bg-surface-container flex items-center justify-between text-[12px]">
              <span className="text-on-surface-variant">
                Ukuran terpilih:{' '}
                <strong className="text-on-surface font-bold">
                  {selectedSize} ({selectedSizeObj?.stock ?? 0} unit siap sewa)
                </strong>
              </span>
              <span className="text-[10px] text-tertiary-container font-bold">
                Siap Di-Fitting
              </span>
            </div>
          </section>

          {/* Deskripsi Produk */}
          <section className="px-4 lg:px-0 py-3">
            <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-2.5">
              <h3 className="text-[18px] text-on-surface font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  description
                </span>
                Deskripsi Pakaian
              </h3>
              <p className="text-[14px] text-on-surface-variant leading-relaxed">
                {garment.description}
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {garment.occasions.map((occ) => (
                  <span
                    key={occ}
                    className="px-2.5 py-1 rounded-full bg-surface-container text-[11px] font-semibold text-on-surface"
                  >
                    {occ}
                  </span>
                ))}
              </div>
            </div>
          </section>

          {/* Kelengkapan Aksesori */}
          <section className="px-4 lg:px-0 py-2">
            <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] text-on-surface font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-tertiary text-[20px]">
                    inventory_2
                  </span>
                  Kelengkapan Paket Sewa
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-bold">
                  {garment.checklist.length} Item Lengkap
                </span>
              </div>
              <p className="text-[12px] text-on-surface-variant -mt-1">
                Seluruh kelengkapan telah disterilisasi &amp; siap pakai tanpa biaya laundry
                tambahan.
              </p>
              <ul className="flex flex-col gap-2.5 pt-1">
                {garment.checklist.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 p-2.5 rounded-lg bg-surface-container-low"
                  >
                    <div className="w-6 h-6 rounded-full bg-tertiary-fixed flex items-center justify-center shrink-0 mt-0.5">
                      <span className="material-symbols-outlined text-[16px] text-tertiary">
                        check
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-on-surface">{item.title}</p>
                      <p className="text-[12px] text-on-surface-variant">{item.subtitle}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Ketentuan & Syarat Sewa */}
          <section className="px-4 lg:px-0 py-3">
            <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">policy</span>
                <h3 className="text-[18px] text-on-surface font-bold">
                  Ketentuan &amp; Syarat Sewa
                </h3>
              </div>
              <p className="text-[12px] text-on-surface-variant -mt-1">
                Komitmen saling menjaga busana warisan leluhur dengan rasa aman dan keterbukaan.
              </p>

              <div className="grid grid-cols-1 gap-2.5 pt-1">
                <div className="p-3 rounded-lg bg-surface-container flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">
                    badge
                  </span>
                  <div>
                    <h4 className="text-[14px] font-bold text-on-surface">
                      Jaminan Identitas Resmi
                    </h4>
                    <p className="text-[12px] text-on-surface-variant mt-0.5">
                      Wajib menunjukkan dan menitipkan <strong>1 lembar KTP asli</strong> atau{' '}
                      <strong>KTM aktif mahasiswa</strong> (khusus Malang Raya) saat serah terima
                      pakaian di sanggar.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-surface-container flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">
                    account_balance_wallet
                  </span>
                  <div>
                    <h4 className="text-[14px] font-bold text-on-surface">
                      Deposit Keamanan Sewa
                    </h4>
                    <p className="text-[12px] text-on-surface-variant mt-0.5">
                      Uang jaminan sewa (deposit){' '}
                      <strong>{formatRupiah(garment.depositAmount)}</strong> diserahkan saat
                      pengambilan busana dan dikembalikan utuh setelah kostum diperiksa lengkap.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-surface-container flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">
                    event_busy
                  </span>
                  <div>
                    <h4 className="text-[14px] font-bold text-on-surface">
                      Kebijakan Pembatalan Fleksibel
                    </h4>
                    <p className="text-[12px] text-on-surface-variant mt-0.5">
                      Pembatalan hingga <strong>H-3</strong> dari tanggal sewa: pengembalian dana
                      100%. Pembatalan pada <strong>H-1</strong> dikenakan kompensasi 50%.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-secondary-fixed/30 text-on-secondary-container flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">
                  verified_user
                </span>
                <p className="text-[12px] font-medium leading-tight">
                  <strong>Perlindungan Pemakai:</strong> Keausan wajar karena pemakaian normal
                  (kerutan kain atau lipatan wiron) tidak otomatis memotong deposit sewa.
                </p>
              </div>
            </div>
          </section>

          {/* Location & Pick-up Preview */}
          <section className="px-4 lg:px-0 pt-2 pb-4">
            <div className="p-4 rounded-xl bg-surface-container-lowest shadow-sm flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[18px] text-on-surface font-bold flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[20px]">store</span>
                  Lokasi Pengambilan &amp; Fitting
                </h3>
                <span className="text-[11px] text-on-surface-variant">
                  {garment.vendorDistrict}
                </span>
              </div>
              <div className="w-full h-36 rounded-lg relative overflow-hidden flex items-end p-2.5 shadow-inner bg-surface-container">
                <SafeImage
                  src={BRAND_ASSETS.mapTile}
                  alt="Peta Lokasi Sanggar"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-inverse-surface/80 via-transparent to-transparent" />
                <div className="relative flex items-center gap-2 text-inverse-on-surface">
                  <span className="material-symbols-outlined text-secondary-fixed text-[18px]">
                    location_on
                  </span>
                  <span className="text-[12px] font-semibold drop-shadow">
                    {garment.vendorName} • Buka 08.00 - 20.00
                  </span>
                </div>
              </div>
              <p className="text-[12px] text-on-surface-variant">
                Penyedia menyediakan layanan fitting langsung di sanggar sebelum hari H.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* Sticky Bottom Bar Action */}
      <aside className="fixed bottom-0 inset-x-0 z-40 bg-surface-container-lowest/95 backdrop-blur-xl shadow-[0_-4px_20px_rgba(107,1,25,0.08)] pb-safe">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] text-on-surface-variant font-medium">
              Total Estimasi Sewa
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-[18px] text-primary font-extrabold tracking-tight tabular-nums">
                {formatRupiah(garment.pricePerDay)}
              </span>
              <span className="text-[12px] text-on-surface-variant">/ hari</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Tanya Sanggar via Chat"
              onClick={() =>
                onShowToast(
                  `Membuka percakapan dengan ${garment.vendorName} (balas rata-rata 15 menit)...`,
                  'chat'
                )
              }
              className="w-12 h-12 rounded-xl bg-surface-container text-primary flex items-center justify-center hover:bg-surface-variant transition-colors"
            >
              <span className="material-symbols-outlined text-[22px]">chat_bubble</span>
            </button>
            <button
              type="button"
              disabled={totalStock === 0}
              onClick={() => onStartBooking(selectedSize)}
              className="h-12 px-6 rounded-xl bg-primary hover:bg-primary-container disabled:bg-surface-container-highest disabled:text-on-surface-variant text-on-primary text-[14px] font-bold flex items-center justify-center gap-2 shadow-md hover:shadow-lg active:scale-95 transition-all"
            >
              <span>{totalStock === 0 ? 'Stok Habis' : 'Sewa Sekarang'}</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Size Guide Modal */}
      {sizeModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSizeModalOpen(false)}
        >
          <div
            className="w-full max-w-[460px] bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl p-5 shadow-2xl flex flex-col gap-4 max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  square_foot
                </span>
                <h3 className="text-[18px] text-on-surface font-bold">
                  Panduan Ukuran Busana
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setSizeModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="text-[12px] text-on-surface-variant">
              Ukuran kebaya menggunakan standar busana adat Indonesia. Bahan bersifat sedikit
              stretch (~2-3 cm).
            </p>
            <div className="overflow-x-auto rounded-xl bg-surface-container-low p-2">
              <table className="w-full text-left text-[12px] tabular-nums">
                <thead>
                  <tr className="text-on-surface-variant">
                    <th className="p-2 font-bold">Size</th>
                    <th className="p-2 font-bold">Lingkar Dada</th>
                    <th className="p-2 font-bold">Lingkar Pinggang</th>
                    <th className="p-2 font-bold">Panjang Jarik</th>
                  </tr>
                </thead>
                <tbody className="text-on-surface">
                  <tr className="bg-surface-container-lowest">
                    <td className="p-2 font-bold text-primary">S</td>
                    <td className="p-2">84 - 88 cm</td>
                    <td className="p-2">68 - 72 cm</td>
                    <td className="p-2">95 cm</td>
                  </tr>
                  <tr className="bg-primary/10">
                    <td className="p-2 font-bold text-primary">M</td>
                    <td className="p-2 font-semibold">89 - 94 cm</td>
                    <td className="p-2 font-semibold">73 - 78 cm</td>
                    <td className="p-2 font-semibold">98 cm</td>
                  </tr>
                  <tr className="bg-surface-container-lowest">
                    <td className="p-2 font-bold text-primary">L</td>
                    <td className="p-2">95 - 102 cm</td>
                    <td className="p-2">79 - 85 cm</td>
                    <td className="p-2">100 cm</td>
                  </tr>
                  <tr className="bg-surface-container-lowest opacity-70">
                    <td className="p-2 font-bold text-outline">XL</td>
                    <td className="p-2">103 - 110 cm</td>
                    <td className="p-2">86 - 92 cm</td>
                    <td className="p-2">102 cm</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="p-3 rounded-lg bg-surface-container text-[12px] text-on-surface-variant flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">
                info
              </span>
              <span>
                Ragu dengan ukuranmu? Kamu dapat meminta <strong>fitting gratis</strong> di{' '}
                {garment.vendorName} maksimal H-1 sebelum acara.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSizeModalOpen(false)}
              className="w-full py-3 rounded-xl bg-primary text-on-primary text-[14px] font-bold"
            >
              Mengerti, Pilih Ukuran
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

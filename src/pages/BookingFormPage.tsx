import React, { useState } from 'react';
import { BookingDraft, Garment, ReceiveMethod, ReturnMethod, SizeKey } from '../types';
import {
  calculateDaysBetween,
  formatDateShort,
  formatRupiah,
} from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface BookingFormPageProps {
  garment: Garment;
  initialSize?: SizeKey;
  onProceedToPayment: (draft: BookingDraft) => void;
}

export const BookingFormPage: React.FC<BookingFormPageProps> = ({
  garment,
  initialSize,
  onProceedToPayment,
}) => {
  const defaultSize =
    initialSize && garment.sizes.some((s) => s.size === initialSize && s.stock > 0)
      ? initialSize
      : garment.sizes.find((s) => s.stock > 0)?.size || garment.sizes[0]?.size || 'M';

  const [selectedSize, setSelectedSize] = useState<SizeKey>(defaultSize);
  const [quantity, setQuantity] = useState(1);
  const [startDate, setStartDate] = useState('2025-05-18');
  const [endDate, setEndDate] = useState('2025-05-20');
  const [receiveMethod, setReceiveMethod] = useState<ReceiveMethod>('pickup');
  const [returnMethod, setReturnMethod] = useState<ReturnMethod>('pickup');
  const [simUnavailable, setSimUnavailable] = useState(false);

  const selectedSizeStock =
    garment.sizes.find((s) => s.size === selectedSize)?.stock ?? 1;
  const maxQty = Math.max(1, selectedSizeStock);
  const durationDays = calculateDaysBetween(startDate, endDate);
  const isAvailable = !simUnavailable && selectedSizeStock > 0;
  const estimatedRentalTotal = garment.pricePerDay * durationDays * quantity;

  const handleSizeSelect = (size: SizeKey, stock: number) => {
    setSelectedSize(size);
    if (quantity > stock && stock > 0) {
      setQuantity(stock);
    } else if (stock === 0) {
      setQuantity(1);
    }
  };

  return (
    <div className="flex flex-col w-full pb-36">
      {/* Top Progress & Context Bar */}
      <div className="px-4 md:px-6 pt-4 pb-1 flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-primary text-[12px] font-semibold">
          <span className="material-symbols-outlined text-[18px]">verified</span>
          <span>Langkah 1 dari 2: Data Sewa</span>
        </div>
        <span className="bg-secondary-fixed/50 text-on-secondary-fixed-variant px-2.5 py-0.5 rounded-full text-[10px] font-bold">
          Malang Raya Ready
        </span>
      </div>

      {/* Subtle Dotted Divider */}
      <div
        className="w-full h-1.5 opacity-20 my-1.5"
        style={{
          backgroundImage: 'radial-gradient(circle, #6b0119 1px, transparent 1px)',
          backgroundSize: '8px 8px',
        }}
      />

      <div className="px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Product Summary Mini Card */}
          <div className="bg-surface-container-lowest rounded-xl p-3 shadow-sm flex items-center gap-3.5">
            <div className="relative w-20 h-24 rounded-lg overflow-hidden shrink-0 bg-surface-container">
              <SafeImage
                src={garment.images[0]}
                alt={garment.title}
                className="w-full h-full object-cover"
              />
              <span className="absolute bottom-1 right-1 bg-primary text-on-primary text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                {garment.category.split(' ')[0]}
              </span>
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-secondary">
                <span className="material-symbols-outlined material-symbols-filled text-[13px]">
                  storefront
                </span>
                <span className="truncate">
                  {garment.vendorName} • {garment.vendorDistrict.split(',')[0]}
                </span>
              </span>
              <h2 className="text-[15px] font-semibold text-on-surface line-clamp-2 mt-0.5 leading-snug">
                {garment.title}
              </h2>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-[17px] font-bold text-primary tabular-nums">
                  {formatRupiah(garment.pricePerDay)}
                </span>
                <span className="text-[12px] text-on-surface-variant">/ hari</span>
              </div>
            </div>
          </div>

          {/* Rental Dates & Live Availability */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  calendar_month
                </span>
                <h3 className="text-[16px] font-semibold text-on-surface">Jadwal Sewa</h3>
              </div>
              <button
                type="button"
                onClick={() => setSimUnavailable((prev) => !prev)}
                className="flex items-center gap-1 bg-surface-container-high hover:bg-surface-variant text-on-surface-variant px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors"
              >
                <span className="material-symbols-outlined text-[14px]">tune</span>
                <span>{simUnavailable ? 'Simulasi: Stok Ada' : 'Simulasi: Stok Habis'}</span>
              </button>
            </div>

            {/* Date Inputs */}
            <div className="grid grid-cols-2 gap-2.5">
              <label className="bg-surface-container-low rounded-lg p-2.5 flex flex-col gap-1 cursor-pointer">
                <span className="text-[10px] font-bold text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px] text-primary">
                    event_upcoming
                  </span>
                  Mulai Sewa
                </span>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => {
                    const val = e.target.value;
                    setStartDate(val);
                    if (val >= endDate) {
                      const next = new Date(val + 'T00:00:00');
                      next.setDate(next.getDate() + 2);
                      setEndDate(next.toISOString().slice(0, 10));
                    }
                  }}
                  className="bg-transparent text-[14px] font-bold text-on-surface focus:outline-none tabular-nums"
                />
              </label>
              <label className="bg-surface-container-low rounded-lg p-2.5 flex flex-col gap-1 cursor-pointer">
                <span className="text-[10px] font-bold text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[13px] text-secondary">
                    assignment_return
                  </span>
                  Pengembalian
                </span>
                <input
                  type="date"
                  min={startDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="bg-transparent text-[14px] font-bold text-on-surface focus:outline-none tabular-nums"
                />
              </label>
            </div>

            <div className="flex items-center justify-between px-1 text-on-surface-variant text-[12px]">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-outline">
                  timelapse
                </span>
                Masa pinjam aktual
              </span>
              <span className="text-primary font-bold tabular-nums">
                {durationDays} Hari Sewa
              </span>
            </div>

            {isAvailable ? (
              <div className="bg-tertiary-fixed/30 rounded-lg p-3 flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-tertiary text-on-tertiary flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[15px]">check</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[12px] text-tertiary font-bold">
                    Tersedia! Busana Ready
                  </span>
                  <p className="text-[12px] text-on-surface mt-0.5 leading-snug">
                    Stok busana siap untuk tanggal{' '}
                    <strong>
                      {formatDateShort(startDate)} – {formatDateShort(endDate)}
                    </strong>{' '}
                    di {garment.vendorName}.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-error-container/40 rounded-lg p-3 flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-error text-on-error flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined text-[15px]">close</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[12px] text-error font-bold">Maaf, Stok Habis</span>
                  <p className="text-[12px] text-on-surface mt-0.5 leading-snug">
                    Semua ukuran disewa untuk wisuda pada tanggal tersebut. Silakan geser tanggal
                    sewa atau pilih ukuran lain.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Size Selection & Quantity Stepper */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3">
            <h3 className="text-[16px] font-semibold text-on-surface">
              Pilihan Ukuran &amp; Jumlah
            </h3>

            <div className="grid grid-cols-4 gap-2">
              {garment.sizes.map((s) => {
                const isSelected = selectedSize === s.size;
                return (
                  <button
                    key={s.size}
                    type="button"
                    onClick={() => handleSizeSelect(s.size, s.stock)}
                    className={`py-2.5 rounded-lg text-[12px] font-semibold transition-all flex flex-col items-center justify-center ${
                      isSelected
                        ? 'bg-primary text-on-primary shadow-sm ring-2 ring-primary'
                        : 'bg-surface-container-low text-on-surface opacity-80 hover:opacity-100'
                    }`}
                  >
                    <span>{s.size}</span>
                    <span
                      className={`text-[10px] mt-0.5 ${
                        isSelected ? 'text-on-primary-container' : 'text-outline'
                      }`}
                    >
                      Stok {s.stock}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between bg-surface-container-low/70 rounded-lg p-3 mt-1">
              <div className="flex flex-col">
                <span className="text-[13px] font-semibold text-on-surface">Jumlah Busana</span>
                <span className="text-[11px] text-outline">
                  Maks. {maxQty} pasang (Ukuran {selectedSize})
                </span>
              </div>
              <div className="flex items-center gap-2 bg-surface-container-lowest rounded-full px-2 py-1 shadow-sm">
                <button
                  type="button"
                  aria-label="Kurangi jumlah"
                  disabled={!isAvailable || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-on-surface hover:bg-surface-variant disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[18px]">remove</span>
                </button>
                <span className="text-[16px] font-bold text-on-surface w-6 text-center tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Tambah jumlah"
                  disabled={!isAvailable || quantity >= maxQty}
                  onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-primary hover:bg-primary-fixed disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[18px]">add</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column on Desktop: Pickup, Return, Assurance */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Metode Penerimaan Busana */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-semibold text-on-surface">
                Metode Penerimaan Busana
              </h3>
              <span className="material-symbols-outlined text-outline text-[20px]">
                local_shipping
              </span>
            </div>

            <button
              type="button"
              onClick={() => setReceiveMethod('pickup')}
              className={`text-left rounded-xl p-3 transition-all ${
                receiveMethod === 'pickup'
                  ? 'bg-primary/5 ring-2 ring-primary shadow-sm'
                  : 'bg-surface-container-low ring-1 ring-surface-variant'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`material-symbols-outlined text-[20px] mt-0.5 ${
                    receiveMethod === 'pickup'
                      ? 'material-symbols-filled text-primary'
                      : 'text-outline'
                  }`}
                >
                  {receiveMethod === 'pickup'
                    ? 'radio_button_checked'
                    : 'radio_button_unchecked'}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-on-surface">
                      Ambil Langsung di Sanggar
                    </span>
                    <span className="bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Gratis Ongkir
                    </span>
                  </div>
                  <p className="text-[12px] text-on-surface-variant mt-1 leading-snug">
                    Fitting langsung &amp; ambil di {garment.vendorDistrict}. Tim sanggar siap
                    bantu pasang stagen &amp; jarik.
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setReceiveMethod('ojol')}
              className={`text-left rounded-xl p-3 transition-all ${
                receiveMethod === 'ojol'
                  ? 'bg-primary/5 ring-2 ring-primary shadow-sm'
                  : 'bg-surface-container-low ring-1 ring-surface-variant'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`material-symbols-outlined text-[20px] mt-0.5 ${
                    receiveMethod === 'ojol'
                      ? 'material-symbols-filled text-primary'
                      : 'text-outline'
                  }`}
                >
                  {receiveMethod === 'ojol'
                    ? 'radio_button_checked'
                    : 'radio_button_unchecked'}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-semibold text-on-surface">
                      Pengiriman via Ojol
                    </span>
                    <span className="text-[10px] font-bold text-outline">
                      Gojek / Grab / Maxim
                    </span>
                  </div>
                  <p className="text-[12px] text-on-surface-variant mt-1 leading-snug">
                    Busana di-packing tas gantungan anti-kusut &amp; dikirim langsung ke rumah atau
                    venue wisuda Anda.
                  </p>
                </div>
              </div>
            </button>

            <div className="bg-secondary-fixed/30 rounded-lg p-2.5 flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary shrink-0 mt-0.5">
                info
              </span>
              <p className="text-[12px] leading-snug text-on-surface">
                <strong>Catatan Fleksibel:</strong> Konsumen dapat memesan kurir ojol secara mandiri
                saat vendor mengabarkan busana siap diambil.
              </p>
            </div>
          </div>

          {/* Metode Pengembalian */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-semibold text-on-surface">
                Metode Pengembalian Busana
              </h3>
              <span className="material-symbols-outlined text-outline text-[20px]">
                assignment_returned
              </span>
            </div>

            <button
              type="button"
              onClick={() => setReturnMethod('pickup')}
              className={`text-left rounded-xl p-3 transition-all ${
                returnMethod === 'pickup'
                  ? 'bg-primary/5 ring-2 ring-primary shadow-sm'
                  : 'bg-surface-container-low ring-1 ring-surface-variant'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`material-symbols-outlined text-[20px] mt-0.5 ${
                    returnMethod === 'pickup'
                      ? 'material-symbols-filled text-primary'
                      : 'text-outline'
                  }`}
                >
                  {returnMethod === 'pickup'
                    ? 'radio_button_checked'
                    : 'radio_button_unchecked'}
                </span>
                <div className="flex-1">
                  <span className="text-[14px] font-semibold text-on-surface">
                    Kembalikan Langsung ke Sanggar
                  </span>
                  <p className="text-[12px] text-on-surface-variant mt-0.5 leading-snug">
                    Bawa kembali ke {garment.vendorName} sebelum {formatDateShort(endDate)}, pukul
                    20:00 WIB. Pengecekan deposit kilat di tempat.
                  </p>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setReturnMethod('ojol')}
              className={`text-left rounded-xl p-3 transition-all ${
                returnMethod === 'ojol'
                  ? 'bg-primary/5 ring-2 ring-primary shadow-sm'
                  : 'bg-surface-container-low ring-1 ring-surface-variant'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  className={`material-symbols-outlined text-[20px] mt-0.5 ${
                    returnMethod === 'ojol'
                      ? 'material-symbols-filled text-primary'
                      : 'text-outline'
                  }`}
                >
                  {returnMethod === 'ojol'
                    ? 'radio_button_checked'
                    : 'radio_button_unchecked'}
                </span>
                <div className="flex-1">
                  <span className="text-[14px] font-semibold text-on-surface">
                    Kirim Pengembalian Lewat Ojol
                  </span>
                  <p className="text-[12px] text-on-surface-variant mt-0.5 leading-snug">
                    Kirim paket aman via ojol instant. Deposit garansi dikembalikan setelah staf
                    memverifikasi kelengkapan.
                  </p>
                </div>
              </div>
            </button>
          </div>

          {/* Assurance Trust Card */}
          <div className="bg-surface-container-low rounded-xl p-3 flex items-center justify-around text-center text-on-surface-variant">
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-[22px] text-tertiary">
                dry_cleaning
              </span>
              <span className="text-[10px] font-bold mt-1">Laundry Higienis</span>
            </div>
            <div className="w-px h-8 bg-surface-container-highest" />
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-[22px] text-secondary">
                verified_user
              </span>
              <span className="text-[10px] font-bold mt-1">Jaminan Pas Pasang</span>
            </div>
            <div className="w-px h-8 bg-surface-container-highest" />
            <div className="flex flex-col items-center">
              <span className="material-symbols-outlined text-[22px] text-primary">security</span>
              <span className="text-[10px] font-bold mt-1">Deposit Amanah</span>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom CTA Section */}
      <div className="fixed bottom-0 inset-x-0 bg-surface-container-lowest/95 backdrop-blur-md shadow-[0_-4px_16px_rgba(0,0,0,0.06)] px-4 pt-2.5 pb-4 z-40 pb-safe">
        <div className="max-w-3xl mx-auto flex flex-col gap-2">
          <div className="flex items-center justify-between text-on-surface">
            <div className="flex flex-col">
              <span className="text-[10px] text-on-surface-variant">Durasi Pemesanan:</span>
              <span className="text-[12px] text-primary font-bold tabular-nums">
                {durationDays} Hari Sewa ({formatDateShort(startDate)} - {formatDateShort(endDate)})
              </span>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-on-surface-variant">Estimasi Sewa:</span>
              <span className="text-[18px] font-bold text-on-surface tabular-nums">
                {formatRupiah(estimatedRentalTotal)}
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={!isAvailable}
            onClick={() =>
              onProceedToPayment({
                garmentId: garment.id,
                selectedSize,
                quantity,
                startDate,
                endDate,
                receiveMethod,
                returnMethod,
              })
            }
            className={`w-full py-3.5 px-4 rounded-xl flex items-center justify-center gap-1.5 text-[14px] font-bold transition-all min-h-[48px] ${
              isAvailable
                ? 'bg-primary hover:bg-primary-container active:scale-[0.99] text-on-primary shadow-md'
                : 'bg-surface-container-highest text-on-surface-variant cursor-not-allowed opacity-70'
            }`}
          >
            <span>{isAvailable ? 'Lanjut ke Rincian Pembayaran' : 'Stok Tidak Tersedia'}</span>
            {isAvailable && (
              <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

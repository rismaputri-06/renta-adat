import React, { useState } from 'react';
import { BookingDraft, Garment } from '../types';
import {
  calculateDaysBetween,
  formatDateShort,
  formatRupiah,
} from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface PaymentBreakdownPageProps {
  garment: Garment;
  draft: BookingDraft;
  onSubmitOrder: (draft: BookingDraft) => void;
}

export const PaymentBreakdownPage: React.FC<PaymentBreakdownPageProps> = ({
  garment,
  draft,
  onSubmitOrder,
}) => {
  const [showDepositTip, setShowDepositTip] = useState(false);
  const [openPolicy, setOpenPolicy] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const durationDays = calculateDaysBetween(draft.startDate, draft.endDate);
  const rentalSubtotal = garment.pricePerDay * durationDays * draft.quantity;
  const depositTotal = garment.depositAmount * draft.quantity;
  const totalCommitment = rentalSubtotal + depositTotal;
  const dpAmount = Math.round(rentalSubtotal * 0.5);
  const remainingAtPickup = rentalSubtotal - dpAmount + depositTotal;

  const isPickup = draft.receiveMethod === 'pickup';

  const handleSubmit = () => {
    if (!agreed || submitting) return;
    setSubmitting(true);
    setTimeout(() => {
      onSubmitOrder(draft);
    }, 650);
  };

  return (
    <div className="flex flex-col w-full pb-12">
      {/* Top Progress Stepper */}
      <div className="px-4 md:px-6 pt-4 pb-2 bg-surface">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] uppercase tracking-wider text-primary font-bold">
            Langkah 4 dari 5
          </span>
          <span className="text-[11px] text-on-surface-variant font-medium">
            Pengajuan Sewa
          </span>
        </div>
        <div className="w-full bg-surface-container-high h-1.5 rounded-full overflow-hidden flex">
          <div className="bg-primary h-full w-4/5 rounded-full transition-all duration-500 ease-out" />
        </div>
        <div className="flex items-center justify-between mt-2.5 text-center">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-primary text-[16px]">
              check_circle
            </span>
            <span className="text-[11px] text-primary font-bold">Pilih Jadwal</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined text-primary text-[16px]">
              check_circle
            </span>
            <span className="text-[11px] text-primary font-bold">Fitting</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-4 h-4 rounded-full bg-secondary-container text-on-secondary-container text-[10px] flex items-center justify-center font-bold shadow-sm">
              4
            </span>
            <span className="text-[11px] text-on-surface font-bold">Rincian</span>
          </div>
          <div className="flex items-center gap-1 opacity-40">
            <span className="w-4 h-4 rounded-full bg-surface-container text-on-surface-variant text-[10px] flex items-center justify-center font-semibold">
              5
            </span>
            <span className="text-[11px] text-on-surface-variant">Selesai</span>
          </div>
        </div>
      </div>

      {/* Page Header */}
      <div className="px-4 md:px-6 py-3">
        <h2 className="text-[24px] text-on-surface font-extrabold tracking-tight">
          Rincian Pembayaran Sewa
        </h2>
        <p className="text-[12px] text-on-surface-variant mt-0.5">
          Periksa kembali detail pemesanan adat Anda sebelum konfirmasi vendor.
        </p>
      </div>

      <div className="px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6">
        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Order Summary Card */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-md">
            <div className="flex gap-3.5">
              <div className="relative w-24 h-32 rounded-lg overflow-hidden shrink-0 bg-surface-container">
                <SafeImage
                  src={garment.images[0]}
                  alt={garment.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-bold shadow-sm">
                  {garment.category.split(' ')[0]}
                </span>
              </div>

              <div className="flex flex-col justify-between flex-1 min-w-0">
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <span className="material-symbols-outlined material-symbols-filled text-[14px] text-secondary">
                      stars
                    </span>
                    <span className="text-[10px] text-secondary font-bold">
                      Pilihan Favorit Wisuda
                    </span>
                  </div>
                  <h3 className="text-[16px] text-on-surface font-bold leading-tight line-clamp-2">
                    {garment.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-surface-container text-on-surface font-semibold">
                      Size {draft.selectedSize} ({draft.quantity} Set)
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-md bg-surface-container-low text-on-surface-variant tabular-nums">
                      {durationDays} Hari ({formatDateShort(draft.startDate)} -{' '}
                      {formatDateShort(draft.endDate)})
                    </span>
                  </div>
                </div>
                <div className="mt-2 pt-1 flex items-center gap-1.5 text-on-surface-variant">
                  <span className="material-symbols-outlined text-[16px] text-primary">store</span>
                  <span className="text-[12px] font-semibold truncate text-on-surface">
                    {garment.vendorName}
                  </span>
                  <span className="text-[11px] text-on-surface-variant">
                    • {garment.vendorDistrict}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-4 bg-surface-container-low rounded-lg p-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-tertiary-fixed flex items-center justify-center text-on-tertiary-fixed shrink-0">
                  <span className="material-symbols-outlined text-[18px]">
                    {isPickup ? 'storefront' : 'moped'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-on-surface-variant block">
                    Metode Serah Terima:
                  </span>
                  <span className="text-[14px] text-on-surface font-bold">
                    {isPickup ? 'Ambil Langsung di Sanggar' : 'Pengiriman via Ojol Instant'}
                  </span>
                </div>
              </div>
              <span className="text-[10px] px-2.5 py-1 rounded-full bg-tertiary-fixed-dim text-on-tertiary-fixed font-bold shrink-0">
                {isPickup ? 'Bebas Ongkir' : 'Kurir Mandiri'}
              </span>
            </div>
          </div>

          {/* Transparent Fee Breakdown */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-md">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-[16px] text-on-surface font-bold">Rincian Komponen Biaya</h4>
              <span className="text-[10px] text-primary bg-primary-fixed px-2 py-0.5 rounded-md font-semibold">
                Transparan
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="min-w-0 pr-2">
                  <p className="text-[14px] text-on-surface font-medium">Biaya Sewa Busana</p>
                  <p className="text-[12px] text-on-surface-variant tabular-nums">
                    {formatRupiah(garment.pricePerDay)} x {durationDays} hari x {draft.quantity}{' '}
                    set
                  </p>
                </div>
                <span className="text-[14px] text-on-surface font-bold shrink-0 tabular-nums">
                  {formatRupiah(rentalSubtotal)}
                </span>
              </div>

              <div className="flex items-start justify-between">
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5">
                    <p className="text-[14px] text-on-surface font-medium">
                      Deposit Jaminan Keamanan
                    </p>
                    <button
                      type="button"
                      aria-label="Info Deposit"
                      onClick={() => setShowDepositTip((prev) => !prev)}
                      className="text-on-surface-variant hover:text-primary"
                    >
                      <span className="material-symbols-outlined text-[16px]">help_outline</span>
                    </button>
                  </div>
                  <p className="text-[12px] text-tertiary font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-[14px]">replay</span>
                    100% Dapat dikembalikan
                  </p>
                </div>
                <span className="text-[14px] text-on-surface font-bold shrink-0 tabular-nums">
                  {formatRupiah(depositTotal)}
                </span>
              </div>

              <div className="flex items-start justify-between">
                <div className="min-w-0 pr-2">
                  <p className="text-[14px] text-on-surface font-medium">
                    Ongkos Kirim / Pengambilan
                  </p>
                  <p className="text-[12px] text-on-surface-variant">
                    {isPickup
                      ? 'Ambil mandiri ke sanggar (Self Pick-up)'
                      : 'Pemesanan driver ojol mandiri saat siap kirim'}
                  </p>
                </div>
                <span className="text-[14px] text-tertiary font-bold shrink-0 tabular-nums">
                  Rp0
                </span>
              </div>

              {showDepositTip && (
                <div className="bg-surface-container p-3 rounded-lg text-on-surface-variant text-[12px] leading-relaxed">
                  Uang deposit {formatRupiah(depositTotal)} adalah jaminan keutuhan kain adat dan
                  aksesoris. Dana otomatis dikembalikan setelah busana diperiksa bersama.
                </div>
              )}

              <div className="w-full h-px bg-surface-container-high my-1" />

              <div className="flex items-center justify-between pt-1">
                <div>
                  <p className="text-[18px] text-on-surface font-extrabold">Total Komitmen</p>
                  <p className="text-[11px] text-on-surface-variant">
                    Termasuk deposit jaminan
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[18px] text-primary font-extrabold tabular-nums">
                    {formatRupiah(totalCommitment)}
                  </p>
                  <span className="text-[10px] text-tertiary bg-tertiary-fixed px-2 py-0.5 rounded font-bold">
                    Hemat Rp0 Ongkir
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Dynamic Payment Rule Box */}
          <div className="bg-secondary-container/20 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-full bg-secondary-container flex items-center justify-center text-on-secondary-container shrink-0">
                <span className="material-symbols-outlined text-[18px]">payments</span>
              </div>
              <h4 className="text-[16px] text-on-surface font-bold">
                Aturan Pembayaran: {isPickup ? 'Ambil di Sanggar' : 'Kurir Ojol Instant'}
              </h4>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <p className="text-[13px] text-on-surface leading-snug">
                  <strong className="font-semibold text-primary">
                    Down Payment (DP) 50% ({formatRupiah(dpAmount)})
                  </strong>{' '}
                  dibayarkan saat vendor mengonfirmasi untuk mengunci ketersediaan tanggal busana.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <p className="text-[13px] text-on-surface leading-snug">
                  <strong className="font-semibold text-on-surface">
                    Sisa sewa + Deposit jaminan ({formatRupiah(remainingAtPickup)})
                  </strong>{' '}
                  {isPickup
                    ? 'dilunasi di sanggar saat serah terima & fitting final busana.'
                    : 'dilunasi paling lambat 2 jam sebelum kurir ojol menjemput paket.'}
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-error-container text-on-error-container text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <p className="text-[13px] text-on-surface leading-snug">
                  DP dianggap hangus apabila pakaian adat tidak diambil sesuai jadwal tanpa
                  konfirmasi ulang minimal <span className="font-semibold text-error">H-1 sewa</span>.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Policies, Notice, Consent, Final CTA */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Accordions */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-md">
            <div className="flex items-center gap-2 mb-3">
              <span className="material-symbols-outlined text-primary text-[20px]">
                verified_user
              </span>
              <h4 className="text-[16px] text-on-surface font-bold">
                Ketentuan &amp; Syarat Sewa Busana
              </h4>
            </div>
            <div className="space-y-2">
              {[
                {
                  id: 'cancel',
                  icon: 'event_busy',
                  iconColor: 'text-primary',
                  title: 'Kebijakan Pembatalan Pesanan',
                  body: (
                    <ul className="list-disc pl-5 space-y-1">
                      <li>
                        <strong>H-3 ke atas:</strong> Pengembalian dana sewa 100% tanpa potongan.
                      </li>
                      <li>
                        <strong>H-2 s/d H-1:</strong> Potongan 50% dari total DP untuk kompensasi
                        persiapan sanggar.
                      </li>
                      <li>
                        <strong>Hari H:</strong> DP hangus, deposit jaminan tetap kembali utuh.
                      </li>
                    </ul>
                  ),
                },
                {
                  id: 'care',
                  icon: 'dry_cleaning',
                  iconColor: 'text-tertiary',
                  title: 'Perawatan & Dry-Clean Terjamin',
                  body: (
                    <p>
                      <strong>Biaya dry-clean sudah termasuk dalam total sewa.</strong> Mohon
                      jangan mencuci atau menyetrika suhu tinggi secara mandiri guna menjaga serat
                      kain tradisi.
                    </p>
                  ),
                },
                {
                  id: 'deposit',
                  icon: 'currency_exchange',
                  iconColor: 'text-secondary',
                  title: 'Jaminan Pengembalian Deposit',
                  body: (
                    <p>
                      Uang deposit jaminan <strong>otomatis ditransfer kembali 1x24 jam</strong>{' '}
                      setelah busana dan aksesoris diverifikasi bersama sanggar.
                    </p>
                  ),
                },
              ].map((item) => {
                const isOpen = openPolicy === item.id;
                return (
                  <div
                    key={item.id}
                    className="bg-surface-container-low rounded-lg overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenPolicy(isOpen ? null : item.id)}
                      className="w-full p-3 flex items-center justify-between text-left hover:bg-surface-container transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`material-symbols-outlined text-[18px] ${item.iconColor}`}>
                          {item.icon}
                        </span>
                        <span className="text-[14px] text-on-surface font-semibold">
                          {item.title}
                        </span>
                      </div>
                      <span
                        className={`material-symbols-outlined text-on-surface-variant text-[20px] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      >
                        expand_more
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-3 pb-3 pt-1 text-on-surface-variant text-[12px] leading-relaxed">
                        {item.body}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2 Hour Vendor Confirmation Banner */}
          <div className="bg-primary-fixed/60 rounded-xl p-4 flex items-start gap-2.5 shadow-sm">
            <span className="material-symbols-outlined text-primary text-[22px] shrink-0 mt-0.5">
              schedule
            </span>
            <div className="flex-1">
              <p className="text-[15px] text-on-primary-fixed font-bold leading-snug">
                Konfirmasi Vendor Dalam 2 Jam
              </p>
              <p className="text-[12px] text-on-surface mt-0.5 leading-relaxed">
                Pembayaran DP dilakukan <strong>setelah vendor mengonfirmasi fisik baju</strong>{' '}
                (maksimal 2 jam kerja). Anda tidak ditagih sebelum ada persetujuan resmi.
              </p>
            </div>
          </div>

          {/* Mandatory Consent Checkbox */}
          <label className="flex items-start gap-3 p-4 rounded-xl bg-surface-container-lowest shadow-sm cursor-pointer select-none">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 w-5 h-5 accent-primary rounded cursor-pointer shrink-0"
            />
            <span className="text-on-surface text-[12px] leading-snug flex-1">
              Saya telah membaca, memahami, dan menyetujui seluruh{' '}
              <span className="font-semibold text-primary underline">ketentuan sewa</span>, aturan
              DP 50%, tata cara pengambilan sanggar, jaminan identitas, serta kebijakan refund
              deposit <strong>RentaAdat Malang</strong>.
            </span>
          </label>

          {/* Submit Summary Card */}
          <div className="bg-surface-container-lowest rounded-2xl p-4 shadow-xl flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] text-on-surface-variant block">
                  Total Saat Ini (Bayar Nanti):
                </span>
                <span className="text-[20px] text-primary font-black tabular-nums">
                  {formatRupiah(totalCommitment)}
                </span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-on-surface-variant block">Estimasi DP Awal:</span>
                <span className="text-[16px] text-on-surface font-bold tabular-nums">
                  {formatRupiah(dpAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={!agreed || submitting}
              onClick={handleSubmit}
              className="w-full h-12 rounded-xl bg-primary text-on-primary text-[15px] font-bold flex items-center justify-center gap-2 shadow-md hover:bg-primary-container disabled:opacity-40 disabled:pointer-events-none transition-all duration-200"
            >
              {submitting ? (
                <>
                  <span className="material-symbols-outlined animate-spin text-[20px]">
                    progress_activity
                  </span>
                  <span>Mengirim Permohonan...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                    auto_awesome
                  </span>
                  <span>Kirim Pengajuan Pesanan</span>
                </>
              )}
            </button>
            <p className="text-[11px] text-center text-on-surface-variant flex items-center justify-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-tertiary">lock</span>
              Transaksi dilindungi Kebijakan Perlindungan Konsumen RentaAdat
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { BRAND_ASSETS } from '../data/mockData';
import { Order } from '../types';
import {
  formatDateShort,
  formatRupiah,
  getOrderStatusMeta,
} from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface ConsumerOrdersPageProps {
  orders: Order[];
  selectedOrderId: string;
  onSelectOrder: (orderId: string) => void;
  onUploadProof: (orderId: string, fileName: string) => void;
  onShowToast: (msg: string, icon?: string) => void;
  onSwitchToVendorOrders: () => void;
}

export const ConsumerOrdersPage: React.FC<ConsumerOrdersPageProps> = ({
  orders,
  selectedOrderId,
  onSelectOrder,
  onUploadProof,
  onShowToast,
  onSwitchToVendorOrders,
}) => {
  const activeOrder =
    orders.find((o) => o.id === selectedOrderId) || orders[0];
  const [stagedFile, setStagedFile] = useState<string>('');
  const [galleryTab, setGalleryTab] = useState<'before' | 'after'>('before');
  const [lightboxPhoto, setLightboxPhoto] = useState<{ label: string; url: string } | null>(
    null
  );
  const [supportModalOpen, setSupportModalOpen] = useState(false);

  if (!activeOrder) {
    return (
      <div className="px-4 py-12 text-center">
        <p className="text-[16px] font-semibold text-on-surface">Belum ada pesanan sewa.</p>
      </div>
    );
  }

  const statusMeta = getOrderStatusMeta(activeOrder.status);
  const activeStep = statusMeta.stepNumber;

  const steps = [
    {
      num: 1,
      title: '1. Menunggu Konfirmasi',
      desc:
        activeStep > 1
          ? `Disetujui ${activeOrder.createdAtLabel}`
          : 'Menunggu persetujuan sanggar (maks. 2 jam)',
      icon: 'schedule',
    },
    {
      num: 2,
      title: '2. Dikonfirmasi Vendor',
      desc: 'Vendor menyetujui jadwal fitting dan ketersediaan set busana. Silakan selesaikan DP.',
      icon: 'edit_calendar',
    },
    {
      num: 3,
      title: '3. Pembayaran (DP / Lunas)',
      desc: activeOrder.paymentProofName
        ? `Bukti terunggah: ${activeOrder.paymentProofName}`
        : `Menunggu transfer DP ${formatRupiah(activeOrder.dpAmount)}`,
      icon: 'account_balance_wallet',
    },
    {
      num: 4,
      title: '4. Pakaian Diserahkan',
      desc:
        activeOrder.receiveMethod === 'pickup'
          ? `Ambil langsung di ${activeOrder.vendorName}`
          : 'Dikirim via Ojol Instant',
      icon: 'checkroom',
    },
    {
      num: 5,
      title: '5. Dikembalikan ke Sanggar',
      desc: `Paling lambat ${formatDateShort(activeOrder.endDate)}, 20:00 WIB`,
      icon: 'assignment_return',
    },
    {
      num: 6,
      title: '6. Selesai (Deposit Kembali)',
      desc: 'Inspeksi pakaian & pengembalian jaminan 100%',
      icon: 'verified',
    },
  ];

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    onShowToast(`${label} disalin: ${text}`, 'content_copy');
  };

  const inventoryList = [
    { name: 'Atasan Busana Adat Utama', cond: 'Kondisi: Bersih, Payet Rapi', qty: '1 Pcs' },
    { name: 'Jarik / Kain Bawahan Adat', cond: 'Kondisi: Lengkap & Rapi Disetrika', qty: '1 Lembar' },
    { name: 'Bros / Aksesori Pelengkap', cond: 'Kondisi: Utuh, Pengait Kuat', qty: '1 Set' },
    { name: 'Selop / Alas Kaki Adat', cond: 'Kondisi: Baik, Sol Kokoh', qty: '1 Pasang' },
  ];

  return (
    <div className="flex flex-col w-full pb-8">
      {/* Order Switcher Bar (if user has multiple orders + quick switch to Vendor Hub) */}
      <div className="px-4 md:px-6 pt-3 pb-1 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {orders.map((ord) => {
            const isCurr = ord.id === activeOrder.id;
            return (
              <button
                key={ord.id}
                type="button"
                onClick={() => onSelectOrder(ord.id)}
                className={`px-3 py-1.5 rounded-full text-[12px] font-bold shrink-0 transition-colors ${
                  isCurr
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                #{ord.id}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={onSwitchToVendorOrders}
          className="text-[12px] font-semibold text-primary flex items-center gap-1 hover:underline shrink-0"
        >
          <span className="material-symbols-outlined text-[16px]">storefront</span>
          <span>Lihat Pesanan Masuk (Vendor)</span>
        </button>
      </div>

      {/* Top Context Header */}
      <div className="px-4 md:px-6 pt-2 pb-4 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[12px] text-on-surface-variant">Nomor Tagihan Sewa</span>
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold shadow-sm ${statusMeta.badgeClass}`}
          >
            {statusMeta.label}
          </span>
        </div>

        <div className="flex items-baseline justify-between">
          <h1 className="text-[24px] font-extrabold text-primary tracking-tight">
            Detail Pesanan #{activeOrder.id}
          </h1>
          <button
            type="button"
            aria-label="Salin nomor pesanan"
            onClick={() => handleCopy(activeOrder.id, 'Kode pesanan')}
            className="p-2 rounded-full bg-surface-container hover:bg-surface-variant text-on-surface-variant transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
          >
            <span className="material-symbols-outlined text-[18px]">content_copy</span>
          </button>
        </div>
      </div>

      <div className="px-4 md:px-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: Stepper + Order Snapshot */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Section 1: Visual Rental Stepper Journey */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  timeline
                </span>
                <h2 className="text-[16px] font-semibold text-on-surface">Tahapan Sewa Adat</h2>
              </div>
              <span className="text-[11px] text-secondary font-bold tabular-nums">
                Langkah {activeStep} dari 6
              </span>
            </div>

            <div className="relative pl-6 space-y-4 before:absolute before:left-[11px] before:top-2.5 before:bottom-2.5 before:w-0.5 before:bg-surface-variant">
              {steps.map((step) => {
                const isDone = step.num < activeStep;
                const isCurrent = step.num === activeStep;
                return (
                  <div
                    key={step.num}
                    className={`relative flex items-start gap-3 ${
                      !isDone && !isCurrent ? 'opacity-55' : ''
                    }`}
                  >
                    <div
                      className={`absolute -left-6 mt-0.5 w-6 h-6 rounded-full flex items-center justify-center ${
                        isDone
                          ? 'bg-tertiary-container text-tertiary-fixed shadow-xs'
                          : isCurrent
                          ? 'bg-primary text-on-primary ring-4 ring-primary-fixed shadow-md'
                          : 'bg-surface-container-highest text-outline'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[15px]">
                        {isDone ? 'check' : step.icon}
                      </span>
                    </div>

                    {isCurrent ? (
                      <div className="flex flex-col bg-surface-container-low p-2.5 rounded-lg w-full">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[12px] text-primary font-bold">{step.title}</span>
                          <span className="text-[10px] text-primary font-bold bg-primary-fixed px-2 py-0.5 rounded-full">
                            Aktif
                          </span>
                        </div>
                        <span className="text-[12px] text-on-surface mt-0.5">{step.desc}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col">
                        <span className="text-[12px] text-on-surface font-semibold">
                          {step.title}
                        </span>
                        <span className="text-[12px] text-outline">{step.desc}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 2: Order Snapshot Card */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px]">
                  local_mall
                </span>
                <h2 className="text-[16px] font-semibold text-on-surface">
                  Rincian Paket Busana
                </h2>
              </div>
              <span className="text-[10px] text-outline font-bold">
                {activeOrder.garmentCategory}
              </span>
            </div>

            <div className="flex gap-3 items-center bg-surface-container-low p-3 rounded-lg">
              <div className="w-[72px] h-[90px] rounded-lg overflow-hidden shadow-xs shrink-0 bg-surface-container">
                <SafeImage
                  src={activeOrder.garmentImage}
                  alt={activeOrder.garmentTitle}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <h3 className="text-[15px] font-semibold text-on-surface line-clamp-2">
                  {activeOrder.garmentTitle}
                </h3>
                <p className="text-[12px] text-on-surface-variant mt-0.5">
                  Ukuran: <strong>Size {activeOrder.size}</strong> ({activeOrder.quantity} Set
                  Lengkap)
                </p>
                <div className="flex items-center gap-1 mt-1 text-secondary">
                  <span className="material-symbols-outlined text-[15px]">stars</span>
                  <span className="text-[10px] font-bold">Koleksi Prioritas Sanggar</span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-1 text-[13px]">
              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-outline text-[18px]">
                    calendar_month
                  </span>
                  Periode Sewa
                </span>
                <span className="text-on-surface font-semibold text-right tabular-nums">
                  {formatDateShort(activeOrder.startDate)} – {formatDateShort(activeOrder.endDate)}{' '}
                  <span className="text-primary font-bold">({activeOrder.durationDays} Hari)</span>
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-on-surface-variant flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-outline text-[18px]">
                    storefront
                  </span>
                  Metode Ambil
                </span>
                <span className="text-on-surface font-semibold text-right">
                  {activeOrder.receiveMethod === 'pickup'
                    ? 'Ambil Langsung di Sanggar'
                    : 'Pengiriman via Ojol'}
                </span>
              </div>

              <div className="bg-surface-container p-2.5 rounded-lg flex items-start gap-2 text-[12px] text-on-surface-variant">
                <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">
                  location_on
                </span>
                <span>
                  <strong>{activeOrder.vendorName}:</strong> {activeOrder.vendorLocation} (Buka:
                  08.00 - 20.00 WIB)
                </span>
              </div>

              <div className="pt-2 flex flex-col gap-1.5">
                <div className="flex justify-between text-on-surface-variant">
                  <span>Tarif Sewa ({activeOrder.durationDays} Hari)</span>
                  <span className="tabular-nums">{formatRupiah(activeOrder.rentalSubtotal)}</span>
                </div>
                <div className="flex justify-between text-on-surface-variant">
                  <span>Deposit Jaminan Fisik</span>
                  <span className="tabular-nums">{formatRupiah(activeOrder.depositAmount)}</span>
                </div>
                <div className="flex justify-between items-center pt-2 mt-1 bg-surface-container-high px-3 py-2 rounded-lg">
                  <span className="text-[15px] font-semibold text-on-surface">
                    Total Nilai Pesanan
                  </span>
                  <span className="text-[18px] font-bold text-primary tabular-nums">
                    {formatRupiah(activeOrder.totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Payment Proof + Physical Inspection + Vendor Actions */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {/* Section 3: Pembayaran Tagihan & Upload Bukti */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-[22px]">
                  payments
                </span>
                <h2 className="text-[16px] font-semibold text-on-surface">Pembayaran Tagihan</h2>
              </div>
              <span className="text-[10px] bg-[#FFF8E1] text-[#B76E00] px-2.5 py-1 rounded-full font-bold">
                {activeOrder.paymentProofName ? 'Bukti Terkirim' : 'Menunggu DP'}
              </span>
            </div>

            <div className="bg-secondary-container/20 p-3.5 rounded-xl flex flex-col gap-2">
              <div className="flex justify-between items-center">
                <span className="text-[12px] text-on-surface font-medium">
                  Tagihan Komitmen DP 50%
                </span>
                <span className="text-[18px] font-bold text-primary tabular-nums">
                  {formatRupiah(activeOrder.dpAmount)}
                </span>
              </div>
              <p className="text-[12px] text-on-surface-variant">
                Sisa pelunasan sewa dan deposit sebesar{' '}
                <strong className="text-on-surface tabular-nums">
                  {formatRupiah(activeOrder.totalAmount - activeOrder.dpAmount)}
                </strong>{' '}
                dibayarkan saat serah terima pakaian.
              </p>
              <div className="flex items-center gap-2 text-[12px] text-error bg-error-container/40 p-2 rounded-lg">
                <span className="material-symbols-outlined text-[18px] shrink-0">timer</span>
                <span>
                  Batas waktu bayar: <strong>18 Mei 2025, 14:00 WIB</strong>
                </span>
              </div>
            </div>

            {/* Rekening Vendor Bank Card */}
            <div className="bg-surface-container-low p-3.5 rounded-xl flex flex-col gap-2">
              <span className="text-[10px] text-outline uppercase tracking-wider font-bold">
                Rekening Resmi Sanggar (BCA)
              </span>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-7 bg-primary text-on-primary font-bold rounded flex items-center justify-center text-[10px] shadow-xs shrink-0">
                    BCA
                  </div>
                  <div className="min-w-0">
                    <p className="text-[16px] font-bold text-on-surface tracking-wide tabular-nums">
                      816-092-8811
                    </p>
                    <p className="text-[12px] text-on-surface-variant truncate">
                      a.n. RentaAdat {activeOrder.vendorName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('8160928811', 'Nomor Rekening BCA')}
                  className="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-variant text-primary text-[11px] font-bold transition-colors min-h-[40px] flex items-center gap-1 shrink-0"
                >
                  <span className="material-symbols-outlined text-[16px]">content_copy</span>
                  Salin
                </button>
              </div>
            </div>

            {/* Upload Bukti Transfer */}
            <div className="flex flex-col gap-2">
              <div className="text-[12px] text-on-surface font-semibold flex items-center justify-between">
                <span>Unggah Bukti Transfer</span>
                <span className="text-outline font-normal">JPG/PNG/PDF</span>
              </div>
              <label className="bg-surface-container p-4 rounded-xl flex flex-col items-center justify-center text-center cursor-pointer hover:bg-surface-variant/70 transition-all min-h-[120px] relative">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setStagedFile(file.name);
                  }}
                />
                {stagedFile || activeOrder.paymentProofName ? (
                  <div className="flex flex-col items-center gap-1.5 w-full">
                    <div className="flex items-center gap-2 text-tertiary-container">
                      <span className="material-symbols-outlined text-[24px]">check_circle</span>
                      <span className="text-[13px] text-on-surface font-bold truncate max-w-[240px]">
                        {stagedFile || activeOrder.paymentProofName}
                      </span>
                    </div>
                    <span className="text-[12px] text-tertiary">
                      {stagedFile
                        ? 'File siap diverifikasi! Tekan tombol Kirim Bukti.'
                        : 'Bukti sudah terkirim ke vendor untuk verifikasi.'}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-11 h-11 rounded-full bg-primary-fixed text-primary flex items-center justify-center shadow-xs">
                      <span className="material-symbols-outlined text-[24px]">cloud_upload</span>
                    </div>
                    <div>
                      <p className="text-[13px] text-on-surface font-semibold">
                        Sentuh untuk Pilih File / Foto Struk
                      </p>
                      <p className="text-[11px] text-outline mt-0.5">
                        Mendukung tangkapan layar m-Banking
                      </p>
                    </div>
                  </div>
                )}
              </label>

              <div className="flex items-center justify-between gap-2 mt-1">
                <div className="flex items-center gap-1.5 text-[11px] text-outline">
                  <span className="material-symbols-outlined text-[16px]">verified_user</span>
                  <span>
                    Verifikasi vendor: <strong>15–30 menit</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const fileNameToSend = stagedFile || 'struk-bca-dp.jpg';
                    onUploadProof(activeOrder.id, fileNameToSend);
                    setStagedFile('');
                  }}
                  className="px-4 py-2 bg-primary text-on-primary text-[12px] font-bold rounded-lg shadow-sm hover:bg-primary-container transition-colors min-h-[42px]"
                >
                  Kirim Bukti
                </button>
              </div>
            </div>
          </div>

          {/* Section 4: Inspeksi & Kondisi Fisik */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  fact_check
                </span>
                <h2 className="text-[16px] font-semibold text-on-surface">
                  Inspeksi &amp; Kondisi Fisik
                </h2>
              </div>
              <span className="text-[11px] text-outline">Garansi Transparansi</span>
            </div>

            <div className="bg-surface-container-low p-3 rounded-xl flex items-start gap-2.5">
              <span className="material-symbols-outlined text-secondary text-[20px] shrink-0 mt-0.5">
                gavel
              </span>
              <p className="text-[12px] text-on-surface leading-relaxed">
                <strong>Hak Konsumen RentaAdat:</strong> Anda berhak meninjau dokumentasi foto
                sebelum deposit dipotong apabila terdapat selisih atau indikasi kerusakan pasca-sewa.
              </p>
            </div>

            <div className="flex bg-surface-container p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setGalleryTab('before')}
                className={`flex-1 py-2 text-center text-[12px] rounded-lg transition-all min-h-[40px] ${
                  galleryTab === 'before'
                    ? 'bg-surface-container-lowest text-primary font-bold shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Sebelum Serah Terima ({activeOrder.inspectionPhotosBefore.length})
              </button>
              <button
                type="button"
                onClick={() => setGalleryTab('after')}
                className={`flex-1 py-2 text-center text-[12px] rounded-lg transition-all min-h-[40px] ${
                  galleryTab === 'after'
                    ? 'bg-surface-container-lowest text-primary font-bold shadow-xs'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Setelah Pengembalian ({activeOrder.inspectionPhotosAfter.length})
              </button>
            </div>

            {galleryTab === 'before' ? (
              activeOrder.inspectionPhotosBefore.length > 0 ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between text-[12px] text-outline">
                    <span>Foto diunggah Vendor</span>
                    <span className="text-tertiary font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">verified</span>
                      Terverifikasi
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {activeOrder.inspectionPhotosBefore.map((photo, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setLightboxPhoto(photo)}
                        className="group relative rounded-xl overflow-hidden aspect-[4/5] shadow-xs bg-surface-container"
                      >
                        <SafeImage
                          src={photo.url}
                          alt={photo.label}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-1.5 text-center">
                          <span className="text-white text-[10px] font-semibold block truncate">
                            {photo.label}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-5 text-center bg-surface-container-low rounded-xl">
                  <p className="text-[13px] text-on-surface-variant">
                    Foto inspeksi akan diunggah sanggar sebelum waktu serah terima.
                  </p>
                </div>
              )
            ) : (
              <div className="flex flex-col items-center justify-center p-6 text-center bg-surface-container-low rounded-xl gap-2">
                <span className="material-symbols-outlined text-[36px] text-outline">
                  photo_camera
                </span>
                <p className="text-[15px] font-semibold text-on-surface">
                  Belum Ada Dokumentasi Pengembalian
                </p>
                <p className="text-[12px] text-outline max-w-[280px]">
                  Foto kondisi setelah sewa akan diunggah bersama saat Anda mengembalikan busana ke{' '}
                  {activeOrder.vendorName} pada {formatDateShort(activeOrder.endDate)}.
                </p>
              </div>
            )}

            {/* Daftar Inventaris Item */}
            <div className="pt-1 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h3 className="text-[14px] font-semibold text-on-surface">
                  Daftar Inventaris Item
                </h3>
                <span className="text-[10px] text-tertiary font-bold bg-tertiary-fixed/40 px-2 py-0.5 rounded-full">
                  4 Item Lengkap
                </span>
              </div>
              <div className="space-y-2">
                {inventoryList.map((inv, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-tertiary-container text-tertiary-fixed flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[15px]">check</span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="text-[12px] font-semibold text-on-surface truncate">
                          {inv.name}
                        </span>
                        <span className="text-[11px] text-outline">{inv.cond}</span>
                      </div>
                    </div>
                    <span className="text-[10px] bg-surface-container px-2 py-0.5 rounded text-on-surface font-semibold shrink-0">
                      {inv.qty}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 5: Vendor Profile & Actions */}
          <div className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-surface-container overflow-hidden shrink-0">
                  <SafeImage
                    src={BRAND_ASSETS.artisanPortrait}
                    alt={activeOrder.vendorName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-[16px] font-semibold text-on-surface">
                      {activeOrder.vendorName}
                    </h3>
                    <span className="material-symbols-outlined text-secondary text-[16px]">
                      verified
                    </span>
                  </div>
                  <p className="text-[12px] text-outline">
                    Klojen, Kota Malang • Balas cepat &lt; 5 mnt
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 bg-surface-container-low px-2 py-1 rounded-md text-[11px] font-bold text-on-surface">
                <span className="material-symbols-outlined text-secondary text-[15px]">star</span>
                <span>4.9</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-1">
              <a
                href={`https://wa.me/${activeOrder.customerPhone}?text=${encodeURIComponent(
                  `Halo ${activeOrder.vendorName}, saya ingin konfirmasi Pesanan RentaAdat #${activeOrder.id}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2.5 shadow-sm transition-transform active:scale-[0.98] min-h-[48px]"
              >
                <span className="material-symbols-outlined text-[20px]">chat</span>
                <span>Hubungi Vendor via WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => setSupportModalOpen(true)}
                className="w-full py-3 px-4 bg-surface-container hover:bg-surface-variant text-on-surface-variant rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors min-h-[48px]"
              >
                <span className="material-symbols-outlined text-[20px] text-primary">
                  support_agent
                </span>
                <span>Pusat Bantuan &amp; Komplain Sewa</span>
              </button>
            </div>
          </div>

          {/* Care Guarantee Notice */}
          <div className="bg-surface-container-high/60 rounded-xl p-3.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">dry_cleaning</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[12px] text-on-surface font-semibold">
                Bebas Biaya Cuci Adat
              </span>
              <span className="text-[11px] text-outline">
                Anda tidak perlu mencuci set busana. Sanggar melakukan dry-clean khusus setelah
                pengembalian.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <div
            className="max-w-lg w-full bg-surface-container-lowest rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-3 flex items-center justify-between border-b border-surface-variant">
              <span className="text-[14px] font-bold text-on-surface">{lightboxPhoto.label}</span>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="aspect-[4/5] bg-black">
              <SafeImage
                src={lightboxPhoto.url}
                alt={lightboxPhoto.label}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Support Modal */}
      {supportModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSupportModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-t-2xl sm:rounded-2xl p-5 shadow-2xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-on-surface">
                Pusat Resolusi RentaAdat
              </h3>
              <button
                type="button"
                onClick={() => setSupportModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Sampaikan kendala terkait pesanan <strong>#{activeOrder.id}</strong> (selisih
              ukuran, penjadwalan ulang, atau verifikasi deposit).
            </p>
            <textarea
              rows={3}
              placeholder="Tuliskan detail kendala Anda di sini..."
              className="w-full p-3 rounded-xl bg-surface-container text-[13px] text-on-surface focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setSupportModalOpen(false);
                onShowToast(
                  `Tiket bantuan untuk #${activeOrder.id} telah diterima tim mediasi Malang Raya.`,
                  'support_agent'
                );
              }}
              className="w-full py-3 rounded-xl bg-primary text-on-primary text-[14px] font-bold"
            >
              Kirim Laporan Kendala
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

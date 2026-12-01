import React, { useMemo, useState } from 'react';
import { Order, OrderStatus, StoreSettings } from '../types';
import { formatDateShort, formatRupiah } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface VendorOrdersPageProps {
  orders: Order[];
  storeSettings: StoreSettings;
  onToggleStoreOpen: () => void;
  onUpdateOrderStatus: (orderId: string, newStatus: OrderStatus, toastMsg?: string) => void;
  onToggleChecklist: (orderId: string, itemIdx: number) => void;
  onAddInspectionPhoto: (orderId: string, label: string, url: string) => void;
  onSwitchToConsumerOrders: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

type VendorFilterKey =
  | 'all'
  | 'menunggu'
  | 'dikonfirmasi'
  | 'verifikasi'
  | 'siap'
  | 'selesai';

export const VendorOrdersPage: React.FC<VendorOrdersPageProps> = ({
  orders,
  storeSettings,
  onToggleStoreOpen,
  onUpdateOrderStatus,
  onToggleChecklist,
  onAddInspectionPhoto,
  onSwitchToConsumerOrders,
  onShowToast,
}) => {
  const [filter, setFilter] = useState<VendorFilterKey>('all');
  const [matrixModalOpen, setMatrixModalOpen] = useState(false);

  const counts = useMemo(() => {
    return {
      all: orders.length,
      menunggu: orders.filter((o) => o.status === 'menunggu_konfirmasi').length,
      dikonfirmasi: orders.filter((o) => o.status === 'dikonfirmasi_menunggu_dp').length,
      verifikasi: orders.filter((o) => o.status === 'verifikasi_dp').length,
      siap: orders.filter(
        (o) => o.status === 'siap_diambil' || o.status === 'diserahkan' || o.status === 'dikembalikan'
      ).length,
      selesai: orders.filter((o) => o.status === 'selesai').length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (filter === 'all') return orders;
    if (filter === 'menunggu') return orders.filter((o) => o.status === 'menunggu_konfirmasi');
    if (filter === 'dikonfirmasi')
      return orders.filter((o) => o.status === 'dikonfirmasi_menunggu_dp');
    if (filter === 'verifikasi') return orders.filter((o) => o.status === 'verifikasi_dp');
    if (filter === 'siap')
      return orders.filter(
        (o) => o.status === 'siap_diambil' || o.status === 'diserahkan' || o.status === 'dikembalikan'
      );
    return orders.filter((o) => o.status === 'selesai');
  }, [orders, filter]);

  const checklistLabels = [
    'Kebaya / Atasan mulus tanpa cacat serat',
    'Jarik / Kain bersih berwiron rapi',
    'Bros / Aksesori utuh berkilau',
    'Selop bersih & sol kokoh',
  ];

  const handlePhotoUpload = (orderId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onAddInspectionPhoto(orderId, 'Detail Kain ✓', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex flex-col w-full pb-8">
      {/* Vendor Header & Status Bar */}
      <div className="px-4 md:px-6 pt-3 pb-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary-container text-on-primary">
              <span className="material-symbols-outlined text-[16px]">store</span>
            </span>
            <span className="text-[13px] text-primary font-bold tracking-tight">
              {storeSettings.storeName}
            </span>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[10px] font-bold">
              {storeSettings.district.split(',')[1]?.trim() || 'Kota Malang'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSwitchToConsumerOrders}
              className="text-[11px] font-semibold text-primary hover:underline"
            >
              Mode Penyewa
            </button>
            <button
              type="button"
              onClick={onToggleStoreOpen}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                storeSettings.isOpen
                  ? 'bg-tertiary-fixed text-on-tertiary-fixed'
                  : 'bg-surface-container-highest text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[14px]">
                {storeSettings.isOpen ? 'check_circle' : 'pause_circle'}
              </span>
              <span>{storeSettings.isOpen ? 'Toko Buka' : 'Toko Tutup'}</span>
            </button>
          </div>
        </div>

        <div className="mt-2 flex items-baseline justify-between">
          <h1 className="text-[24px] text-on-surface font-extrabold tracking-tight">
            Kelola Pesanan Masuk
          </h1>
          <span className="text-[12px] text-on-surface-variant font-medium tabular-nums">
            {orders.length} Total Booking
          </span>
        </div>
      </div>

      {/* Horizontal Filter Badges */}
      <div className="w-full overflow-x-auto no-scrollbar py-1 px-4 md:px-6 flex items-center gap-2">
        {(
          [
            { key: 'all', label: 'Semua', count: counts.all },
            { key: 'menunggu', label: 'Menunggu Konfirmasi', count: counts.menunggu },
            { key: 'dikonfirmasi', label: 'Dikonfirmasi', count: counts.dikonfirmasi },
            { key: 'verifikasi', label: 'Perlu Verifikasi', count: counts.verifikasi },
            { key: 'siap', label: 'Siap Serah Terima', count: counts.siap },
            { key: 'selesai', label: 'Selesai', count: counts.selesai },
          ] as { key: VendorFilterKey; label: string; count: number }[]
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`shrink-0 px-3.5 py-2 rounded-full text-[12px] font-semibold shadow-sm flex items-center gap-1.5 transition-all active:scale-95 ${
                active
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold tabular-nums ${
                  active
                    ? 'bg-surface/20 text-on-primary'
                    : 'bg-surface-container text-on-surface'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Smart Schedule Collision Warning */}
      <div className="px-4 md:px-6 mt-3">
        <div className="p-3.5 rounded-xl bg-secondary-container text-on-secondary-container shadow-sm flex items-start gap-3">
          <span className="material-symbols-outlined material-symbols-filled text-[24px] text-secondary shrink-0 mt-0.5">
            warning
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[13px] font-bold tracking-tight">
                Peringatan Jadwal Stok Lebat
              </span>
              <span className="px-1.5 py-0.5 rounded bg-secondary text-on-secondary text-[10px] font-bold">
                18-20 MEI
              </span>
            </div>
            <p className="text-[12px] mt-0.5 leading-snug">
              Stok Kebaya Bludru sisa <strong>2 pasang</strong>. Sistem otomatis menahan order
              bentrok tanggal ini demi keamanan sewa Malang Raya.
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Split on Desktop */}
      <div className="px-4 md:px-6 mt-4 grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Order Cards Stack */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          {filteredOrders.length === 0 ? (
            <div className="bg-surface-container-lowest rounded-xl p-8 text-center shadow-sm">
              <span className="material-symbols-outlined text-[36px] text-outline">inbox</span>
              <p className="text-[15px] font-semibold text-on-surface mt-2">
                Tidak ada pesanan di status ini
              </p>
              <button
                type="button"
                onClick={() => setFilter('all')}
                className="mt-3 px-4 py-2 rounded-lg bg-primary text-on-primary text-[12px] font-bold"
              >
                Tampilkan Semua Pesanan
              </button>
            </div>
          ) : (
            filteredOrders.map((order) => {
              const verifiedCount = order.checklistVerified.filter(Boolean).length;
              return (
                <div
                  key={order.id}
                  className="w-full bg-surface-container-lowest rounded-xl shadow-md p-4 flex flex-col gap-3 relative overflow-hidden"
                >
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-primary via-secondary to-primary-container" />

                  {/* Card Header */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-extrabold text-primary tracking-wide">
                        #{order.id}
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-outline-variant" />
                      <span className="text-[12px] text-on-surface-variant">
                        {order.createdAtLabel}
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[10px] font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">schedule</span>
                      {order.status === 'menunggu_konfirmasi'
                        ? 'Menunggu Konfirmasi'
                        : order.status === 'dikonfirmasi_menunggu_dp'
                        ? 'Menunggu DP'
                        : order.status === 'verifikasi_dp'
                        ? 'Verifikasi DP'
                        : order.status === 'siap_diambil'
                        ? 'Siap Diambil'
                        : order.status === 'diserahkan'
                        ? 'Diserahkan'
                        : order.status === 'dikembalikan'
                        ? 'Pengecekan'
                        : order.status === 'selesai'
                        ? 'Selesai'
                        : 'Ditolak'}
                    </span>
                  </div>

                  {/* Customer Overview */}
                  <div className="p-3 rounded-lg bg-surface-container-low flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary flex items-center justify-center font-bold text-[15px] shrink-0 shadow-sm">
                        {order.customerName
                          .split(' ')
                          .slice(0, 2)
                          .map((w) => w[0])
                          .join('')}
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-[15px] text-on-surface font-bold truncate">
                          {order.customerName}
                        </h2>
                        <p className="text-[12px] text-on-surface-variant truncate">
                          {order.customerSubtitle}
                        </p>
                      </div>
                    </div>
                    <a
                      aria-label="Hubungi WhatsApp"
                      href={`https://wa.me/${order.customerPhone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 w-10 h-10 rounded-full bg-tertiary-container text-on-tertiary flex items-center justify-center shadow-sm active:scale-90 transition-transform"
                    >
                      <span className="material-symbols-outlined text-[20px]">chat</span>
                    </a>
                  </div>

                  {/* Garment Info */}
                  <div className="flex gap-3 items-center">
                    <div className="w-20 h-24 rounded-lg bg-surface-container overflow-hidden shrink-0 shadow-sm relative">
                      <SafeImage
                        src={order.garmentImage}
                        alt={order.garmentTitle}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-surface/90 text-on-surface text-[10px] font-bold">
                        {order.quantity} Set
                      </span>
                    </div>
                    <div className="flex flex-col justify-center min-w-0 flex-1">
                      <span className="text-[10px] text-secondary font-bold uppercase tracking-wider">
                        {order.garmentCategory}
                      </span>
                      <h3 className="text-[15px] text-on-surface font-bold leading-tight line-clamp-2">
                        {order.garmentTitle}
                      </h3>
                      <p className="text-[12px] text-on-surface-variant mt-0.5">
                        Ukuran {order.size} • Lengkap Jarik &amp; Bros
                      </p>
                      <div className="mt-1.5 flex items-center gap-1.5">
                        <span className="text-[17px] text-primary font-bold tabular-nums">
                          {formatRupiah(order.rentalSubtotal)}
                        </span>
                        <span className="text-[12px] text-on-surface-variant tabular-nums">
                          / {order.durationDays} Hari
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Schedule & Pickup */}
                  <div className="p-3 rounded-lg bg-surface-container flex flex-col gap-2 text-[12px]">
                    <div className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-primary text-[18px] shrink-0">
                        calendar_month
                      </span>
                      <div>
                        <p className="text-[10px] text-on-surface-variant font-bold uppercase">
                          Rentang Tanggal Sewa
                        </p>
                        <p className="font-semibold text-on-surface tabular-nums">
                          {formatDateShort(order.startDate)} - {formatDateShort(order.endDate)} (
                          {order.durationDays} Hari Penuh)
                        </p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="material-symbols-outlined text-secondary text-[18px] shrink-0">
                        storefront
                      </span>
                      <div>
                        <p className="text-[10px] text-on-surface-variant font-bold uppercase">
                          Metode Penyerahan
                        </p>
                        <p className="font-medium text-on-surface">
                          {order.receiveMethod === 'pickup'
                            ? 'Ambil Langsung di Sanggar (Fitting di Tempat)'
                            : 'Pengiriman via Kurir Ojol Instant'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Tri-Pill Status */}
                  <div className="grid grid-cols-3 gap-1.5 py-1 text-center">
                    <div className="p-2 rounded-lg bg-surface-container-high flex flex-col items-center">
                      <span className="text-[10px] text-on-surface-variant">Konfirmasi</span>
                      <span className="text-[11px] text-tertiary-container font-bold flex items-center gap-0.5 mt-0.5">
                        <span className="material-symbols-outlined text-[13px]">check_circle</span>
                        {order.status === 'menunggu_konfirmasi'
                          ? 'Menunggu'
                          : order.status === 'ditolak'
                          ? 'Ditolak'
                          : 'Disetujui'}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-secondary-fixed/50 flex flex-col items-center">
                      <span className="text-[10px] text-on-secondary-fixed-variant">
                        Pembayaran
                      </span>
                      <span className="text-[11px] text-on-secondary-container font-bold mt-0.5">
                        {order.paymentProofName
                          ? order.status === 'siap_diambil' ||
                            order.status === 'diserahkan' ||
                            order.status === 'dikembalikan' ||
                            order.status === 'selesai'
                            ? 'DP Lunas ✓'
                            : 'Cek Bukti DP'
                          : 'Cek DP 50%'}
                      </span>
                    </div>
                    <div className="p-2 rounded-lg bg-surface-container flex flex-col items-center">
                      <span className="text-[10px] text-on-surface-variant">Barang</span>
                      <span className="text-[11px] text-on-surface font-semibold mt-0.5">
                        {order.status === 'diserahkan'
                          ? 'Di Penyewa'
                          : order.status === 'dikembalikan'
                          ? 'Dikembalikan'
                          : order.status === 'selesai'
                          ? 'Selesai'
                          : 'Di Sanggar'}
                      </span>
                    </div>
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex flex-col gap-2 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateOrderStatus(
                            order.id,
                            'dikonfirmasi_menunggu_dp',
                            `Pesanan #${order.id} berhasil dikonfirmasi oleh Sanggar!`
                          )
                        }
                        className="py-2.5 px-3 rounded-lg bg-primary text-on-primary text-[12px] font-bold flex items-center justify-center gap-1.5 shadow-sm hover:bg-primary-container transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">verified</span>
                        <span>Konfirmasi Sewa</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateOrderStatus(
                            order.id,
                            'ditolak',
                            `Pesanan #${order.id} ditolak. Notifikasi pembatalan dikirim ke penyewa.`
                          )
                        }
                        className="py-2.5 px-3 rounded-lg bg-surface-container-high text-on-surface-variant text-[12px] font-bold flex items-center justify-center gap-1.5 hover:bg-surface-variant transition-colors"
                      >
                        <span className="material-symbols-outlined text-[18px]">close</span>
                        <span>Tolak Pesanan</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateOrderStatus(
                          order.id,
                          'siap_diambil',
                          `DP ${formatRupiah(order.dpAmount)} untuk #${order.id} terverifikasi lunas. Slot busana diamankan.`
                        )
                      }
                      className="w-full py-2.5 px-4 rounded-lg bg-secondary-container text-on-secondary-container text-[12px] font-bold flex items-center justify-between shadow-sm hover:brightness-95 transition-all"
                    >
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[20px]">
                          account_balance_wallet
                        </span>
                        <span>
                          Verifikasi Bukti Transfer DP ({formatRupiah(order.dpAmount)})
                        </span>
                      </div>
                      <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                    </button>

                    {/* Handover Status Dropdown */}
                    <div className="mt-1">
                      <label className="text-[11px] text-on-surface-variant font-semibold block mb-1">
                        Status Serah Terima &amp; Kembalian
                      </label>
                      <div className="relative flex items-center w-full p-2.5 rounded-lg bg-surface-container">
                        <span className="material-symbols-outlined text-primary text-[20px] mr-2">
                          swap_horiz
                        </span>
                        <select
                          value={
                            order.status === 'siap_diambil' ||
                            order.status === 'diserahkan' ||
                            order.status === 'dikembalikan' ||
                            order.status === 'selesai'
                              ? order.status
                              : 'siap_diambil'
                          }
                          onChange={(e) => {
                            const val = e.target.value as OrderStatus;
                            onUpdateOrderStatus(
                              order.id,
                              val,
                              `Status serah terima #${order.id} diperbarui.`
                            );
                          }}
                          className="bg-transparent text-[13px] text-on-surface font-semibold outline-none cursor-pointer w-full appearance-none pr-6"
                        >
                          <option value="siap_diambil">Siap Diambil di Sanggar</option>
                          <option value="diserahkan">Sudah Diserahkan ke Penyewa</option>
                          <option value="dikembalikan">
                            Sudah Dikembalikan (Pengecekan)
                          </option>
                          <option value="selesai">Selesai &amp; Deposit Dikembalikan</option>
                        </select>
                        <span className="material-symbols-outlined text-outline text-[18px] pointer-events-none">
                          expand_more
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Checklist Fisik & Dokumentasi */}
                  <div className="mt-1 bg-surface-container-low rounded-xl p-3.5 flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-primary text-[20px]">
                          inventory
                        </span>
                        <h4 className="text-[14px] text-on-surface font-bold">
                          Dokumentasi &amp; Checklist Aksesoris
                        </h4>
                      </div>
                      <span className="text-[11px] text-primary font-bold tabular-nums">
                        {verifiedCount}/4 Item
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {order.inspectionPhotosBefore.slice(0, 2).map((p, idx) => (
                        <div
                          key={idx}
                          className="aspect-square rounded-lg bg-surface-container-lowest overflow-hidden p-1 shadow-sm relative"
                        >
                          <SafeImage
                            src={p.url}
                            alt={p.label}
                            className="w-full h-full object-cover rounded"
                          />
                          <span className="absolute bottom-1 inset-x-1 py-0.5 rounded bg-surface/90 text-on-surface text-[9px] font-bold text-center">
                            {p.label} ✓
                          </span>
                        </div>
                      ))}

                      <label className="aspect-square rounded-lg bg-surface-container-high flex flex-col items-center justify-center p-2 text-center text-on-surface-variant hover:text-primary transition-colors cursor-pointer">
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => handlePhotoUpload(order.id, e)}
                        />
                        <span className="material-symbols-outlined text-[24px]">add_a_photo</span>
                        <span className="text-[10px] mt-1 font-semibold leading-tight">
                          + Detail Kain
                        </span>
                      </label>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      {checklistLabels.map((label, idx) => (
                        <label
                          key={idx}
                          className="flex items-center gap-2.5 p-2 rounded-lg bg-surface-container-lowest cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={order.checklistVerified[idx] ?? true}
                            onChange={() => onToggleChecklist(order.id, idx)}
                            className="w-4 h-4 rounded accent-primary cursor-pointer"
                          />
                          <span className="text-[12px] text-on-surface font-medium flex-1">
                            {label}
                          </span>
                          <span className="material-symbols-outlined text-tertiary-container text-[18px]">
                            verified
                          </span>
                        </label>
                      ))}
                    </div>

                    {order.specialNote && (
                      <div className="p-2.5 rounded-lg bg-surface-variant text-on-surface flex items-start gap-2">
                        <span className="material-symbols-outlined text-primary text-[18px] shrink-0 mt-0.5">
                          info
                        </span>
                        <p className="text-[12px] leading-snug">
                          <strong>Catatan Khusus:</strong> {order.specialNote}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </section>

        {/* Right Column: Confirmed Rental Schedule Timeline */}
        <section className="lg:col-span-5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[18px] text-on-surface font-bold">
                Jadwal Sewa Terkonfirmasi
              </h2>
              <span className="text-[12px] text-on-surface-variant">
                Periode 18 - 25 Mei 2025
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMatrixModalOpen(true)}
              className="px-3 py-1.5 rounded-full bg-surface-container-low text-primary text-[12px] font-bold flex items-center gap-1 hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-[16px]">calendar_view_week</span>
              <span>Kalender</span>
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {orders
              .filter((o) => o.status !== 'ditolak')
              .map((o) => (
                <div
                  key={o.id}
                  className="p-3.5 rounded-xl bg-surface-container-lowest shadow-sm flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-lg bg-primary-fixed text-on-primary-fixed-variant flex flex-col items-center justify-center font-bold shrink-0">
                      <span className="text-[13px] leading-tight font-extrabold tabular-nums">
                        {o.startDate.slice(8)}-{o.endDate.slice(8)}
                      </span>
                      <span className="text-[10px] uppercase font-semibold">Mei</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="px-1.5 py-0.5 rounded bg-surface-container-high text-on-surface text-[10px] font-bold">
                          Size {o.size}
                        </span>
                        <span className="text-[11px] text-secondary font-bold">
                          {o.quantity} Set
                        </span>
                      </div>
                      <h5 className="text-[14px] text-on-surface font-bold truncate mt-0.5">
                        {o.garmentTitle}
                      </h5>
                      <p className="text-[12px] text-on-surface-variant truncate">
                        Penyewa: {o.customerName}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 px-2 py-1 rounded bg-tertiary-fixed text-on-tertiary-fixed-variant text-[10px] font-bold">
                    {o.status === 'selesai' ? 'Selesai' : 'Aktif'}
                  </span>
                </div>
              ))}

            {/* Capacity Meter */}
            <div className="p-3.5 rounded-xl bg-surface-container flex items-center justify-between gap-2 text-on-surface-variant">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-primary">
                  pie_chart
                </span>
                <span className="text-[12px]">
                  Kapasitas Sanggar Pekan Wisuda: <strong>78% Terisi</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMatrixModalOpen(true)}
                className="text-[12px] font-bold text-primary underline shrink-0"
              >
                Lihat Matriks
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Calendar Matrix Modal */}
      {matrixModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setMatrixModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-surface-container-lowest rounded-2xl p-5 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[17px] font-bold text-on-surface">
                Matriks Ketersediaan Mei 2025
              </h3>
              <button
                type="button"
                onClick={() => setMatrixModalOpen(false)}
                className="w-8 h-8 rounded-full bg-surface-container flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] tabular-nums">
              {['16', '17', '18', '19', '20', '21', '22'].map((day) => {
                const busy = ['18', '19', '20'].includes(day);
                return (
                  <div
                    key={day}
                    className={`p-2.5 rounded-lg flex flex-col items-center gap-1 ${
                      busy
                        ? 'bg-primary text-on-primary font-bold'
                        : 'bg-surface-container-low text-on-surface'
                    }`}
                  >
                    <span>{day} Mei</span>
                    <span className="text-[9px]">{busy ? 'Padat' : 'Aman'}</span>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => {
                setMatrixModalOpen(false);
                onShowToast('Sinkronisasi kalender wisuda Malang Raya diperbarui.', 'event_available');
              }}
              className="w-full py-2.5 rounded-xl bg-primary text-on-primary text-[13px] font-bold"
            >
              Tutup Matriks
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

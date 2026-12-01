import { OrderStatus, RegionKey } from '../types';

export function formatRupiah(amount: number): string {
  return 'Rp' + Math.round(amount).toLocaleString('id-ID');
}

export function formatDateId(isoDate: string): string {
  if (!isoDate) return '-';
  const parsed = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateShort(isoDate: string): string {
  if (!isoDate) return '-';
  const parsed = new Date(isoDate + 'T00:00:00');
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
  });
}

export function calculateDaysBetween(startIso: string, endIso: string): number {
  const start = new Date(startIso + 'T00:00:00');
  const end = new Date(endIso + 'T00:00:00');
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 2;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

export function getRegionLabel(region: RegionKey): string {
  switch (region) {
    case 'kota_malang':
      return 'Kota Malang';
    case 'kota_batu':
      return 'Kota Batu';
    case 'kab_malang':
      return 'Kab. Malang';
    default:
      return 'Malang Raya';
  }
}

export function getOrderStatusMeta(status: OrderStatus): {
  label: string;
  badgeClass: string;
  stepNumber: number;
} {
  switch (status) {
    case 'menunggu_konfirmasi':
      return {
        label: 'Menunggu Konfirmasi',
        badgeClass: 'bg-secondary-fixed text-on-secondary-fixed',
        stepNumber: 1,
      };
    case 'dikonfirmasi_menunggu_dp':
      return {
        label: 'Dikonfirmasi Vendor',
        badgeClass: 'bg-[#E3F2FD] text-[#0D47A1]',
        stepNumber: 2,
      };
    case 'verifikasi_dp':
      return {
        label: 'Perlu Verifikasi DP',
        badgeClass: 'bg-primary-fixed text-on-primary-fixed-variant',
        stepNumber: 3,
      };
    case 'siap_diambil':
      return {
        label: 'Siap Serah Terima',
        badgeClass: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
        stepNumber: 4,
      };
    case 'diserahkan':
      return {
        label: 'Sedang Disewa',
        badgeClass: 'bg-tertiary-fixed text-on-tertiary-fixed',
        stepNumber: 4,
      };
    case 'dikembalikan':
      return {
        label: 'Pengecekan Pengembalian',
        badgeClass: 'bg-secondary-container text-on-secondary-container',
        stepNumber: 5,
      };
    case 'selesai':
      return {
        label: 'Selesai (Deposit Kembali)',
        badgeClass: 'bg-tertiary-fixed-dim text-on-tertiary-fixed',
        stepNumber: 6,
      };
    case 'ditolak':
      return {
        label: 'Dibatalkan / Ditolak',
        badgeClass: 'bg-error-container text-on-error-container',
        stepNumber: 1,
      };
  }
}

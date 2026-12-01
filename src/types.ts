export type UserRole = 'consumer' | 'vendor';

export type RegionKey = 'all' | 'kota_malang' | 'kota_batu' | 'kab_malang';

export type OrderStatus =
  | 'menunggu_konfirmasi'
  | 'dikonfirmasi_menunggu_dp'
  | 'verifikasi_dp'
  | 'siap_diambil'
  | 'diserahkan'
  | 'dikembalikan'
  | 'selesai'
  | 'ditolak';

export type ReceiveMethod = 'pickup' | 'ojol';
export type ReturnMethod = 'pickup' | 'ojol';

export type SizeKey = 'S' | 'M' | 'L' | 'XL' | 'XXL' | 'All Size';

export interface SizeStock {
  size: SizeKey;
  stock: number;
}

export interface Garment {
  id: string;
  title: string;
  category: string;
  categorySlug: string;
  vendorName: string;
  vendorDistrict: string;
  region: Exclude<RegionKey, 'all'>;
  pricePerDay: number;
  depositAmount: number;
  rating: number;
  reviewCount: number;
  rentCount: number;
  images: string[];
  sizes: SizeStock[];
  description: string;
  occasions: string[];
  checklist: { title: string; subtitle: string }[];
  isPopular?: boolean;
  isFeatured?: boolean;
  statusNote?: string;
  distanceKm: string;
  isCleaned: boolean;
}

export interface BookingDraft {
  garmentId: string;
  selectedSize: SizeKey;
  quantity: number;
  startDate: string;
  endDate: string;
  receiveMethod: ReceiveMethod;
  returnMethod: ReturnMethod;
}

export interface Order {
  id: string;
  createdAtLabel: string;
  customerName: string;
  customerSubtitle: string;
  customerPhone: string;
  garmentId: string;
  garmentTitle: string;
  garmentCategory: string;
  garmentImage: string;
  vendorName: string;
  vendorLocation: string;
  size: SizeKey;
  quantity: number;
  startDate: string;
  endDate: string;
  durationDays: number;
  pricePerDay: number;
  rentalSubtotal: number;
  depositAmount: number;
  totalAmount: number;
  dpAmount: number;
  receiveMethod: ReceiveMethod;
  returnMethod: ReturnMethod;
  status: OrderStatus;
  paymentProofName?: string;
  specialNote?: string;
  checklistVerified: boolean[];
  inspectionPhotosBefore: { label: string; url: string }[];
  inspectionPhotosAfter: { label: string; url: string }[];
}

export interface UserProfile {
  isAuthenticated: boolean;
  name: string;
  contact: string;
  role: UserRole;
  businessName?: string;
  region?: RegionKey;
  address?: string;
  avatarUrl: string;
}

export interface StoreSettings {
  storeName: string;
  district: string;
  isOpen: boolean;
  identityGuarantee: string;
  minDpPercent: string;
  depositLabel: string;
}

export type ActiveTab = 'beranda' | 'koleksi' | 'pesanan' | 'vendor-hub' | 'akun';

export type StackScreen =
  | { type: 'none' }
  | { type: 'detail'; garmentId: string }
  | { type: 'booking'; garmentId: string; size?: SizeKey }
  | { type: 'payment'; draft: BookingDraft }
  | { type: 'order-detail'; orderId: string }
  | { type: 'auth' };

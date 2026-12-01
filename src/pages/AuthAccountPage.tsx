import React, { useState } from 'react';
import { BRAND_ASSETS } from '../data/mockData';
import { Garment, RegionKey, UserProfile, UserRole } from '../types';
import { formatRupiah } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface AuthAccountPageProps {
  user: UserProfile;
  garments: Garment[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  onOpenGarment: (id: string) => void;
  onLoginOrRegister: (profile: UserProfile) => void;
  onSwitchRole: (role: UserRole) => void;
  onSignOut: () => void;
  onShowToast: (msg: string, icon?: string) => void;
}

export const AuthAccountPage: React.FC<AuthAccountPageProps> = ({
  user,
  garments,
  favorites,
  onToggleFavorite,
  onOpenGarment,
  onLoginOrRegister,
  onSwitchRole,
  onSignOut,
  onShowToast,
}) => {
  const [showAuthScreen, setShowAuthScreen] = useState(!user.isAuthenticated);
  const [authMode, setAuthMode] = useState<'register' | 'login'>('register');
  const [role, setRole] = useState<UserRole>(user.role || 'consumer');
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [businessName, setBusinessName] = useState('');
  const [vendorRegion, setVendorRegion] = useState<RegionKey>('kota_malang');
  const [address, setAddress] = useState('');

  const favoriteItems = garments.filter((g) => favorites.includes(g.id));

  const handleSubmitAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const displayName =
      name.trim() || (role === 'vendor' ? 'Sanggar Ken Dedes' : 'Rina Kusuma Dewi');
    onLoginOrRegister({
      isAuthenticated: true,
      name: displayName,
      contact: contact.trim() || '081234567890',
      role,
      businessName: businessName.trim() || 'Sanggar Busana Ken Dedes',
      region: vendorRegion,
      address: address.trim() || 'Jl. Ijen No. 42, Klojen, Kota Malang',
      avatarUrl: BRAND_ASSETS.userAvatar,
    });
    setShowAuthScreen(false);
    onShowToast(
      `${authMode === 'register' ? 'Pendaftaran' : 'Masuk'} berhasil sebagai ${
        role === 'vendor' ? 'Vendor Sanggar' : 'Konsumen'
      }!`,
      'verified_user'
    );
  };

  if (!showAuthScreen && user.isAuthenticated) {
    return (
      <div className="flex flex-col w-full px-4 md:px-6 pt-4 pb-12 gap-5 max-w-4xl mx-auto">
        {/* Signed-in Profile Card */}
        <section className="relative overflow-hidden rounded-2xl bg-primary text-on-primary p-5 md:p-6 shadow-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-full ring-2 ring-secondary-container overflow-hidden shrink-0 bg-surface-container">
                <SafeImage
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-secondary-fixed">
                  {user.role === 'vendor' ? 'Akun Mitra Sanggar' : 'Akun Konsumen Terverifikasi'}
                </span>
                <h1 className="text-[20px] font-extrabold">{user.name}</h1>
                <p className="text-[13px] text-primary-fixed">{user.contact} • Malang Raya</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAuthScreen(true)}
                className="px-4 py-2 rounded-xl bg-surface-container-lowest/15 hover:bg-surface-container-lowest/25 text-on-primary text-[12px] font-semibold"
              >
                Lihat Layar Masuk / Daftar
              </button>
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  setShowAuthScreen(true);
                }}
                className="px-4 py-2 rounded-xl bg-secondary-container text-on-secondary-container text-[12px] font-bold"
              >
                Keluar
              </button>
            </div>
          </div>
        </section>

        {/* Role Switcher Card */}
        <section className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-on-surface">Peran Aktif RentaAdat</h2>
            <span className="text-[11px] text-primary font-semibold">
              Ganti kapan saja untuk demo alur
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onSwitchRole('consumer')}
              className={`p-3.5 rounded-xl flex items-start gap-3 text-left transition-all ${
                user.role === 'consumer'
                  ? 'bg-primary/5 ring-2 ring-primary'
                  : 'bg-surface-container-low hover:bg-surface-container'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined material-symbols-filled text-primary">
                  face
                </span>
              </div>
              <div className="flex-1">
                <p className="text-[14px] font-bold text-on-surface">Konsumen (Penyewa)</p>
                <p className="text-[12px] text-on-surface-variant mt-0.5">
                  Jelajah katalog sanggar, bandingkan harga, dan lacak status sewa.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => onSwitchRole('vendor')}
              className={`p-3.5 rounded-xl flex items-start gap-3 text-left transition-all ${
                user.role === 'vendor'
                  ? 'bg-secondary-fixed/40 ring-2 ring-secondary'
                  : 'bg-surface-container-low hover:bg-surface-container'
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-secondary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined material-symbols-filled text-secondary">
                  storefront
                </span>
              </div>
              <div className="flex-1">
                <p className="text-[14px] font-bold text-on-surface">Vendor (Pemilik Sanggar)</p>
                <p className="text-[12px] text-on-surface-variant mt-0.5">
                  Kelola pesanan masuk, verifikasi bukti DP, dan atur stok katalog.
                </p>
              </div>
            </button>
          </div>
        </section>

        {/* Saved Favorites */}
        <section className="bg-surface-container-lowest rounded-2xl p-4 shadow-sm flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-bold text-on-surface">
              Koleksi Favorit Saya ({favoriteItems.length})
            </h2>
          </div>

          {favoriteItems.length === 0 ? (
            <p className="text-[13px] text-on-surface-variant py-4 text-center">
              Belum ada pakaian favorit. Tekan ikon hati pada katalog untuk menyimpannya di sini.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {favoriteItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onOpenGarment(item.id)}
                  className="p-2.5 rounded-xl bg-surface-container-low flex items-center gap-3 cursor-pointer hover:bg-surface-container transition-colors"
                >
                  <div className="w-16 h-20 rounded-lg overflow-hidden shrink-0 bg-surface-container">
                    <SafeImage
                      src={item.images[0]}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[14px] font-bold text-on-surface truncate">
                      {item.title}
                    </h3>
                    <p className="text-[12px] text-on-surface-variant truncate">
                      {item.vendorName}
                    </p>
                    <p className="text-[14px] font-bold text-primary mt-1 tabular-nums">
                      {formatRupiah(item.pricePerDay)}/hari
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Hapus dari favorit"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(item.id);
                    }}
                    className="w-9 h-9 rounded-full bg-surface-container-lowest flex items-center justify-center text-primary shrink-0"
                  >
                    <span className="material-symbols-outlined material-symbols-filled text-[18px]">
                      favorite
                    </span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    );
  }

  // Exact Stitch Auth Screen: Daftar___Masuk_RentaAdat.html
  return (
    <div className="flex flex-col w-full pb-10">
      {/* Visual Brand Banner with Heritage Framing */}
      <div className="relative w-full overflow-hidden bg-primary px-4 py-8 rounded-b-3xl shadow-md">
        <div className="absolute inset-0 opacity-10 pointer-events-none flex flex-wrap gap-4 -rotate-12 scale-125">
          <svg className="w-full h-full text-secondary-fixed" fill="currentColor" viewBox="0 0 100 100">
            <pattern id="kawung-motif" width="20" height="20" patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="18" cy="2" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="2" cy="18" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="18" cy="18" r="6" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <circle cx="10" cy="10" r="2.5" fill="currentColor" />
            </pattern>
            <rect width="100" height="100" fill="url(#kawung-motif)" />
          </svg>
        </div>
        <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-secondary/30 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col items-center text-center z-10">
          <div className="bg-surface-container-lowest px-4 py-2 rounded-2xl shadow-md mb-3 flex items-center justify-center">
            <SafeImage
              src={BRAND_ASSETS.logo}
              alt="RentaAdat Logo"
              className="h-9 w-auto object-contain"
            />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary-container/80 text-secondary-fixed mb-2">
            <span className="material-symbols-outlined material-symbols-filled text-xs">stars</span>
            <span className="text-[10px] font-bold uppercase tracking-wider">
              Malang Raya Heritage
            </span>
          </div>
          <h1 className="text-[24px] font-bold text-on-primary">RentaAdat</h1>
          <p className="text-[13px] text-primary-fixed mt-1 max-w-xs leading-snug">
            Platform Sewa Pakaian Adat Terpercaya Se-Kota Malang, Batu, &amp; Kabupaten
          </p>
        </div>
      </div>

      {/* Content Container */}
      <div className="px-4 -mt-4 z-20 flex flex-col gap-5 max-w-lg mx-auto w-full">
        {/* Segmented Tab Control */}
        <div className="w-full bg-surface-container-high p-1 rounded-xl flex items-center shadow-sm">
          <button
            type="button"
            onClick={() => setAuthMode('login')}
            className={`w-1/2 py-2.5 rounded-lg text-center text-[14px] font-semibold transition-all duration-200 ${
              authMode === 'login'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant'
            }`}
          >
            Masuk
          </button>
          <button
            type="button"
            onClick={() => setAuthMode('register')}
            className={`w-1/2 py-2.5 rounded-lg text-center text-[14px] font-semibold transition-all duration-200 ${
              authMode === 'register'
                ? 'bg-primary text-on-primary shadow-sm'
                : 'text-on-surface-variant'
            }`}
          >
            Daftar
          </button>
        </div>

        {/* Main Card Body */}
        <div className="w-full bg-surface-container-lowest rounded-2xl p-5 shadow-sm flex flex-col gap-5">
          {/* Role Selection */}
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-semibold text-on-surface">
                Pilih Peran Akun Anda
              </label>
              <span className="text-[10px] font-bold text-primary flex items-center gap-0.5">
                <span className="material-symbols-outlined text-xs">verified_user</span>
                Hak Akses Khusus
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <button
                type="button"
                onClick={() => setRole('consumer')}
                className={`relative p-3.5 rounded-xl transition-all duration-200 flex items-start gap-3 shadow-sm text-left ${
                  role === 'consumer'
                    ? 'bg-surface-container-low ring-1 ring-primary/30'
                    : 'bg-surface-container-lowest opacity-85'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-primary-fixed flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined material-symbols-filled text-primary">
                    face
                  </span>
                </div>
                <div className="flex flex-col flex-1 min-w-0 pr-2">
                  <span className="text-[15px] text-on-surface font-semibold">
                    Konsumen (Penyewa)
                  </span>
                  <p className="text-[12px] text-on-surface-variant mt-0.5 line-clamp-2">
                    Sewa busana adat untuk wisuda, resepsi pernikahan, karnaval, dan pentas budaya.
                  </p>
                </div>
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 self-center ${
                    role === 'consumer' ? 'bg-primary' : 'bg-surface-container-high'
                  }`}
                >
                  {role === 'consumer' && <div className="w-2 h-2 rounded-full bg-on-primary" />}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole('vendor')}
                className={`relative p-3.5 rounded-xl transition-all duration-200 flex items-start gap-3 shadow-sm text-left ${
                  role === 'vendor'
                    ? 'bg-secondary-fixed/30 ring-1 ring-secondary/40'
                    : 'bg-surface-container-lowest opacity-85'
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-secondary-fixed flex items-center justify-center shrink-0 mt-0.5">
                  <span className="material-symbols-outlined material-symbols-filled text-secondary">
                    storefront
                  </span>
                </div>
                <div className="flex flex-col flex-1 min-w-0 pr-2">
                  <span className="text-[15px] text-on-surface font-semibold">
                    Vendor (Pemilik Sewa)
                  </span>
                  <p className="text-[12px] text-on-surface-variant mt-0.5 line-clamp-2">
                    Buka sanggar sewa, atur katalog busana daerah, dan kelola booking se-Malang
                    Raya.
                  </p>
                </div>
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 self-center ${
                    role === 'vendor' ? 'bg-secondary' : 'bg-surface-container-high'
                  }`}
                >
                  {role === 'vendor' && <div className="w-2 h-2 rounded-full bg-on-secondary" />}
                </div>
              </button>
            </div>
          </div>

          {/* Auth Form */}
          <form className="flex flex-col gap-4 mt-1" onSubmit={handleSubmitAuth}>
            {authMode === 'register' && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-on-surface flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm text-on-surface-variant">
                    person
                  </span>
                  <span>Nama Lengkap</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="cth. Siti Nurhaliza atau Sanggar Malang"
                  className="w-full px-3.5 py-3 rounded-xl bg-surface-container text-on-surface text-[14px] focus:outline-none focus:bg-surface-container-low"
                />
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label className="text-[12px] font-semibold text-on-surface flex items-center gap-1">
                <span className="material-symbols-outlined text-sm text-on-surface-variant">
                  contact_phone
                </span>
                Nomor WhatsApp / Email Aktif
              </label>
              <input
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                required
                placeholder="cth. 08123456789 atau email@domain.id"
                className="w-full px-3.5 py-3 rounded-xl bg-surface-container text-on-surface text-[14px] focus:outline-none focus:bg-surface-container-low"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[12px] font-semibold text-on-surface flex items-center gap-1">
                  <span className="material-symbols-outlined text-sm text-on-surface-variant">
                    lock
                  </span>
                  Kata Sandi
                </label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    onClick={() =>
                      onShowToast('Tautan atur ulang sandi dikirim ke WhatsApp/Email Anda.', 'lock_reset')
                    }
                    className="text-[11px] font-bold text-primary hover:underline"
                  >
                    Lupa sandi?
                  </button>
                )}
              </div>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Minimal 8 karakter terproteksi"
                  className="w-full pl-3.5 pr-11 py-3 rounded-xl bg-surface-container text-on-surface text-[14px] focus:outline-none focus:bg-surface-container-low"
                />
                <button
                  type="button"
                  aria-label="Tampilkan sandi"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 text-on-surface-variant hover:text-on-surface p-1"
                >
                  <span className="material-symbols-outlined text-lg leading-none">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {authMode === 'register' && role === 'vendor' && (
              <div className="flex flex-col gap-3 pt-2">
                <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-secondary-fixed/50">
                  <div className="flex items-center gap-1.5 text-secondary">
                    <span className="material-symbols-outlined material-symbols-filled text-base">
                      verified
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wide">
                      Profil Toko &amp; Sanggar Malang
                    </span>
                  </div>
                  <span className="text-[10px] font-bold bg-secondary text-on-secondary px-2 py-0.5 rounded-full">
                    Khusus Vendor
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-on-surface">
                    Nama Usaha / Sanggar Rias
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="cth. Sanggar Busana Ken Dedes Malang"
                    className="w-full px-3.5 py-3 rounded-xl bg-surface-container text-on-surface text-[14px] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-on-surface">
                    Wilayah Operasional Malang Raya
                  </label>
                  <div className="relative">
                    <select
                      value={vendorRegion}
                      onChange={(e) => setVendorRegion(e.target.value as RegionKey)}
                      className="w-full px-3.5 py-3 rounded-xl bg-surface-container text-on-surface text-[14px] appearance-none focus:outline-none pr-10"
                    >
                      <option value="kota_malang">
                        Kota Malang (Klojen, Lowokwaru, Blimbing, Sukun)
                      </option>
                      <option value="kota_batu">Kota Batu (Bumiaji, Junrejo, Batu)</option>
                      <option value="kab_malang">
                        Kabupaten Malang (Singosari, Kepanjen, Lawang)
                      </option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3.5 top-3.5 text-on-surface-variant pointer-events-none">
                      expand_more
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-on-surface">
                    Alamat Lengkap &amp; Titik Fitting
                  </label>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="cth. Jl. Soekarno Hatta No. 45, Mojolangu, Kec. Lowokwaru"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container text-on-surface text-[14px] focus:outline-none resize-none"
                  />
                </div>
              </div>
            )}

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-surface-container-high mt-1">
              <span className="material-symbols-outlined text-secondary text-lg shrink-0 mt-0.5">
                info
              </span>
              <p className="text-[12px] text-on-surface-variant leading-snug">
                {role === 'consumer' ? (
                  <>
                    Sebagai <span className="font-semibold text-on-surface">Konsumen</span>, Anda
                    mendapatkan akses sewa langsung dari puluhan sanggar, garansi kebersihan
                    pakaian, dan jadwal fitting fleksibel.
                  </>
                ) : (
                  <>
                    Sebagai <span className="font-semibold text-on-surface">Vendor</span>, Anda
                    memiliki akses Dasbor Mitra, katalog inventaris busana, pencatatan pesanan,
                    dan penarikan deposit sewa.
                  </>
                )}
              </p>
            </div>

            <button
              type="submit"
              className="w-full mt-1 py-3.5 rounded-xl bg-primary text-secondary-fixed flex items-center justify-center gap-2 shadow-md hover:bg-primary-container active:scale-[0.99] transition-all"
            >
              <span className="text-[15px] font-bold tracking-wide">
                {authMode === 'register' ? 'Daftar Akun Sekarang' : 'Masuk ke Akun'}
              </span>
              <span className="material-symbols-outlined material-symbols-filled text-secondary-fixed text-lg">
                auto_awesome
              </span>
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex items-center justify-center py-2">
            <div className="w-full h-px bg-surface-variant" />
            <span className="absolute px-3 bg-surface-container-lowest text-[12px] text-on-surface-variant">
              atau masuk lebih cepat dengan
            </span>
          </div>

          {/* Quick SSO Buttons */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                onLoginOrRegister({
                  ...user,
                  isAuthenticated: true,
                  role,
                });
                setShowAuthScreen(false);
                onShowToast(`Masuk cepat via Google sebagai ${role.toUpperCase()} berhasil.`);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-surface-container flex items-center justify-center gap-2 hover:bg-surface-container-high transition-colors"
            >
              <span className="text-[12px] font-bold text-primary">G</span>
              <span className="text-[12px] font-semibold text-on-surface">Google</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onLoginOrRegister({
                  ...user,
                  isAuthenticated: true,
                  role,
                });
                setShowAuthScreen(false);
                onShowToast(`Verifikasi OTP WhatsApp sebagai ${role.toUpperCase()} berhasil.`);
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-surface-container flex items-center justify-center gap-2 hover:bg-surface-container-high transition-colors"
            >
              <span className="material-symbols-outlined material-symbols-filled text-tertiary text-lg">
                chat
              </span>
              <span className="text-[12px] font-semibold text-on-surface">WhatsApp</span>
            </button>
          </div>

          <div className="flex flex-col items-center gap-2 text-center pt-1">
            <p className="text-[13px] text-on-surface">
              <span>
                {authMode === 'register'
                  ? 'Sudah punya akun RentaAdat?'
                  : 'Belum memiliki akun?'}
              </span>
              <button
                type="button"
                onClick={() =>
                  setAuthMode((m) => (m === 'register' ? 'login' : 'register'))
                }
                className="text-[14px] text-primary font-bold hover:underline ml-1"
              >
                {authMode === 'register' ? 'Masuk di sini' : 'Daftar baru'}
              </button>
            </p>
            {user.isAuthenticated && (
              <button
                type="button"
                onClick={() => setShowAuthScreen(false)}
                className="text-[12px] text-on-surface-variant underline"
              >
                Kembali ke Profil Saya
              </button>
            )}
          </div>
        </div>

        {/* Festive Heritage Trust Strip */}
        <div className="flex items-center justify-center gap-4 py-3 px-4 rounded-xl bg-surface-container text-on-surface-variant flex-wrap">
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined material-symbols-filled text-secondary text-sm">
              dry_cleaning
            </span>
            <span className="text-[11px] font-bold">Dry-Clean Higienis</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-outline-variant" />
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined material-symbols-filled text-secondary text-sm">
              security
            </span>
            <span className="text-[11px] font-bold">Deposit Terjamin</span>
          </div>
          <div className="w-1 h-1 rounded-full bg-outline-variant" />
          <div className="flex items-center gap-1">
            <span className="material-symbols-outlined material-symbols-filled text-secondary text-sm">
              map
            </span>
            <span className="text-[11px] font-bold">Malang Raya Area</span>
          </div>
        </div>
      </div>
    </div>
  );
};

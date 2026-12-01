import React from 'react';
import { CATEGORIES } from '../data/mockData';
import { Garment, RegionKey } from '../types';
import { formatRupiah, getRegionLabel } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  garments: Garment[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedRegion: RegionKey;
  onNavigateToCatalog: () => void;
  onOpenGarment: (id: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  garments,
  favorites,
  onToggleFavorite,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  selectedRegion,
  onNavigateToCatalog,
  onOpenGarment,
}) => {
  const filteredGarments = garments.filter((item) => {
    const matchesRegion = selectedRegion === 'all' || item.region === selectedRegion;
    const matchesCategory =
      selectedCategory === 'all' || item.categorySlug === selectedCategory;
    const matchesQuery =
      !searchQuery.trim() ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.vendorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRegion && matchesCategory && matchesQuery;
  });

  const popularList =
    filteredGarments.length > 0 ? filteredGarments.slice(0, 4) : garments.slice(0, 4);

  const areaBadgeText =
    selectedRegion === 'all'
      ? 'Malang Raya (Batu, Kota & Kab. Malang)'
      : `${getRegionLabel(selectedRegion)} • Malang Raya`;

  return (
    <div className="flex flex-col w-full pb-8">
      {/* Search & Sub-Location Header Area */}
      <section className="px-4 md:px-6 pt-3 pb-2 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed text-[11px] font-bold shadow-sm">
            <span className="material-symbols-outlined text-[14px]">near_me</span>
            <span>{areaBadgeText}</span>
          </div>
          <span className="text-[12px] text-outline flex items-center gap-1">
            <span className="material-symbols-outlined text-[15px] text-tertiary-container">
              verified
            </span>
            42 Sanggar Aktif
          </span>
        </div>

        {/* Search Input & Quick Filter Trigger */}
        <div className="flex items-center gap-2">
          <form
            className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 bg-surface-container-lowest rounded-xl shadow-[0_2px_8px_-2px_rgba(107,1,25,0.06)] focus-within:shadow-[0_4px_12px_rgba(107,1,25,0.12)] transition-shadow"
            onSubmit={(e) => {
              e.preventDefault();
              onNavigateToCatalog();
            }}
          >
            <span className="material-symbols-outlined text-outline text-[20px]">search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari kebaya, beskap, adat Bali, Jawa..."
              className="w-full bg-transparent text-[14px] text-on-surface placeholder:text-outline focus:outline-none min-w-0"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Hapus pencarian"
                onClick={() => onSearchChange('')}
                className="text-outline hover:text-primary p-0.5"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            )}
          </form>
          <button
            type="button"
            aria-label="Filter Pencarian"
            onClick={onNavigateToCatalog}
            className="w-11 h-11 shrink-0 flex items-center justify-center rounded-xl bg-primary text-on-primary shadow-sm hover:bg-primary-container active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[20px]">tune</span>
          </button>
        </div>
      </section>

      {/* Hero Banner Card with Kawung Motifs */}
      <section className="px-4 md:px-6 my-2">
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary via-primary-container to-primary text-on-primary p-5 md:p-8 shadow-lg">
          {/* Decorative Kawung Motif Overlay SVG */}
          <div className="absolute -right-6 -bottom-6 w-40 h-40 md:w-56 md:h-56 opacity-15 pointer-events-none text-secondary-container">
            <svg className="w-full h-full" fill="currentColor" viewBox="0 0 100 100">
              <circle cx="25" cy="25" r="20" />
              <circle cx="75" cy="25" r="20" />
              <circle cx="25" cy="75" r="20" />
              <circle cx="75" cy="75" r="20" />
              <circle cx="50" cy="50" r="10" />
            </svg>
          </div>
          <div className="relative z-10 flex flex-col items-start gap-2 max-w-md">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-secondary-container/20 text-secondary-fixed text-[11px] font-bold backdrop-blur-sm">
              <span className="material-symbols-outlined text-[13px]">stars</span>
              Pasar Budaya Nusantara
            </span>
            <h1 className="text-[24px] md:text-[32px] font-bold leading-tight text-surface-bright">
              Sewa Pakaian Adat Tanpa Ribet
            </h1>
            <p className="text-[13px] md:text-[15px] text-surface-variant/90 leading-snug">
              Bandingkan koleksi dari puluhan sanggar &amp; vendor di Malang Raya dalam satu
              tempat.
            </p>
            <button
              type="button"
              onClick={onNavigateToCatalog}
              className="mt-2.5 px-4 py-2.5 rounded-xl bg-secondary-container text-on-secondary-container text-[14px] font-bold shadow-md hover:brightness-105 active:scale-95 transition-all flex items-center gap-1.5"
            >
              <span>Lihat Semua Koleksi</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      {/* Horizontal Scrollable Category Chips */}
      <section className="mt-3">
        <div className="flex items-center gap-2 overflow-x-auto px-4 md:px-6 no-scrollbar py-1 scroll-smooth">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(cat.id)}
                className={`shrink-0 px-4 py-2 rounded-full text-[12px] font-semibold shadow-sm transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Section: Cara Sewa (4 Langkah Praktis) */}
      <section className="px-4 md:px-6 mt-6">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-[18px] font-semibold text-primary">Cara Sewa Praktis</h2>
            <p className="text-[12px] text-on-surface-variant">
              Langkah mudah tampil memukau berbusana adat
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[10px] font-bold">
            4 Langkah
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 md:gap-3">
          {[
            {
              step: '1',
              icon: 'checkroom',
              title: 'Pilih Pakaian',
              desc: 'Temukan adat impian & cek ketersediaan tanggalmu.',
            },
            {
              step: '2',
              icon: 'calendar_month',
              title: 'Ajukan Pesanan',
              desc: 'Pilih tanggal & ambil langsung atau kirim ojol.',
            },
            {
              step: '3',
              icon: 'storefront',
              title: 'Konfirmasi Vendor',
              desc: 'Sanggar menyetujui ketersediaan & verifikasi jaminan.',
            },
            {
              step: '4',
              icon: 'moped',
              title: 'Ambil / Kirim Ojol',
              desc: 'Fitting di sanggar atau kirim langsung ke tempatmu!',
            },
          ].map((item) => (
            <div
              key={item.step}
              className="bg-surface-container-lowest p-3.5 rounded-xl shadow-sm flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="w-6 h-6 rounded-full bg-primary text-on-primary text-[11px] font-bold flex items-center justify-center">
                  {item.step}
                </span>
                <span className="material-symbols-outlined text-primary text-[22px]">
                  {item.icon}
                </span>
              </div>
              <div>
                <h3 className="text-[15px] font-semibold text-on-surface leading-tight">
                  {item.title}
                </h3>
                <p className="text-[12px] text-on-surface-variant mt-1 leading-snug">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section: Koleksi Terpopuler */}
      <section className="px-4 md:px-6 mt-6">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h2 className="text-[18px] font-semibold text-primary">Koleksi Terpopuler</h2>
            <p className="text-[12px] text-on-surface-variant">
              Pilihan favorit sewa untuk wisuda &amp; hajatan
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateToCatalog}
            className="text-primary text-[12px] font-semibold flex items-center gap-0.5 hover:underline"
          >
            <span>Semua</span>
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {popularList.map((item) => {
            const isFav = favorites.includes(item.id);
            const totalStock = item.sizes.reduce((acc, s) => acc + s.stock, 0);
            const isLow = item.statusNote === 'Stok Terbatas' || (totalStock > 0 && totalStock <= 3);

            return (
              <div
                key={item.id}
                onClick={() => onOpenGarment(item.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenGarment(item.id);
                  }
                }}
                className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden flex flex-col cursor-pointer group hover:shadow-md transition-shadow text-left"
              >
                <div className="relative w-full aspect-[4/5] bg-surface-container overflow-hidden">
                  <SafeImage
                    src={item.images[0]}
                    alt={item.title}
                    fallbackLabel={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span
                    className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold shadow-sm ${
                      totalStock === 0
                        ? 'bg-surface-container-highest text-on-surface-variant'
                        : isLow
                        ? 'bg-secondary-fixed text-on-secondary-fixed'
                        : 'bg-tertiary-fixed text-on-tertiary-fixed'
                    }`}
                  >
                    {totalStock === 0
                      ? 'Stok Habis'
                      : isLow
                      ? 'Stok Terbatas'
                      : 'Tersedia'}
                  </span>
                  <button
                    type="button"
                    aria-label="Favorit"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(item.id);
                    }}
                    className={`absolute top-2 right-2 w-8 h-8 rounded-full bg-surface-container-lowest/85 backdrop-blur-sm flex items-center justify-center active:scale-90 transition-transform ${
                      isFav ? 'text-primary' : 'text-outline hover:text-primary'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[16px] ${
                        isFav ? 'material-symbols-filled' : ''
                      }`}
                    >
                      favorite
                    </span>
                  </button>
                </div>

                <div className="p-3 flex flex-col flex-1 justify-between gap-1.5">
                  <div>
                    <div className="flex items-center gap-1 text-[11px] text-secondary">
                      <span className="material-symbols-outlined material-symbols-filled text-[14px]">
                        star
                      </span>
                      <span className="font-bold text-on-surface tabular-nums">
                        {item.rating.toFixed(1)}
                      </span>
                      <span className="text-outline font-normal tabular-nums">
                        ({item.reviewCount})
                      </span>
                    </div>
                    <h3 className="text-[14px] md:text-[15px] font-semibold text-on-surface line-clamp-2 mt-0.5 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[12px] text-on-surface-variant truncate mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px] text-outline shrink-0">
                        store
                      </span>
                      <span className="truncate">
                        {item.vendorName} • {item.vendorDistrict.split(',')[0]}
                      </span>
                    </p>
                  </div>
                  <div className="pt-1.5">
                    <p className="text-[17px] font-bold text-primary tabular-nums">
                      {formatRupiah(item.pricePerDay)}
                      <span className="text-[12px] text-outline font-normal"> /hari</span>
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section: Kenapa RentaAdat? (Trust Badges) */}
      <section className="px-4 md:px-6 mt-6 mb-2">
        <div className="bg-surface-container-low rounded-xl p-4 md:p-5 shadow-sm flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[24px]">
              verified_user
            </span>
            <h2 className="text-[18px] font-semibold text-on-surface">Kenapa RentaAdat?</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
            <div className="flex items-start gap-3 bg-surface-container-lowest p-3 rounded-lg shadow-sm">
              <div className="w-8 h-8 rounded-full bg-tertiary-fixed text-on-tertiary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]">lock_clock</span>
              </div>
              <div className="min-w-0">
                <h3 className="text-[14px] font-semibold text-on-surface">
                  Jaminan Deposit Aman
                </h3>
                <p className="text-[12px] text-on-surface-variant mt-0.5 leading-tight">
                  Uang deposit sewa tersimpan aman dan otomatis dikembalikan saat busana selesai
                  dicek.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-surface-container-lowest p-3 rounded-lg shadow-sm">
              <div className="w-8 h-8 rounded-full bg-secondary-fixed text-on-secondary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]">
                  workspace_premium
                </span>
              </div>
              <div className="min-w-0">
                <h3 className="text-[14px] font-semibold text-on-surface">
                  Kemitraan Sanggar Terverifikasi
                </h3>
                <p className="text-[12px] text-on-surface-variant mt-0.5 leading-tight">
                  Setiap pakaian adat berasal dari sanggar tepercaya dengan garansi higienis,
                  bersih, dan wangi siap pakai.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-surface-container-lowest p-3 rounded-lg shadow-sm">
              <div className="w-8 h-8 rounded-full bg-primary-fixed text-on-primary-fixed flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]">local_shipping</span>
              </div>
              <div className="min-w-0">
                <h3 className="text-[14px] font-semibold text-on-surface">
                  Antar Jemput Ojol se-Malang Raya
                </h3>
                <p className="text-[12px] text-on-surface-variant mt-0.5 leading-tight">
                  Mendukung pengiriman instan langsung ke venue acara di Klojen, Sukun,
                  Lowokwaru, hingga Kota Batu.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

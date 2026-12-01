import React, { useMemo, useState } from 'react';
import { CATEGORIES } from '../data/mockData';
import { Garment, RegionKey } from '../types';
import { formatRupiah, getRegionLabel } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface CatalogPageProps {
  garments: Garment[];
  favorites: string[];
  onToggleFavorite: (id: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  selectedRegion: RegionKey;
  onSelectRegion: (region: RegionKey) => void;
  onOpenGarment: (id: string) => void;
  onQuickBook: (id: string) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

type SortKey = 'price_asc' | 'price_desc' | 'rating_desc' | 'popular_desc';

export const CatalogPage: React.FC<CatalogPageProps> = ({
  garments,
  favorites,
  onToggleFavorite,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onSelectCategory,
  selectedRegion,
  onSelectRegion,
  onOpenGarment,
  onQuickBook,
  onShowToast,
}) => {
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [maxPrice, setMaxPrice] = useState(300000);
  const [sortBy, setSortBy] = useState<SortKey>('price_asc');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareModalOpen, setCompareModalOpen] = useState(false);
  const [simEmptyPreview, setSimEmptyPreview] = useState(false);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = garments.filter((item) => {
      const matchRegion = selectedRegion === 'all' || item.region === selectedRegion;
      const matchCat =
        selectedCategory === 'all' || item.categorySlug === selectedCategory;
      const matchPrice = item.pricePerDay <= maxPrice;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.vendorName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.vendorDistrict.toLowerCase().includes(q);
      return matchRegion && matchCat && matchPrice && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return a.pricePerDay - b.pricePerDay;
      if (sortBy === 'price_desc') return b.pricePerDay - a.pricePerDay;
      if (sortBy === 'rating_desc') return b.rating - a.rating;
      return b.rentCount - a.rentCount;
    });
  }, [garments, searchQuery, selectedCategory, selectedRegion, maxPrice, sortBy]);

  const sortLabelMap: Record<SortKey, string> = {
    price_asc: 'Harga Terendah',
    price_desc: 'Harga Tertinggi',
    rating_desc: 'Rating Tertinggi',
    popular_desc: 'Paling Banyak Disewa',
  };

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) {
        onShowToast('Maksimal 3 busana untuk dibandingkan sekaligus', 'info');
        return prev;
      }
      return [...prev, id];
    });
  };

  const resetAllFilters = () => {
    onSearchChange('');
    onSelectCategory('all');
    onSelectRegion('all');
    setMaxPrice(500000);
    setSortBy('price_asc');
    setSimEmptyPreview(false);
  };

  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (selectedRegion !== 'all' ? 1 : 0) +
    (maxPrice < 500000 ? 1 : 0);

  const comparedItems = garments.filter((g) => compareIds.includes(g.id));

  return (
    <div className="flex flex-col w-full pb-8">
      {/* Search & Active Filter Header */}
      <section className="px-4 md:px-6 pt-3 pb-2 flex flex-col gap-2.5">
        <div className="flex items-center gap-2 bg-surface-container-low px-3.5 py-2 rounded-xl shadow-sm">
          <span className="material-symbols-outlined text-outline text-[22px]">search</span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari baju adat, wisuda, karnaval..."
            className="bg-transparent text-on-surface text-[14px] w-full focus:outline-none placeholder:text-outline"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Hapus kata kunci"
              onClick={() => onSearchChange('')}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high transition-colors shrink-0"
            >
              <span className="material-symbols-outlined text-outline text-[18px]">close</span>
            </button>
          )}
        </div>

        {/* Active Filter Chips Row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-primary text-on-primary rounded-full shadow-sm shrink-0 min-h-[38px] active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined text-[18px]">tune</span>
            <span className="text-[12px] font-semibold">Filter &amp; Urutkan</span>
            <span className="w-5 h-5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-bold flex items-center justify-center ml-0.5">
              {Math.max(1, activeFilterCount)}
            </span>
          </button>

          <div className="flex items-center gap-1 px-3 py-1.5 bg-surface-container text-on-surface rounded-full shrink-0 min-h-[38px]">
            <span className="text-[12px] font-semibold">
              {CATEGORIES.find((c) => c.id === selectedCategory)?.label || 'Semua Kategori'}
            </span>
            {selectedCategory !== 'all' && (
              <button
                type="button"
                aria-label="Hapus filter kategori"
                onClick={() => onSelectCategory('all')}
                className="text-on-surface-variant hover:text-primary flex items-center"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 px-3 py-1.5 bg-surface-container text-on-surface rounded-full shrink-0 min-h-[38px]">
            <span className="material-symbols-outlined text-[14px] text-primary">
              location_on
            </span>
            <span className="text-[12px] font-semibold">
              {selectedRegion === 'all' ? 'Semua Malang Raya' : getRegionLabel(selectedRegion)}
            </span>
            {selectedRegion !== 'all' && (
              <button
                type="button"
                aria-label="Hapus filter lokasi"
                onClick={() => onSelectRegion('all')}
                className="text-on-surface-variant hover:text-primary flex items-center"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 px-3 py-1.5 bg-surface-container text-on-surface rounded-full shrink-0 min-h-[38px]">
            <span className="material-symbols-outlined text-[14px] text-secondary">
              swap_vert
            </span>
            <span className="text-[12px] font-semibold">{sortLabelMap[sortBy]}</span>
          </div>
        </div>
      </section>

      {/* Interactive Comparison Notice Banner */}
      <section className="px-4 md:px-6 pt-1 pb-1">
        <div className="bg-surface-container-low px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined material-symbols-filled text-secondary text-[20px] shrink-0">
              compare_arrows
            </span>
            <span className="text-[12px] text-on-surface truncate">
              {compareIds.length > 0
                ? `${compareIds.length} busana dipilih untuk perbandingan detail vendor`
                : 'Centang tombol bandingkan pada kartu untuk komparasi vendor'}
            </span>
          </div>
          {compareIds.length >= 2 ? (
            <button
              type="button"
              onClick={() => setCompareModalOpen(true)}
              className="text-[11px] text-on-primary font-bold bg-primary px-3 py-1 rounded-full shrink-0 shadow-sm hover:bg-primary-container"
            >
              Bandingkan ({compareIds.length})
            </button>
          ) : (
            <span className="text-[11px] text-primary font-semibold bg-primary-fixed px-2.5 py-0.5 rounded-md shrink-0 tabular-nums">
              {filtered.length} Pilihan
            </span>
          )}
        </div>
      </section>

      {/* Catalog Grid or Empty State */}
      <section className="px-4 md:px-6 py-3">
        {simEmptyPreview || filtered.length === 0 ? (
          <div className="bg-surface-container-low rounded-2xl p-6 shadow-sm flex flex-col items-center text-center py-10">
            <div className="relative w-24 h-24 mb-4 flex items-center justify-center">
              <div className="w-20 h-20 bg-surface-container-lowest rounded-full shadow-md flex items-center justify-center relative z-10">
                <svg className="w-12 h-12 text-primary" fill="none" stroke="currentColor" viewBox="0 0 48 48">
                  <path
                    d="M24 10C24 7.79086 25.7909 6 28 6C30.2091 6 32 7.79086 32 10C32 12.2091 30.2091 14 28 14H24V18L8 28H40L24 18Z"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.2"
                  />
                  <path
                    className="text-secondary"
                    d="M14 28V38C14 40 16 41 24 41C32 41 34 40 34 38V28"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                  />
                  <path
                    className="text-secondary"
                    d="M20 32H28M18 36H30"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="1.8"
                  />
                </svg>
              </div>
              <span className="absolute -top-1 -right-1 bg-primary text-on-primary w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold shadow">
                !
              </span>
            </div>
            <h4 className="text-[18px] font-bold text-on-surface">Pakaian tidak ditemukan</h4>
            <p className="text-[14px] text-on-surface-variant max-w-[300px] mt-1.5 leading-relaxed">
              Coba sesuaikan filter wilayah atau kategori adat yang kamu cari untuk melihat koleksi
              lainnya di Malang Raya.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="mt-4 px-5 py-2.5 bg-primary text-on-primary rounded-xl text-[13px] font-semibold flex items-center gap-2 shadow-md active:scale-95 transition-transform"
            >
              <span className="material-symbols-outlined text-[18px]">restart_alt</span>
              <span>Reset Semua Filter</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtered.map((item) => {
              const isFav = favorites.includes(item.id);
              const isCompared = compareIds.includes(item.id);
              const totalStock = item.sizes.reduce((s, x) => s + x.stock, 0);
              const outOfStock = totalStock === 0;

              if (item.isFeatured && filtered.length > 2) {
                return (
                  <div
                    key={item.id}
                    onClick={() => onOpenGarment(item.id)}
                    className="col-span-2 bg-surface-container-lowest rounded-xl shadow-md overflow-hidden flex flex-row relative group cursor-pointer"
                  >
                    <div className="relative w-2/5 bg-surface-container overflow-hidden shrink-0">
                      <SafeImage
                        src={item.images[0]}
                        alt={item.title}
                        fallbackLabel={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 left-2">
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-tertiary-fixed text-on-tertiary-fixed flex items-center gap-1 shadow-sm font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                          Tersedia
                        </span>
                      </div>
                    </div>
                    <div className="p-3.5 flex flex-col justify-between flex-1 min-w-0">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1 text-secondary">
                            <span className="material-symbols-outlined material-symbols-filled text-[14px]">
                              star
                            </span>
                            <span className="text-[11px] text-on-surface font-bold tabular-nums">
                              {item.rating.toFixed(1)}
                            </span>
                            <span className="text-[11px] text-outline tabular-nums">
                              ({item.reviewCount} sewa)
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              aria-label="Bandingkan"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCompare(item.id);
                              }}
                              className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors ${
                                isCompared
                                  ? 'bg-secondary-container text-on-secondary-container'
                                  : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                              }`}
                            >
                              {isCompared ? 'Dipilih ✓' : '+ Bandingkan'}
                            </button>
                            <button
                              type="button"
                              aria-label="Favoritkan item"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleFavorite(item.id);
                              }}
                              className={`w-7 h-7 rounded-full bg-surface-container-low flex items-center justify-center transition-colors ${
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
                        </div>

                        <h3 className="text-[17px] font-semibold text-on-surface mt-1 leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-[12px] text-on-surface-variant truncate mt-0.5 flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-outline shrink-0">
                            store
                          </span>
                          <span className="truncate">
                            {item.vendorName} ({item.vendorDistrict})
                          </span>
                        </p>
                        <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                          <span className="text-[11px] text-on-surface-variant">Ukuran:</span>
                          {item.sizes.map((s) => (
                            <span
                              key={s.size}
                              className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface text-[10px] font-bold"
                            >
                              {s.size}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between gap-2 mt-2">
                        <div>
                          <span className="text-[10px] text-on-surface-variant block">
                            Harga Sewa
                          </span>
                          <div className="flex items-baseline gap-0.5">
                            <span className="text-[18px] text-primary font-bold tabular-nums">
                              {formatRupiah(item.pricePerDay)}
                            </span>
                            <span className="text-[12px] text-on-surface-variant">/hari</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickBook(item.id);
                          }}
                          className="px-4 py-2 bg-primary text-on-primary rounded-lg text-[12px] font-semibold hover:bg-primary-container transition-colors shadow-sm shrink-0"
                        >
                          Sewa Sekarang
                        </button>
                      </div>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={item.id}
                  onClick={() => onOpenGarment(item.id)}
                  className={`bg-surface-container-lowest rounded-xl shadow-md overflow-hidden flex flex-col justify-between relative group cursor-pointer ${
                    outOfStock ? 'opacity-85' : ''
                  }`}
                >
                  <div className="relative w-full aspect-[4/5] bg-surface-container overflow-hidden">
                    <SafeImage
                      src={item.images[0]}
                      alt={item.title}
                      fallbackLabel={item.title}
                      className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ${
                        outOfStock ? 'grayscale-[30%]' : ''
                      }`}
                    />
                    <div className="absolute top-2 left-2">
                      {outOfStock ? (
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-surface-container-highest text-on-surface-variant flex items-center gap-1 shadow-sm font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-outline" />
                          Stok Habis
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md text-[10px] bg-tertiary-fixed text-on-tertiary-fixed flex items-center gap-1 shadow-sm font-bold">
                          <span className="w-1.5 h-1.5 rounded-full bg-tertiary" />
                          Tersedia
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Favoritkan item"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(item.id);
                      }}
                      className={`absolute top-2 right-2 w-7 h-7 rounded-full bg-surface-container-lowest/85 backdrop-blur-sm flex items-center justify-center shadow-sm transition-colors ${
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
                    <div className="absolute bottom-1.5 left-1.5 right-1.5 flex gap-1 flex-wrap">
                      {item.sizes.map((s) => (
                        <span
                          key={s.size}
                          className="px-1.5 py-0.5 rounded bg-surface-container-lowest/90 backdrop-blur-sm text-on-surface text-[10px] font-bold"
                        >
                          {s.size}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-2.5 flex flex-col flex-1 justify-between gap-1.5">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-0.5">
                        <div className="flex items-center gap-1 text-secondary">
                          <span className="material-symbols-outlined material-symbols-filled text-[14px]">
                            star
                          </span>
                          <span className="text-[11px] text-on-surface font-bold tabular-nums">
                            {item.rating.toFixed(1)}
                          </span>
                          <span className="text-[11px] text-outline tabular-nums">
                            ({item.reviewCount})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleCompare(item.id);
                          }}
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition-colors ${
                            isCompared
                              ? 'bg-secondary-container text-on-secondary-container'
                              : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                          }`}
                        >
                          {isCompared ? '✓ Banding' : '+ Banding'}
                        </button>
                      </div>
                      <h3 className="text-[15px] font-semibold text-on-surface line-clamp-2 leading-tight">
                        {item.title}
                      </h3>
                      <p className="text-[12px] text-on-surface-variant truncate mt-0.5 flex items-center gap-0.5">
                        <span className="material-symbols-outlined text-[13px] text-outline shrink-0">
                          store
                        </span>
                        <span className="truncate">
                          {item.vendorName} ({item.vendorDistrict})
                        </span>
                      </p>
                    </div>

                    <div className="pt-1.5 mt-auto">
                      <div className="flex items-baseline gap-0.5">
                        <span
                          className={`text-[17px] font-bold tabular-nums ${
                            outOfStock ? 'text-on-surface-variant' : 'text-primary'
                          }`}
                        >
                          {formatRupiah(item.pricePerDay)}
                        </span>
                        <span className="text-[12px] text-on-surface-variant">/hari</span>
                      </div>
                      {outOfStock ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onShowToast(
                              `Pengingat diaktifkan! Kami kabari jika ${item.title} kembali tersedia.`,
                              'notifications_active'
                            );
                          }}
                          className="w-full mt-2 py-2 bg-surface-container text-on-surface-variant hover:bg-surface-container-high rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1 transition-colors"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            notifications
                          </span>
                          <span>Ingatkan Saya</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickBook(item.id);
                          }}
                          className="w-full mt-2 py-2 bg-primary text-on-primary hover:bg-primary-container rounded-lg text-[12px] font-semibold flex items-center justify-center gap-1 transition-colors shadow-sm"
                        >
                          <span>Sewa Sekarang</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Simulasi Empty State Toggle (Matching Stitch Preview Control) */}
      <section className="px-4 md:px-6 py-2">
        <div className="bg-surface-container-low rounded-2xl p-3.5 shadow-sm flex items-center justify-between">
          <span className="text-[11px] text-on-surface-variant font-semibold uppercase tracking-wider">
            Simulasi Tampilan Kosong
          </span>
          <button
            type="button"
            onClick={() => setSimEmptyPreview((prev) => !prev)}
            className="text-[12px] text-primary font-bold flex items-center gap-1 hover:underline"
          >
            <span className="material-symbols-outlined text-[16px]">visibility</span>
            <span>{simEmptyPreview ? 'Tampilkan Katalog Asli' : 'Lihat Empty State'}</span>
          </button>
        </div>
      </section>

      {/* Filter & Sort Bottom Sheet Modal */}
      {filterSheetOpen && (
        <div
          className="fixed inset-0 bg-inverse-surface/60 backdrop-blur-sm z-50 flex items-end md:items-center justify-center"
          onClick={() => setFilterSheetOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-surface-container-lowest rounded-t-3xl md:rounded-2xl max-h-[85vh] flex flex-col shadow-2xl pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 pt-3 pb-2 flex flex-col items-center">
              <div className="w-12 h-1.5 bg-surface-container-highest rounded-full mb-3 md:hidden" />
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-[22px]">tune</span>
                  <h3 className="text-[20px] font-bold text-on-surface">
                    Filter &amp; Urutkan
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label="Tutup filter"
                  onClick={() => setFilterSheetOpen(false)}
                  className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
            </div>

            <div className="overflow-y-auto px-4 py-2 flex flex-col gap-5 flex-1">
              {/* Kategori */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[15px] font-semibold text-on-surface">
                    Kategori Adat Nusantara
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => onSelectCategory(cat.id)}
                        className={`px-3.5 py-2 rounded-full text-[12px] font-semibold flex items-center gap-1 transition-transform active:scale-95 ${
                          active
                            ? 'bg-primary text-on-primary shadow-sm'
                            : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                        }`}
                      >
                        <span>{cat.label}</span>
                        {active && (
                          <span className="material-symbols-outlined text-[16px]">check</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Wilayah */}
              <div>
                <span className="text-[15px] font-semibold text-on-surface block mb-2">
                  Wilayah Vendor Malang Raya
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {(
                    [
                      { key: 'all', label: 'Semua', icon: 'map' },
                      { key: 'kota_malang', label: 'Kota Malang', icon: 'location_city' },
                      { key: 'kota_batu', label: 'Kota Batu', icon: 'landscape' },
                      { key: 'kab_malang', label: 'Kab. Malang', icon: 'holiday_village' },
                    ] as { key: RegionKey; label: string; icon: string }[]
                  ).map((w) => {
                    const active = selectedRegion === w.key;
                    return (
                      <button
                        key={w.key}
                        type="button"
                        onClick={() => onSelectRegion(w.key)}
                        className={`py-2.5 px-2 rounded-xl text-center flex flex-col items-center gap-1 transition-colors ${
                          active
                            ? 'bg-primary text-on-primary shadow-sm'
                            : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
                        }`}
                      >
                        <span
                          className={`material-symbols-outlined text-[18px] ${
                            active ? 'text-on-primary' : 'text-outline'
                          }`}
                        >
                          {w.icon}
                        </span>
                        <span className="text-[11px] font-semibold leading-tight">
                          {w.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price Slider */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[15px] font-semibold text-on-surface">
                    Maks. Harga Sewa / Hari
                  </span>
                  <span className="text-[13px] text-primary font-bold tabular-nums">
                    Rp50.000 - {formatRupiah(maxPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min={50000}
                  max={500000}
                  step={25000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-primary h-2 bg-surface-container rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-on-surface-variant mt-1 tabular-nums">
                  <span>Rp50.000</span>
                  <span>Rp250.000</span>
                  <span>Rp500.000+</span>
                </div>
              </div>

              {/* Sort */}
              <div>
                <span className="text-[15px] font-semibold text-on-surface block mb-2">
                  Urutkan Berdasarkan
                </span>
                <div className="flex flex-col gap-2">
                  {(
                    [
                      { key: 'price_asc', label: 'Harga Terendah', icon: 'arrow_downward' },
                      { key: 'price_desc', label: 'Harga Tertinggi', icon: 'arrow_upward' },
                      { key: 'rating_desc', label: 'Rating Tertinggi', icon: 'star' },
                      {
                        key: 'popular_desc',
                        label: 'Paling Banyak Disewa',
                        icon: 'local_fire_department',
                      },
                    ] as { key: SortKey; label: string; icon: string }[]
                  ).map((opt) => (
                    <label
                      key={opt.key}
                      className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low cursor-pointer hover:bg-surface-container transition-colors"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`material-symbols-outlined text-[20px] ${
                            sortBy === opt.key ? 'text-primary' : 'text-outline'
                          }`}
                        >
                          {opt.icon}
                        </span>
                        <span className="text-[14px] font-medium text-on-surface">
                          {opt.label}
                        </span>
                      </div>
                      <input
                        type="radio"
                        name="sortOption"
                        checked={sortBy === opt.key}
                        onChange={() => setSortBy(opt.key)}
                        className="accent-primary w-4 h-4"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-surface-container-low flex items-center gap-3 rounded-b-2xl">
              <button
                type="button"
                onClick={() => {
                  resetAllFilters();
                  setFilterSheetOpen(false);
                }}
                className="flex-1 py-3 px-4 rounded-xl bg-surface-container text-on-surface text-[14px] font-semibold hover:bg-surface-container-high transition-colors"
              >
                Reset Filter
              </button>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                className="flex-1 py-3 px-4 rounded-xl bg-primary text-on-primary text-[14px] font-bold shadow-md hover:bg-primary-container transition-colors"
              >
                Terapkan ({filtered.length} Hasil)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {compareModalOpen && comparedItems.length >= 2 && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setCompareModalOpen(false)}
        >
          <div
            className="w-full max-w-3xl bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl max-h-[88vh] overflow-y-auto flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  compare_arrows
                </span>
                <h3 className="text-[18px] font-bold text-on-surface">
                  Perbandingan Pakaian &amp; Vendor
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCompareModalOpen(false)}
                className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {comparedItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-surface-container-low rounded-xl p-3 flex flex-col justify-between gap-2.5"
                >
                  <div>
                    <div className="aspect-[4/3] rounded-lg overflow-hidden bg-surface-container mb-2">
                      <SafeImage
                        src={item.images[0]}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <h4 className="text-[14px] font-bold text-on-surface line-clamp-2">
                      {item.title}
                    </h4>
                    <p className="text-[12px] text-on-surface-variant mt-0.5">
                      {item.vendorName} • {item.vendorDistrict}
                    </p>
                  </div>

                  <div className="space-y-1.5 text-[12px] pt-2 border-t border-surface-variant">
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Sewa/hari</span>
                      <span className="font-bold text-primary tabular-nums">
                        {formatRupiah(item.pricePerDay)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Deposit</span>
                      <span className="font-semibold tabular-nums">
                        {formatRupiah(item.depositAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Rating</span>
                      <span className="font-bold tabular-nums">★ {item.rating.toFixed(1)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-on-surface-variant">Kelengkapan</span>
                      <span className="font-semibold">{item.checklist.length} item</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setCompareModalOpen(false);
                      onQuickBook(item.id);
                    }}
                    className="w-full py-2 bg-primary text-on-primary rounded-lg text-[12px] font-bold hover:bg-primary-container"
                  >
                    Pilih &amp; Sewa
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

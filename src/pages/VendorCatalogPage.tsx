import React, { useMemo, useRef, useState } from 'react';
import { BRAND_ASSETS } from '../data/mockData';
import { Garment, SizeKey, StoreSettings } from '../types';
import { formatRupiah } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface VendorCatalogPageProps {
  garments: Garment[];
  storeSettings: StoreSettings;
  onUpdateStock: (garmentId: string, size: SizeKey, delta: number) => void;
  onDeleteGarment: (garmentId: string) => void;
  onSaveGarment: (garment: Omit<Garment, 'id'> & { id?: string }) => void;
  onUpdateStoreSettings: (settings: StoreSettings) => void;
  onShowToast: (msg: string, icon?: string) => void;
}

const VENDOR_FILTER_TABS = [
  { id: 'all', label: 'Semua' },
  { id: 'jawa', label: 'Jawa Malangan' },
  { id: 'bali', label: 'Bali' },
  { id: 'minang', label: 'Minang' },
  { id: 'kartini', label: 'Kebaya Kartini' },
];

export const VendorCatalogPage: React.FC<VendorCatalogPageProps> = ({
  garments,
  storeSettings,
  onUpdateStock,
  onDeleteGarment,
  onSaveGarment,
  onUpdateStoreSettings,
  onShowToast,
}) => {
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [quickFormOpen, setQuickFormOpen] = useState(true);
  const quickFormRef = useRef<HTMLElement>(null);

  // Quick Add / Edit Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('Adat Jawa Timuran (Malangan)');
  const [formPrice, setFormPrice] = useState('120000');
  const [stockS, setStockS] = useState(1);
  const [stockM, setStockM] = useState(2);
  const [stockL, setStockL] = useState(2);
  const [stockXL, setStockXL] = useState(1);
  const [uploadedPreview, setUploadedPreview] = useState(BRAND_ASSETS.accessoryThumbnail);
  const [checkedExtras, setCheckedExtras] = useState({
    bros: true,
    jarik: true,
    selop: true,
    sabuk: false,
  });

  // Store Settings local form
  const [identityGuarantee, setIdentityGuarantee] = useState(storeSettings.identityGuarantee);
  const [minDpPercent, setMinDpPercent] = useState(storeSettings.minDpPercent);
  const [depositLabel, setDepositLabel] = useState(storeSettings.depositLabel);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return garments.filter((g) => {
      const matchCat = catFilter === 'all' || g.categorySlug === catFilter;
      const matchQ =
        !q ||
        g.title.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [garments, search, catFilter]);

  const startEditGarment = (g: Garment) => {
    setEditingId(g.id);
    setFormTitle(g.title);
    setFormCategory(g.category);
    setFormPrice(String(g.pricePerDay));
    setStockS(g.sizes.find((s) => s.size === 'S')?.stock ?? 1);
    setStockM(g.sizes.find((s) => s.size === 'M')?.stock ?? 2);
    setStockL(g.sizes.find((s) => s.size === 'L')?.stock ?? 2);
    setStockXL(g.sizes.find((s) => s.size === 'XL')?.stock ?? 1);
    setUploadedPreview(g.images[0] || BRAND_ASSETS.accessoryThumbnail);
    setQuickFormOpen(true);
    quickFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const mapCategoryToSlug = (label: string) => {
    const lower = label.toLowerCase();
    if (lower.includes('bali')) return 'bali';
    if (lower.includes('minang')) return 'minang';
    if (lower.includes('kartini')) return 'kartini';
    return 'jawa';
  };

  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) {
      onShowToast('Nama pakaian adat wajib diisi.', 'error');
      return;
    }
    const priceNum = Math.max(25000, Number(formPrice) || 120000);
    const checklist: { title: string; subtitle: string }[] = [
      { title: `1x ${formTitle.trim()}`, subtitle: 'Kondisi higienis & disetrika uap' },
    ];
    if (checkedExtras.jarik)
      checklist.push({ title: '1x Jarik / Kain Bawahan Adat', subtitle: 'Wiron rapi siap pakai' });
    if (checkedExtras.bros)
      checklist.push({ title: '1x Bros & Kalung Adat', subtitle: 'Aksesori pelengkap resmi' });
    if (checkedExtras.selop)
      checklist.push({ title: '1x Pasang Selop / Alas Kaki', subtitle: 'Bebas pilih ukuran saat fitting' });
    if (checkedExtras.sabuk)
      checklist.push({ title: '1x Sabuk & Pending Emas', subtitle: 'Pengait kokoh anti lepas' });

    onSaveGarment({
      id: editingId || undefined,
      title: formTitle.trim(),
      category: formCategory,
      categorySlug: mapCategoryToSlug(formCategory),
      vendorName: storeSettings.storeName,
      vendorDistrict: storeSettings.district,
      region: 'kota_malang',
      pricePerDay: priceNum,
      depositAmount: 100000,
      rating: 4.9,
      reviewCount: 12,
      rentCount: 18,
      distanceKm: '2.4 km',
      isCleaned: true,
      images: [uploadedPreview],
      sizes: [
        { size: 'S', stock: stockS },
        { size: 'M', stock: stockM },
        { size: 'L', stock: stockL },
        { size: 'XL', stock: stockXL },
      ],
      description: `Koleksi terbaru dari ${storeSettings.storeName} (${storeSettings.district}), siap untuk acara wisuda, resepsi adat, dan festival budaya.`,
      occasions: ['Wisuda UB / UM / UMM', 'Resepsi Adat', 'Pentas Budaya'],
      checklist,
    });

    setEditingId(null);
    setFormTitle('');
    setFormPrice('120000');
  };

  return (
    <div className="flex flex-col w-full px-4 md:px-6 pt-3 pb-12 gap-5">
      {/* Store Header Card */}
      <section className="relative overflow-hidden rounded-xl bg-surface-container p-4 md:p-5 shadow-sm">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 opacity-10 pointer-events-none text-primary">
          <svg className="w-full h-full" fill="currentColor" viewBox="0 0 100 100">
            <path d="M50 0 C60 25 75 40 100 50 C75 60 60 75 50 100 C40 75 25 60 0 50 C25 40 40 25 50 0 Z" />
          </svg>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-[20px] shadow-sm shrink-0">
              KD
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-[18px] text-on-surface font-bold">
                  {storeSettings.storeName}
                </h1>
                <span className="material-symbols-outlined material-symbols-filled text-[18px] text-tertiary-container">
                  verified
                </span>
              </div>
              <p className="text-[12px] text-on-surface-variant flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[15px] text-primary">
                  location_on
                </span>
                {storeSettings.district}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setQuickFormOpen(true);
              quickFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
            className="min-h-[46px] px-5 bg-secondary-container text-on-secondary-container hover:bg-secondary-fixed-dim rounded-xl text-[14px] font-semibold flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[20px]">add_circle</span>
            <span>+ Tambah Pakaian Baru</span>
          </button>
        </div>

        {/* Quick Stats Bar */}
        <div className="mt-4 grid grid-cols-3 gap-2 bg-surface-container-lowest rounded-lg p-2.5 shadow-sm text-center">
          <div className="flex flex-col">
            <span className="text-[18px] text-primary font-bold tabular-nums">
              {garments.length}
            </span>
            <span className="text-[10px] font-semibold text-on-surface-variant">
              Koleksi Aktif
            </span>
          </div>
          <div className="flex flex-col bg-surface-container-low rounded py-0.5">
            <span className="text-[18px] text-secondary font-bold tabular-nums">18</span>
            <span className="text-[10px] font-semibold text-on-surface-variant">
              Disewa Bulan Ini
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[18px] text-primary font-bold flex items-center justify-center gap-0.5 tabular-nums">
              4.9
              <span className="material-symbols-outlined material-symbols-filled text-[14px] text-secondary-container">
                star
              </span>
            </span>
            <span className="text-[10px] font-semibold text-on-surface-variant">
              Rating Sanggar
            </span>
          </div>
        </div>
      </section>

      {/* Search & Filter Pills */}
      <section className="flex flex-col gap-2.5">
        <div className="relative w-full">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-outline text-[20px]">
            search
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari koleksi busana sanggar..."
            className="w-full pl-11 pr-4 py-3 bg-surface-container-lowest text-on-surface rounded-xl text-[14px] shadow-sm placeholder:text-outline focus:outline-none focus:bg-surface-bright"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {VENDOR_FILTER_TABS.map((tab) => {
            const active = catFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCatFilter(tab.id)}
                className={`px-4 py-2 rounded-full text-[12px] font-semibold whitespace-nowrap shadow-sm transition-colors ${
                  active
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {tab.label} {tab.id === 'all' ? `(${garments.length})` : ''}
              </button>
            );
          })}
        </div>
      </section>

      {/* Desktop 2-Column Split: Inventory List & Quick Form / Store Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Inventory List */}
        <section className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[18px] text-on-surface font-bold">
              Daftar Busana &amp; Stok Real-time
            </h2>
            <span className="text-[11px] text-on-surface-variant">Diperbarui barusan</span>
          </div>

          {filtered.map((item) => {
            const totalPairs = item.sizes.reduce((s, x) => s + x.stock, 0);
            return (
              <article
                key={item.id}
                className={`bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3 ${
                  totalPairs === 0 ? 'opacity-90' : ''
                }`}
              >
                <div className="flex gap-3">
                  <div className="relative w-24 h-28 rounded-lg overflow-hidden shrink-0 bg-surface-container">
                    <SafeImage
                      src={item.images[0]}
                      alt={item.title}
                      className={`w-full h-full object-cover ${
                        totalPairs === 0 ? 'grayscale-[30%]' : ''
                      }`}
                    />
                    {item.isPopular && (
                      <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-bold bg-primary text-on-primary">
                        Populer
                      </span>
                    )}
                    {totalPairs === 0 && (
                      <div className="absolute inset-0 bg-on-background/30 flex items-center justify-center p-1 text-center">
                        <span className="text-[10px] font-bold bg-surface-container-highest text-on-surface px-1.5 py-0.5 rounded shadow">
                          Stok Habis
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col justify-between flex-1 min-w-0">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] text-secondary font-semibold uppercase tracking-wider truncate">
                          {item.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                            totalPairs === 0
                              ? 'bg-surface-container-high text-outline'
                              : 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                          }`}
                        >
                          {totalPairs === 0
                            ? 'Tidak Tersedia'
                            : item.sizes.some((s) => s.stock === 0)
                            ? 'Sedia Parsial'
                            : 'Tersedia'}
                        </span>
                      </div>
                      <h3 className="text-[15px] text-on-surface font-bold truncate mt-0.5">
                        {item.title}
                      </h3>
                      <p className="text-[17px] font-bold text-primary mt-1 tabular-nums">
                        {formatRupiah(item.pricePerDay)}
                        <span className="text-[12px] text-on-surface-variant font-normal">
                          /hari
                        </span>
                      </p>
                    </div>
                    <p className="text-[12px] text-outline flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">
                        local_laundry_service
                      </span>
                      Bersih &amp; Disetrika Uap
                    </p>
                  </div>
                </div>

                {/* Inline Editable Stock Chips */}
                <div className="bg-surface-container-low rounded-lg p-2.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between text-on-surface-variant">
                    <span className="text-[12px] font-semibold text-on-surface">
                      Kelola Stok Ukuran:
                    </span>
                    <span className="text-[11px] font-semibold tabular-nums">
                      Total {totalPairs} pasang
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5 text-center">
                    {item.sizes.map((s) => (
                      <div
                        key={s.size}
                        className={`p-1.5 rounded flex flex-col items-center shadow-sm ${
                          s.stock === 0
                            ? 'bg-surface-container-high/70'
                            : 'bg-surface-container-lowest'
                        }`}
                      >
                        <span className="text-[10px] font-bold text-on-surface">{s.size}</span>
                        <div className="flex items-center gap-1 mt-1">
                          <button
                            type="button"
                            aria-label={`Kurangi stok ${s.size}`}
                            onClick={() => onUpdateStock(item.id, s.size, -1)}
                            disabled={s.stock <= 0}
                            className="w-6 h-6 rounded bg-surface-container flex items-center justify-center font-bold text-primary hover:bg-primary-fixed disabled:opacity-40"
                          >
                            -
                          </button>
                          <span
                            className={`text-[12px] font-bold px-1 tabular-nums ${
                              s.stock === 0 ? 'text-error' : 'text-primary'
                            }`}
                          >
                            {s.stock}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah stok ${s.size}`}
                            onClick={() => onUpdateStock(item.id, s.size, 1)}
                            className="w-6 h-6 rounded bg-surface-container flex items-center justify-center font-bold text-primary hover:bg-primary-fixed"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => startEditGarment(item)}
                    className="px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-variant text-[12px] font-semibold text-on-surface-variant flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">edit</span>
                    <span>Ubah Detail</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteGarment(item.id)}
                    className="px-3 py-1.5 rounded-lg bg-error-container hover:brightness-95 text-[12px] font-semibold text-on-error-container flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                    <span>Hapus</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>

        {/* Right Column: Quick Add / Edit Form + Store Rental Rules */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Quick Expandable Form */}
          <section
            ref={quickFormRef}
            className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">add_box</span>
                </div>
                <h2 className="text-[17px] text-on-surface font-bold">
                  {editingId ? 'Ubah Detail Busana' : 'Tambah / Edit Busana Cepat'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Toggle form"
                onClick={() => setQuickFormOpen((p) => !p)}
                className="text-on-surface-variant hover:text-primary"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {quickFormOpen ? 'expand_less' : 'expand_more'}
                </span>
              </button>
            </div>

            {quickFormOpen && (
              <form className="flex flex-col gap-3" onSubmit={handlePublishSubmit}>
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-on-surface font-semibold">
                    Nama Pakaian Adat
                  </label>
                  <input
                    type="text"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Contoh: Baju Adat Madura Pesa'an Lengkap"
                    className="px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:bg-surface-container focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-on-surface font-semibold">
                    Kategori / Daerah Asal
                  </label>
                  <div className="relative">
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] appearance-none focus:bg-surface-container focus:outline-none"
                    >
                      <option>Adat Jawa Timuran (Malangan)</option>
                      <option>Adat Madura (Pesa'an &amp; Marlena)</option>
                      <option>Adat Jawa Tengah &amp; Jogja</option>
                      <option>Adat Bali Dewata</option>
                      <option>Adat Minangkabau / Sumatera</option>
                      <option>Kebaya Kartini</option>
                    </select>
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[20px]">
                      expand_more
                    </span>
                  </div>
                </div>

                {/* Upload Foto Busana */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] text-on-surface font-semibold">
                    Foto Busana (Min. 1 Foto)
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    <div className="relative h-20 rounded-lg overflow-hidden bg-surface-container">
                      <SafeImage
                        src={uploadedPreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <label className="h-20 rounded-lg bg-surface-container-low flex flex-col items-center justify-center text-outline hover:bg-surface-container transition-colors cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          const reader = new FileReader();
                          reader.onload = () => {
                            if (typeof reader.result === 'string') {
                              setUploadedPreview(reader.result);
                            }
                          };
                          reader.readAsDataURL(file);
                        }}
                      />
                      <span className="material-symbols-outlined text-[22px] text-primary">
                        add_a_photo
                      </span>
                      <span className="text-[10px] font-bold mt-0.5">Ganti Foto</span>
                    </label>
                  </div>
                </div>

                {/* Harga Sewa */}
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-on-surface font-semibold">
                    Harga Sewa Per Hari (IDR)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[12px] font-semibold text-outline">
                      Rp
                    </span>
                    <input
                      type="number"
                      min={10000}
                      step={5000}
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-[14px] focus:bg-surface-container focus:outline-none tabular-nums"
                    />
                  </div>
                </div>

                {/* Stok per Ukuran */}
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-on-surface font-semibold">
                    Input Stok Pasang per Ukuran
                  </label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[
                      { label: 'S', val: stockS, set: setStockS },
                      { label: 'M', val: stockM, set: setStockM },
                      { label: 'L', val: stockL, set: setStockL },
                      { label: 'XL', val: stockXL, set: setStockXL },
                    ].map((s) => (
                      <div
                        key={s.label}
                        className="flex flex-col items-center bg-surface-container-low p-2 rounded-lg"
                      >
                        <span className="text-[10px] font-bold text-on-surface mb-1">
                          {s.label}
                        </span>
                        <input
                          type="number"
                          min={0}
                          value={s.val}
                          onChange={(e) => s.set(Math.max(0, Number(e.target.value)))}
                          className="w-full text-center bg-surface-container-lowest rounded py-1 text-[12px] font-semibold focus:outline-none tabular-nums"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Checklist Paket */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] text-on-surface font-semibold">
                    Kelengkapan Paket
                  </label>
                  <div className="grid grid-cols-2 gap-2 text-on-surface-variant text-[12px]">
                    <label className="flex items-center gap-2 p-2 rounded-lg bg-surface-container-low cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkedExtras.bros}
                        onChange={(e) =>
                          setCheckedExtras((p) => ({ ...p, bros: e.target.checked }))
                        }
                        className="accent-primary rounded"
                      />
                      <span>Bros &amp; Kalung Adat</span>
                    </label>
                    <label className="flex items-center gap-2 p-2 rounded-lg bg-surface-container-low cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkedExtras.jarik}
                        onChange={(e) =>
                          setCheckedExtras((p) => ({ ...p, jarik: e.target.checked }))
                        }
                        className="accent-primary rounded"
                      />
                      <span>Jarik / Kain Bawahan</span>
                    </label>
                    <label className="flex items-center gap-2 p-2 rounded-lg bg-surface-container-low cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkedExtras.selop}
                        onChange={(e) =>
                          setCheckedExtras((p) => ({ ...p, selop: e.target.checked }))
                        }
                        className="accent-primary rounded"
                      />
                      <span>Selop / Alas Kaki</span>
                    </label>
                    <label className="flex items-center gap-2 p-2 rounded-lg bg-surface-container-low cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checkedExtras.sabuk}
                        onChange={(e) =>
                          setCheckedExtras((p) => ({ ...p, sabuk: e.target.checked }))
                        }
                        className="accent-primary rounded"
                      />
                      <span>Sabuk &amp; Pending Emas</span>
                    </label>
                  </div>
                </div>

                <div className="flex gap-2 mt-1">
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setFormTitle('');
                      }}
                      className="px-4 min-h-[44px] bg-surface-container text-on-surface text-[13px] font-semibold rounded-xl"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    className="flex-1 min-h-[44px] bg-primary text-on-primary text-[14px] font-semibold rounded-xl flex items-center justify-center gap-1.5 shadow-sm hover:bg-primary-container"
                  >
                    <span className="material-symbols-outlined text-[18px]">publish</span>
                    <span>
                      {editingId ? 'Simpan Perubahan' : 'Simpan & Terbitkan Pakaian'}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </section>

          {/* Store Rules Section */}
          <section className="bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col gap-3.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-primary-fixed text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[18px]">gavel</span>
              </div>
              <div>
                <h2 className="text-[17px] text-on-surface font-bold">Aturan Rental Sanggar</h2>
                <p className="text-[12px] text-on-surface-variant">
                  Berlaku otomatis untuk semua penyewa di Malang Raya
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[12px] text-on-surface font-semibold flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-secondary">
                    badge
                  </span>
                  Jaminan Identitas Wajib
                </label>
                <input
                  type="text"
                  value={identityGuarantee}
                  onChange={(e) => setIdentityGuarantee(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-[13px] focus:bg-surface-container focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-on-surface font-semibold">
                    Min. Uang Muka (DP)
                  </label>
                  <input
                    type="text"
                    value={minDpPercent}
                    onChange={(e) => setMinDpPercent(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-[13px] font-bold focus:bg-surface-container focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[12px] text-on-surface font-semibold">
                    Deposit Jaminan
                  </label>
                  <input
                    type="text"
                    value={depositLabel}
                    onChange={(e) => setDepositLabel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-low text-on-surface text-[13px] font-bold focus:bg-surface-container focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-3 rounded-xl bg-surface-container-low text-on-surface-variant text-[12px] flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span>• H-3 Acara:</span>
                  <span className="font-bold text-tertiary">Bebas denda, DP kembali 100%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>• H-1 Acara:</span>
                  <span className="font-bold text-error">Potong 50% dari uang muka</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>• Hari H Fitting:</span>
                  <span className="font-bold text-outline">DP hangus seutuhnya</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  onUpdateStoreSettings({
                    ...storeSettings,
                    identityGuarantee,
                    minDpPercent,
                    depositLabel,
                  })
                }
                className="w-full min-h-[44px] bg-secondary text-on-secondary hover:brightness-95 rounded-xl text-[14px] font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">verified_user</span>
                <span>Simpan Pengaturan Toko</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

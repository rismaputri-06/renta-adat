import React, { useState } from 'react';
import { BRAND_ASSETS } from '../data/mockData';
import { ActiveTab, RegionKey, UserProfile } from '../types';
import { getRegionLabel } from '../utils/format';
import { SafeImage } from './SafeImage';

interface AppShellProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  selectedRegion: RegionKey;
  onSelectRegion: (region: RegionKey) => void;
  user: UserProfile;
  stackTitle?: string;
  showBackHeader?: boolean;
  onBack?: () => void;
  onShare?: () => void;
  hideBottomNav?: boolean;
  toastMessage: string | null;
  toastIcon?: string;
  onDismissToast: () => void;
  notifications: { id: string; title: string; time: string; unread: boolean }[];
  onMarkAllRead: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: string }[] = [
  { id: 'beranda', label: 'Beranda', icon: 'home' },
  { id: 'koleksi', label: 'Koleksi', icon: 'auto_awesome' },
  { id: 'pesanan', label: 'Pesanan', icon: 'receipt_long' },
  { id: 'vendor-hub', label: 'Katalog', icon: 'storefront' },
  { id: 'akun', label: 'Akun', icon: 'person' },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  selectedRegion,
  onSelectRegion,
  user,
  stackTitle,
  showBackHeader = false,
  onBack,
  onShare,
  hideBottomNav = false,
  toastMessage,
  toastIcon = 'check_circle',
  onDismissToast,
  notifications,
  onMarkAllRead,
  children,
}) => {
  const [regionModalOpen, setRegionModalOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      {/* Top App Bar */}
      <header className="fixed top-0 inset-x-0 z-40 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(107,1,25,0.05)] pt-safe">
        <div className="max-w-6xl mx-auto h-16 px-4 md:px-6 flex items-center justify-between gap-4">
          {showBackHeader ? (
            <>
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  aria-label="Kembali"
                  onClick={onBack}
                  className="w-11 h-11 -ml-2 flex items-center justify-center rounded-full text-on-surface hover:text-primary hover:bg-surface-container transition-colors shrink-0"
                >
                  <span className="material-symbols-outlined text-[24px]">arrow_back</span>
                </button>
                <SafeImage
                  src={BRAND_ASSETS.logo}
                  alt="Logo RentaAdat"
                  className="h-7 w-7 rounded-md object-contain shrink-0"
                />
                <h1 className="font-semibold text-[16px] text-on-surface truncate">
                  {stackTitle || 'RentaAdat'}
                </h1>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {onShare && (
                  <button
                    type="button"
                    aria-label="Bagikan"
                    onClick={onShare}
                    className="w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-[20px]">share</span>
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Profil Akun"
                  onClick={() => onSelectTab('akun')}
                  className="w-9 h-9 rounded-full ring-2 ring-secondary-container/70 overflow-hidden flex items-center justify-center shrink-0"
                >
                  <SafeImage
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                </button>
              </div>
            </>
          ) : (
            <>
              {/* Zone 1: Brand Wordmark */}
              <button
                type="button"
                onClick={() => onSelectTab('beranda')}
                className="flex items-center gap-2 shrink-0 focus:outline-none"
              >
                <SafeImage
                  src={BRAND_ASSETS.logo}
                  alt="Logo RentaAdat"
                  className="h-8 w-8 rounded-md object-contain"
                />
                <span className="text-[18px] font-bold tracking-tight text-primary whitespace-nowrap">
                  RentaAdat
                </span>
              </button>

              {/* Desktop Inline Nav Links */}
              <nav className="hidden md:flex items-center gap-6" aria-label="Navigasi Utama">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectTab(item.id)}
                      className={`px-2 py-1.5 text-[14px] whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                        isActive
                          ? 'text-primary font-bold border-primary'
                          : 'text-on-surface-variant hover:text-primary border-transparent font-medium'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              {/* Location Chip + Notifications & Avatar */}
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setRegionModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-surface-container-low rounded-full hover:bg-surface-container transition-colors min-h-[40px]"
                >
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    location_on
                  </span>
                  <span className="text-[12px] font-semibold text-on-surface whitespace-nowrap">
                    {getRegionLabel(selectedRegion)}
                  </span>
                  <span className="material-symbols-outlined text-outline text-[16px]">
                    expand_more
                  </span>
                </button>

                <button
                  type="button"
                  aria-label="Notifikasi"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  className="relative w-11 h-11 flex items-center justify-center rounded-full text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors"
                >
                  <span className="material-symbols-outlined text-[22px]">notifications</span>
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-primary text-on-primary text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  aria-label="Akun"
                  onClick={() => onSelectTab('akun')}
                  className="w-9 h-9 rounded-full ring-2 ring-secondary-container/70 overflow-hidden flex items-center justify-center shrink-0"
                >
                  <SafeImage
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                </button>
              </div>
            </>
          )}
        </div>
      </header>

      {/* Main Content Canvas */}
      <main
        className={`flex-1 w-full pt-16 ${
          hideBottomNav ? 'pb-10' : 'pb-24 md:pb-12'
        }`}
      >
        <div className="max-w-6xl mx-auto w-full">{children}</div>
      </main>

      {/* Mobile Fixed Bottom Navigation (matching Stitch 5-tab bar) */}
      {!hideBottomNav && (
        <nav
          className="md:hidden fixed bottom-0 inset-x-0 z-40 pb-safe bg-surface/95 backdrop-blur-xl shadow-[0_-4px_16px_-2px_rgba(107,1,25,0.06)]"
          aria-label="Navigasi Bawah"
        >
          <div className="flex justify-around items-center h-16 px-2">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 min-h-[44px] transition-colors ${
                    isActive
                      ? 'text-primary font-semibold'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[24px] ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="text-[10px] font-bold tracking-[0.04em] whitespace-nowrap">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* Region Selector Modal */}
      {regionModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setRegionModalOpen(false)}
        >
          <div
            className="w-full max-w-md bg-surface-container-lowest rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[22px]">
                  location_on
                </span>
                <h2 className="text-[18px] font-bold text-on-surface">
                  Pilih Area Malang Raya
                </h2>
              </div>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setRegionModalOpen(false)}
                className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-on-surface-variant hover:text-primary"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <p className="text-[13px] text-on-surface-variant">
              Filter sanggar dan pengantaran ojol instan berdasarkan wilayah pilihanmu.
            </p>
            <div className="grid grid-cols-1 gap-2 pt-1">
              {(
                [
                  {
                    key: 'all',
                    title: 'Semua Malang Raya',
                    desc: 'Kota Malang, Kota Batu & Kabupaten Malang (42 Sanggar)',
                    icon: 'map',
                  },
                  {
                    key: 'kota_malang',
                    title: 'Kota Malang',
                    desc: 'Klojen, Lowokwaru, Blimbing, Sukun, Kedungkandang',
                    icon: 'location_city',
                  },
                  {
                    key: 'kota_batu',
                    title: 'Kota Batu',
                    desc: 'Bumiaji, Junrejo, Alun-alun Batu',
                    icon: 'landscape',
                  },
                  {
                    key: 'kab_malang',
                    title: 'Kabupaten Malang',
                    desc: 'Singosari, Kepanjen, Lawang, Pakis, Dau',
                    icon: 'holiday_village',
                  },
                ] as { key: RegionKey; title: string; desc: string; icon: string }[]
              ).map((area) => {
                const active = selectedRegion === area.key;
                return (
                  <button
                    key={area.key}
                    type="button"
                    onClick={() => {
                      onSelectRegion(area.key);
                      setRegionModalOpen(false);
                    }}
                    className={`p-3.5 rounded-xl flex items-center gap-3 text-left transition-all ${
                      active
                        ? 'bg-primary text-on-primary shadow-md'
                        : 'bg-surface-container-low hover:bg-surface-container text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[22px] shrink-0">
                      {area.icon}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-[14px] font-bold">{area.title}</p>
                      <p
                        className={`text-[12px] ${
                          active ? 'text-primary-fixed' : 'text-on-surface-variant'
                        }`}
                      >
                        {area.desc}
                      </p>
                    </div>
                    {active && (
                      <span className="material-symbols-outlined text-[20px]">
                        check_circle
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Notifications Drawer */}
      {notifOpen && (
        <div
          className="fixed inset-0 z-50 bg-inverse-surface/40 backdrop-blur-xs flex items-start justify-end p-4 pt-18"
          onClick={() => setNotifOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-surface-container-lowest rounded-2xl p-4 shadow-2xl flex flex-col gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold text-on-surface">Notifikasi RentaAdat</h3>
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-[12px] font-semibold text-primary hover:underline"
              >
                Tandai dibaca
              </button>
            </div>
            <div className="flex flex-col gap-2 max-h-72 overflow-y-auto">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-xl flex items-start gap-2.5 ${
                    n.unread ? 'bg-primary-fixed/40' : 'bg-surface-container-low'
                  }`}
                >
                  <span className="material-symbols-outlined text-primary text-[18px] mt-0.5">
                    notifications_active
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold text-on-surface leading-snug">
                      {n.title}
                    </p>
                    <p className="text-[11px] text-outline mt-0.5">{n.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Global Toast */}
      {toastMessage && (
        <div className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-50 max-w-md w-[calc(100%-2rem)]">
          <div className="px-4 py-3 rounded-2xl bg-inverse-surface text-inverse-on-surface shadow-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="material-symbols-outlined text-secondary-fixed text-[20px] shrink-0">
                {toastIcon}
              </span>
              <span className="text-[13px] font-medium leading-snug">{toastMessage}</span>
            </div>
            <button
              type="button"
              aria-label="Tutup notifikasi"
              onClick={onDismissToast}
              className="text-inverse-on-surface/80 hover:text-white p-1 shrink-0"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

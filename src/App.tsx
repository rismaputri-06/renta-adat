import { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import {
  INITIAL_GARMENTS,
  INITIAL_ORDERS,
  INITIAL_STORE_SETTINGS,
  INITIAL_USER,
} from './data/mockData';
import { AuthAccountPage } from './pages/AuthAccountPage';
import { BookingFormPage } from './pages/BookingFormPage';
import { CatalogPage } from './pages/CatalogPage';
import { ConsumerOrdersPage } from './pages/ConsumerOrdersPage';
import { GarmentDetailPage } from './pages/GarmentDetailPage';
import { HomePage } from './pages/HomePage';
import { PaymentBreakdownPage } from './pages/PaymentBreakdownPage';
import { VendorCatalogPage } from './pages/VendorCatalogPage';
import { VendorOrdersPage } from './pages/VendorOrdersPage';
import {
  ActiveTab,
  BookingDraft,
  Garment,
  Order,
  OrderStatus,
  RegionKey,
  SizeKey,
  StackScreen,
  StoreSettings,
  UserProfile,
  UserRole,
} from './types';
import { calculateDaysBetween } from './utils/format';

const STORAGE_KEY = 'rentaadat_malang_state_v1';

interface PersistedState {
  garments: Garment[];
  orders: Order[];
  favorites: string[];
  user: UserProfile;
  storeSettings: StoreSettings;
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.garments && parsed.orders && parsed.user && parsed.storeSettings) {
        return {
          garments: parsed.garments,
          orders: parsed.orders,
          favorites: parsed.favorites || ['kebaya-bludru-malangan'],
          user: parsed.user,
          storeSettings: parsed.storeSettings,
        };
      }
    }
  } catch {
    // Fallback to defaults
  }
  return {
    garments: INITIAL_GARMENTS,
    orders: INITIAL_ORDERS,
    favorites: ['kebaya-bludru-malangan'],
    user: INITIAL_USER,
    storeSettings: INITIAL_STORE_SETTINGS,
  };
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());

  const [garments, setGarments] = useState<Garment[]>(initial.garments);
  const [orders, setOrders] = useState<Order[]>(initial.orders);
  const [favorites, setFavorites] = useState<string[]>(initial.favorites);
  const [user, setUser] = useState<UserProfile>(initial.user);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(initial.storeSettings);

  const [activeTab, setActiveTab] = useState<ActiveTab>('beranda');
  const [stackHistory, setStackHistory] = useState<StackScreen[]>([{ type: 'none' }]);
  const [selectedRegion, setSelectedRegion] = useState<RegionKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string>(
    initial.orders[0]?.id || 'RA-78219'
  );
  const [ordersRoleView, setOrdersRoleView] = useState<'consumer' | 'vendor'>(
    initial.user.role === 'vendor' ? 'vendor' : 'consumer'
  );

  const [toast, setToast] = useState<{ message: string; icon?: string } | null>(null);
  const [notifications, setNotifications] = useState([
    {
      id: 'n1',
      title: 'Sanggar Ken Dedes menyetujui pesanan #RA-78219. Silakan kirim DP 50%.',
      time: '15 menit lalu',
      unread: true,
    },
    {
      id: 'n2',
      title: 'Promo Wisuda UB/UM: Gratis pengiriman ojol untuk sewa 3 hari.',
      time: '2 jam lalu',
      unread: false,
    },
  ]);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        garments,
        orders,
        favorites,
        user,
        storeSettings,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [garments, orders, favorites, user, storeSettings]);

  const showToast = (message: string, icon = 'check_circle') => {
    setToast({ message, icon });
  };

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const currentStack = stackHistory[stackHistory.length - 1] || { type: 'none' };

  const pushStack = (screen: StackScreen) => {
    setStackHistory((prev) => [...prev, screen]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const popStack = () => {
    setStackHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : [{ type: 'none' }]));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    setStackHistory([{ type: 'none' }]);
    if (tab === 'pesanan') {
      setOrdersRoleView(user.role === 'vendor' ? 'vendor' : 'consumer');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (garmentId: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(garmentId);
      const next = exists ? prev.filter((id) => id !== garmentId) : [...prev, garmentId];
      showToast(
        exists ? 'Dihapus dari Daftar Favorit' : 'Disimpan ke Daftar Favorit!',
        'favorite'
      );
      return next;
    });
  };

  const handleOpenGarment = (garmentId: string) => {
    pushStack({ type: 'detail', garmentId });
  };

  const handleStartBooking = (garmentId: string, size?: SizeKey) => {
    pushStack({ type: 'booking', garmentId, size });
  };

  const handleProceedToPayment = (draft: BookingDraft) => {
    pushStack({ type: 'payment', draft });
  };

  const handleCreateOrder = (draft: BookingDraft) => {
    const garment = garments.find((g) => g.id === draft.garmentId);
    if (!garment) return;

    const durationDays = calculateDaysBetween(draft.startDate, draft.endDate);
    const rentalSubtotal = garment.pricePerDay * durationDays * draft.quantity;
    const depositAmount = garment.depositAmount * draft.quantity;
    const totalAmount = rentalSubtotal + depositAmount;
    const dpAmount = Math.round(rentalSubtotal * 0.5);
    const newId = `RA-${Math.floor(78220 + Math.random() * 700)}`;

    const newOrder: Order = {
      id: newId,
      createdAtLabel: 'Baru saja',
      customerName: user.name || 'Rina Kusuma Dewi',
      customerSubtitle: 'Penyewa RentaAdat Malang Raya',
      customerPhone: user.contact || '6281234567890',
      garmentId: garment.id,
      garmentTitle: garment.title,
      garmentCategory: garment.category,
      garmentImage: garment.images[0],
      vendorName: garment.vendorName,
      vendorLocation: garment.vendorDistrict,
      size: draft.selectedSize,
      quantity: draft.quantity,
      startDate: draft.startDate,
      endDate: draft.endDate,
      durationDays,
      pricePerDay: garment.pricePerDay,
      rentalSubtotal,
      depositAmount,
      totalAmount,
      dpAmount,
      receiveMethod: draft.receiveMethod,
      returnMethod: draft.returnMethod,
      status: 'menunggu_konfirmasi',
      checklistVerified: [true, true, true, true],
      inspectionPhotosBefore: garment.images
        .slice(0, 3)
        .map((url, idx) => ({ label: `Foto ${idx + 1}`, url })),
      inspectionPhotosAfter: [],
    };

    setOrders((prev) => [newOrder, ...prev]);
    setSelectedOrderId(newId);
    setOrdersRoleView('consumer');
    setActiveTab('pesanan');
    setStackHistory([{ type: 'none' }]);
    setNotifications((prev) => [
      {
        id: `n-${Date.now()}`,
        title: `Pengajuan #${newId} diteruskan ke ${garment.vendorName}.`,
        time: 'Baru saja',
        unread: true,
      },
      ...prev,
    ]);
    showToast(
      `Pengajuan sewa #${newId} diteruskan ke ${garment.vendorName}!`,
      'check_circle'
    );
  };

  const handleUploadProof = (orderId: string, fileName: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              paymentProofName: fileName,
              status:
                o.status === 'menunggu_konfirmasi' || o.status === 'dikonfirmasi_menunggu_dp'
                  ? 'verifikasi_dp'
                  : o.status,
            }
          : o
      )
    );
    showToast('Bukti transfer berhasil dikirim ke sanggar!', 'cloud_done');
  };

  const handleUpdateOrderStatus = (
    orderId: string,
    newStatus: OrderStatus,
    toastMsg?: string
  ) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );
    if (toastMsg) showToast(toastMsg, 'verified');
  };

  const handleToggleChecklist = (orderId: string, itemIdx: number) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const next = [...o.checklistVerified];
        next[itemIdx] = !next[itemIdx];
        return { ...o, checklistVerified: next };
      })
    );
  };

  const handleAddInspectionPhoto = (orderId: string, label: string, url: string) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              inspectionPhotosBefore: [...o.inspectionPhotosBefore, { label, url }],
            }
          : o
      )
    );
    showToast('Foto dokumentasi kondisi busana berhasil ditambahkan.', 'add_a_photo');
  };

  const handleUpdateStock = (garmentId: string, size: SizeKey, delta: number) => {
    setGarments((prev) =>
      prev.map((g) => {
        if (g.id !== garmentId) return g;
        return {
          ...g,
          sizes: g.sizes.map((s) =>
            s.size === size ? { ...s, stock: Math.max(0, s.stock + delta) } : s
          ),
        };
      })
    );
    showToast(`Stok ukuran ${size} diperbarui.`, 'inventory');
  };

  const handleDeleteGarment = (garmentId: string) => {
    setGarments((prev) => prev.filter((g) => g.id !== garmentId));
    showToast('Busana dihapus dari katalog sanggar.', 'delete');
  };

  const handleSaveGarment = (payload: Omit<Garment, 'id'> & { id?: string }) => {
    if (payload.id) {
      setGarments((prev) =>
        prev.map((g) => (g.id === payload.id ? { ...g, ...payload, id: g.id } : g))
      );
      showToast('Detail busana berhasil diperbarui!', 'check_circle');
    } else {
      const created: Garment = {
        ...payload,
        id: `custom-${Date.now()}`,
      };
      setGarments((prev) => [created, ...prev]);
      showToast('Busana baru berhasil diterbitkan ke katalog Malang Raya!', 'publish');
    }
  };

  const handleSwitchRole = (role: UserRole) => {
    setUser((prev) => ({ ...prev, role }));
    setOrdersRoleView(role === 'vendor' ? 'vendor' : 'consumer');
    showToast(
      `Berhasil beralih ke mode ${role === 'vendor' ? 'Vendor Sanggar' : 'Konsumen'}.`,
      'swap_horiz'
    );
  };

  // Determine active view metadata
  const isStackOpen = currentStack.type !== 'none';
  let stackTitle = '';
  if (currentStack.type === 'detail') stackTitle = 'Detail Pakaian Adat';
  if (currentStack.type === 'booking') stackTitle = 'Formulir Booking Sewa';
  if (currentStack.type === 'payment') stackTitle = 'Formulir Booking Sewa';

  const renderContent = () => {
    if (currentStack.type === 'detail') {
      const garment =
        garments.find((g) => g.id === currentStack.garmentId) || garments[0];
      return (
        <GarmentDetailPage
          garment={garment}
          isFavorite={favorites.includes(garment.id)}
          onToggleFavorite={() => handleToggleFavorite(garment.id)}
          onStartBooking={(size) => handleStartBooking(garment.id, size)}
          onShowToast={showToast}
        />
      );
    }

    if (currentStack.type === 'booking') {
      const garment =
        garments.find((g) => g.id === currentStack.garmentId) || garments[0];
      return (
        <BookingFormPage
          garment={garment}
          initialSize={currentStack.size}
          onProceedToPayment={handleProceedToPayment}
        />
      );
    }

    if (currentStack.type === 'payment') {
      const garment =
        garments.find((g) => g.id === currentStack.draft.garmentId) || garments[0];
      return (
        <PaymentBreakdownPage
          garment={garment}
          draft={currentStack.draft}
          onSubmitOrder={handleCreateOrder}
        />
      );
    }

    switch (activeTab) {
      case 'beranda':
        return (
          <HomePage
            garments={garments}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedRegion={selectedRegion}
            onNavigateToCatalog={() => handleSelectTab('koleksi')}
            onOpenGarment={handleOpenGarment}
          />
        );

      case 'koleksi':
        return (
          <CatalogPage
            garments={garments}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedRegion={selectedRegion}
            onSelectRegion={setSelectedRegion}
            onOpenGarment={handleOpenGarment}
            onQuickBook={(id) => handleStartBooking(id)}
            onShowToast={showToast}
          />
        );

      case 'pesanan':
        if (ordersRoleView === 'vendor') {
          return (
            <VendorOrdersPage
              orders={orders}
              storeSettings={storeSettings}
              onToggleStoreOpen={() => {
                setStoreSettings((s) => ({ ...s, isOpen: !s.isOpen }));
                showToast(
                  storeSettings.isOpen
                    ? 'Status sanggar diubah menjadi Tutup.'
                    : 'Status sanggar diubah menjadi Buka.',
                  'store'
                );
              }}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onToggleChecklist={handleToggleChecklist}
              onAddInspectionPhoto={handleAddInspectionPhoto}
              onSwitchToConsumerOrders={() => setOrdersRoleView('consumer')}
              onShowToast={showToast}
            />
          );
        }
        return (
          <ConsumerOrdersPage
            orders={orders}
            selectedOrderId={selectedOrderId}
            onSelectOrder={setSelectedOrderId}
            onUploadProof={handleUploadProof}
            onShowToast={showToast}
            onSwitchToVendorOrders={() => setOrdersRoleView('vendor')}
          />
        );

      case 'vendor-hub':
        return (
          <VendorCatalogPage
            garments={garments}
            storeSettings={storeSettings}
            onUpdateStock={handleUpdateStock}
            onDeleteGarment={handleDeleteGarment}
            onSaveGarment={handleSaveGarment}
            onUpdateStoreSettings={(next) => {
              setStoreSettings(next);
              showToast('Pengaturan aturan rental sanggar disimpan!', 'verified_user');
            }}
            onShowToast={showToast}
          />
        );

      case 'akun':
        return (
          <AuthAccountPage
            user={user}
            garments={garments}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
            onOpenGarment={handleOpenGarment}
            onLoginOrRegister={(profile) => {
              setUser(profile);
              setOrdersRoleView(profile.role === 'vendor' ? 'vendor' : 'consumer');
            }}
            onSwitchRole={handleSwitchRole}
            onSignOut={() => {
              setUser((u) => ({ ...u, isAuthenticated: false }));
              showToast('Anda telah keluar dari akun.', 'logout');
            }}
            onShowToast={showToast}
          />
        );
    }
  };

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      selectedRegion={selectedRegion}
      onSelectRegion={(r) => {
        setSelectedRegion(r);
        showToast('Filter wilayah diperbarui.', 'location_on');
      }}
      user={user}
      showBackHeader={isStackOpen}
      stackTitle={stackTitle}
      onBack={popStack}
      onShare={
        isStackOpen
          ? () => showToast('Tautan halaman disalin untuk dibagikan!', 'share')
          : undefined
      }
      hideBottomNav={isStackOpen}
      toastMessage={toast?.message || null}
      toastIcon={toast?.icon}
      onDismissToast={() => setToast(null)}
      notifications={notifications}
      onMarkAllRead={() =>
        setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })))
      }
    >
      {renderContent()}
    </AppShell>
  );
}

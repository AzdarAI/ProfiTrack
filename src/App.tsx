import React, { useCallback, useEffect, useState } from 'react';
import type {
  AppPage,
  CartItem,
  ExpenseCategory,
  IncomeChannel,
  PaymentMethod,
  Pemasukan,
  Pengguna,
  Produk,
  ProductCategory,
  ProfiTrackDB,
  ThemeMode,
  ToastItem,
  ViewRole,
} from './types';
import { DOYAMI_PROFILE } from './data/doyami';
import {
  buildDetailItems,
  calcCashSummary,
  canAccessPage,
  generateKodeTransaksi,
} from './utils/finance';
import {
  loadCart,
  loadDB,
  loadSession,
  loadTheme,
  resetDB,
  saveCart,
  saveDB,
  saveSession,
  saveTheme,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/UI';
import { ErrorPageView, LoginView, ProfileView } from './components/AuthView';
import { NotaModal } from './components/NotaModal';
import { OwnerDashboard } from './components/OwnerDashboard';
import { OwnerPemasukanView, OwnerPengeluaranView } from './components/OwnerTransactions';
import { OwnerProductsView } from './components/OwnerProducts';
import { OwnerReportsView, OwnerUsersView } from './components/OwnerReportsAndUsers';
import {
  AdminDaftarMenuView,
  AdminInputPemasukanView,
  AdminInputPengeluaranView,
  AdminRiwayatView,
  AdminRingkasanView,
} from './components/AdminViews';
import { CartDrawer, EtalasePublikView, TentangDoyamiView } from './components/PublicViews';

export default function App() {
  const [db, setDb] = useState<ProfiTrackDB>(() => loadDB());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [role, setRole] = useState<ViewRole>(() => {
    const params = new URLSearchParams(window.location.search);
    const rq = params.get('role');
    if (rq === 'guest' || rq === 'admin' || rq === 'owner') return rq;
    const saved = loadSession();
    return saved?.role || 'owner';
  });
  const [userId, setUserId] = useState<number | null>(() => {
    const saved = loadSession();
    if (saved && saved.userId !== undefined) return saved.userId;
    return 1;
  });
  const [page, setPage] = useState<AppPage>(() => {
    const params = new URLSearchParams(window.location.search);
    const rq = params.get('role');
    const saved = loadSession();
    const initialRole: ViewRole =
      rq === 'guest' || rq === 'admin' || rq === 'owner'
        ? rq
        : saved?.role || 'owner';
    const pq = params.get('page') as AppPage | null;
    if (pq) {
      if (
        pq === 'login' ||
        pq === 'katalog' ||
        pq === 'tentang' ||
        pq === '403' ||
        pq === '404'
      ) {
        return pq;
      }
      return canAccessPage(initialRole, pq) ? pq : '403';
    }
    if (initialRole === 'guest') return 'katalog';
    if (initialRole === 'admin') return 'ringkasan';
    return 'dashboard';
  });

  const [progress, setProgress] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [notaTr, setNotaTr] = useState<Pemasukan | null>(null);
  const [cart, setCart] = useState<CartItem[]>(() => loadCart());
  const [cartOpen, setCartOpen] = useState(false);

  const currentUser: Pengguna | null =
    role === 'guest'
      ? null
      : db.pengguna.find((u) => u.id_pengguna === userId && u.peran === role) ||
        db.pengguna.find((u) => u.peran === role && u.status_aktif) ||
        db.pengguna.find((u) => u.peran === role) ||
        db.pengguna[0] ||
        null;

  // Sync theme to <html data-theme="...">
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    saveTheme(theme);
  }, [theme]);

  // Persist DB to localStorage
  useEffect(() => {
    saveDB(db);
  }, [db]);

  // Persist buyer cart to localStorage
  useEffect(() => {
    saveCart(cart);
  }, [cart]);

  // Persist session
  useEffect(() => {
    saveSession({ role, userId: currentUser?.id_pengguna || null });
  }, [role, currentUser?.id_pengguna]);

  const notify = useCallback(
    (message: string, tone: ToastItem['tone'] = 'ok') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3400);
    },
    []
  );

  const triggerProgress = useCallback(() => {
    setProgress(25);
    setTimeout(() => setProgress(78), 70);
    setTimeout(() => setProgress(100), 170);
    setTimeout(() => setProgress(0), 340);
  }, []);

  const navigate = useCallback(
    (nextPage: AppPage) => {
      triggerProgress();
      if (nextPage === 'login' || nextPage === 'katalog' || nextPage === 'tentang') {
        setPage(nextPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (!canAccessPage(role, nextPage)) {
        setPage('403');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      setPage(nextPage);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [role, triggerProgress]
  );

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'oat' : 'dark';
      notify(
        `Tema aktif: ${
          next === 'dark' ? 'Dark Moringa & Turmeric Gold' : 'Warm Oat & Turmeric'
        }`,
        'info'
      );
      return next;
    });
  };

  const handleLoginSuccess = (user: Pengguna) => {
    setRole(user.peran);
    setUserId(user.id_pengguna);
    setPage(user.peran === 'owner' ? 'dashboard' : 'ringkasan');
    triggerProgress();
    notify(`Selamat datang, ${user.nama}!`, 'ok');
  };

  const handleLogout = () => {
    setPage('login');
    triggerProgress();
    notify('Silakan pilih akun Owner, Admin, atau Etalase Publik.', 'info');
  };

  const handleOpenGuestCatalog = () => {
    setRole('guest');
    setUserId(null);
    setPage('katalog');
    triggerProgress();
  };

  const handleResetDemo = () => {
    const fresh = resetDB();
    setDb(fresh);
    notify('Data demo berhasil dikembalikan ke kondisi awal.', 'ok');
  };

  // --- Buyer Cart Handlers ---
  const addToCart = (product: Produk, qty = 1) => {
    const addQty = Math.max(1, Math.floor(qty));
    setCart((prev) => {
      const existing = prev.find((c) => c.id_produk === product.id_produk);
      if (existing) {
        return prev.map((c) =>
          c.id_produk === product.id_produk ? { ...c, qty: c.qty + addQty } : c
        );
      }
      return [...prev, { id_produk: product.id_produk, qty: addQty }];
    });
    notify(`${product.nama_produk} ditambahkan ke keranjang (${addQty}).`, 'ok');
  };

  const updateCartQty = (productId: number, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((c) => c.id_produk !== productId));
      return;
    }
    setCart((prev) =>
      prev.map((c) => (c.id_produk === productId ? { ...c, qty } : c))
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((c) => c.id_produk !== productId));
    notify('Item dihapus dari keranjang.', 'info');
  };

  const clearCart = () => {
    setCart([]);
    notify('Keranjang pesanan dikosongkan.', 'info');
  };

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);

  // --- CRUD Handlers ---
  const nextSeqId = (arr: number[]) => (arr.length ? Math.max(...arr) + 1 : 1);

  const addIncomeManual = (payload: {
    tanggal: string;
    kanal: IncomeChannel;
    metode_bayar: PaymentMethod;
    nominal_total: number;
    keterangan: string;
  }) => {
    const newId = nextSeqId(db.pemasukan.map((x) => x.id_pemasukan));
    const kode = generateKodeTransaksi(
      'IN',
      payload.tanggal,
      db.pemasukan.map((x) => x.kode_transaksi)
    );
    const created: Pemasukan = {
      id_pemasukan: newId,
      kode_transaksi: kode,
      id_pengguna: currentUser?.id_pengguna || 1,
      tanggal: payload.tanggal,
      kanal: payload.kanal,
      metode_bayar: payload.metode_bayar,
      keterangan: payload.keterangan,
      nominal_total: payload.nominal_total,
      status_validasi: role === 'owner' ? 'Terverifikasi' : 'Menunggu Cek',
      items: [],
    };
    setDb((prev) => ({ ...prev, pemasukan: [...prev.pemasukan, created] }));
    notify(`Pemasukan ${kode} berhasil dicatat.`, 'ok');
    if (role === 'admin') setNotaTr(created);
  };

  const addIncomePOS = (payload: {
    tanggal: string;
    kanal: IncomeChannel;
    metode_bayar: PaymentMethod;
    keterangan: string;
    cart: { id_produk: number; qty: number }[];
  }) => {
    const newId = nextSeqId(db.pemasukan.map((x) => x.id_pemasukan));
    const kode = generateKodeTransaksi(
      'IN',
      payload.tanggal,
      db.pemasukan.map((x) => x.kode_transaksi)
    );
    const { items, total } = buildDetailItems(payload.cart, db.produk, newId);
    if (!items.length || total <= 0) {
      notify('Keranjang nota masih kosong.', 'warn');
      return;
    }
    const created: Pemasukan = {
      id_pemasukan: newId,
      kode_transaksi: kode,
      id_pengguna: currentUser?.id_pengguna || 2,
      tanggal: payload.tanggal,
      kanal: payload.kanal,
      metode_bayar: payload.metode_bayar,
      keterangan: payload.keterangan,
      nominal_total: total,
      status_validasi: role === 'owner' ? 'Terverifikasi' : 'Menunggu Cek',
      items,
    };
    setDb((prev) => ({ ...prev, pemasukan: [...prev.pemasukan, created] }));
    notify(`Transaksi ${kode} tersimpan (${items.length} item).`, 'ok');
    setNotaTr(created);
  };

  const editIncome = (
    id: number,
    payload: {
      tanggal: string;
      kanal: IncomeChannel;
      metode_bayar: PaymentMethod;
      nominal_total: number;
      keterangan: string;
    }
  ) => {
    setDb((prev) => ({
      ...prev,
      pemasukan: prev.pemasukan.map((x) =>
        x.id_pemasukan === id ? { ...x, ...payload } : x
      ),
    }));
    notify('Data pemasukan diperbarui.', 'ok');
  };

  const deleteIncome = (id: number) => {
    setDb((prev) => ({
      ...prev,
      pemasukan: prev.pemasukan.filter((x) => x.id_pemasukan !== id),
    }));
    notify('Transaksi pemasukan dihapus.', 'warn');
  };

  const verifyIncome = (id: number) => {
    setDb((prev) => ({
      ...prev,
      pemasukan: prev.pemasukan.map((x) =>
        x.id_pemasukan === id ? { ...x, status_validasi: 'Terverifikasi' } : x
      ),
    }));
    notify('Transaksi pemasukan ditandai Terverifikasi.', 'ok');
  };

  const addExpense = (payload: {
    tanggal: string;
    kategori: ExpenseCategory;
    nominal: number;
    keterangan: string;
    bukti_nota: string;
    bukti_preview?: string;
  }) => {
    const newId = nextSeqId(db.pengeluaran.map((x) => x.id_pengeluaran));
    const kode = generateKodeTransaksi(
      'OUT',
      payload.tanggal,
      db.pengeluaran.map((x) => x.kode_transaksi)
    );
    const created = {
      id_pengeluaran: newId,
      kode_transaksi: kode,
      id_pengguna: currentUser?.id_pengguna || 1,
      tanggal: payload.tanggal,
      kategori: payload.kategori,
      keterangan: payload.keterangan,
      bukti_nota: payload.bukti_nota,
      bukti_preview: payload.bukti_preview,
      nominal: payload.nominal,
      status_validasi: (role === 'owner' ? 'Terverifikasi' : 'Menunggu Cek') as
        | 'Terverifikasi'
        | 'Menunggu Cek',
    };
    setDb((prev) => ({ ...prev, pengeluaran: [...prev.pengeluaran, created] }));
    notify(`Pengeluaran ${kode} berhasil dicatat.`, 'ok');
  };

  const editExpense = (
    id: number,
    payload: {
      tanggal: string;
      kategori: ExpenseCategory;
      nominal: number;
      keterangan: string;
      bukti_nota: string;
      bukti_preview?: string;
    }
  ) => {
    setDb((prev) => ({
      ...prev,
      pengeluaran: prev.pengeluaran.map((x) =>
        x.id_pengeluaran === id ? { ...x, ...payload } : x
      ),
    }));
    notify('Catatan pengeluaran diperbarui.', 'ok');
  };

  const deleteExpense = (id: number) => {
    setDb((prev) => ({
      ...prev,
      pengeluaran: prev.pengeluaran.filter((x) => x.id_pengeluaran !== id),
    }));
    notify('Catatan pengeluaran dihapus.', 'warn');
  };

  const verifyExpense = (id: number) => {
    setDb((prev) => ({
      ...prev,
      pengeluaran: prev.pengeluaran.map((x) =>
        x.id_pengeluaran === id ? { ...x, status_validasi: 'Terverifikasi' } : x
      ),
    }));
    notify('Pengeluaran ditandai Terverifikasi.', 'ok');
  };

  const saveProduct = (
    editingId: number | null,
    data: {
      nama_produk: string;
      kategori: ProductCategory;
      harga_jual: number;
      kemasan: string;
      komposisi: string;
      label_info: string[];
      foto_produk?: string;
    }
  ) => {
    if (editingId) {
      setDb((prev) => ({
        ...prev,
        produk: prev.produk.map((p) =>
          p.id_produk === editingId ? { ...p, ...data } : p
        ),
      }));
      notify('Data menu berhasil diperbarui.', 'ok');
    } else {
      const newId = nextSeqId(db.produk.map((p) => p.id_produk));
      setDb((prev) => ({
        ...prev,
        produk: [
          ...prev.produk,
          {
            id_produk: newId,
            ...data,
            sumber_data: 'Input Owner ProfiTrack',
            status_aktif: true,
          },
        ],
      }));
      notify(`Menu "${data.nama_produk}" ditambahkan ke Katalog & POS.`, 'ok');
    }
  };

  const toggleProductActive = (id: number) => {
    setDb((prev) => ({
      ...prev,
      produk: prev.produk.map((p) =>
        p.id_produk === id ? { ...p, status_aktif: !p.status_aktif } : p
      ),
    }));
    notify('Status aktif produk berhasil diperbarui.', 'info');
  };

  const addAdminUser = (payload: {
    nama: string;
    username: string;
    no_telepon: string;
    password: string;
  }): string | null => {
    if (db.pengguna.some((u) => u.username === payload.username)) {
      return `Username "${payload.username}" sudah digunakan.`;
    }
    const newId = nextSeqId(db.pengguna.map((u) => u.id_pengguna));
    setDb((prev) => ({
      ...prev,
      pengguna: [
        ...prev.pengguna,
        {
          id_pengguna: newId,
          nama: payload.nama,
          username: payload.username,
          password: payload.password,
          peran: 'admin',
          no_telepon: payload.no_telepon,
          status_aktif: true,
          dibuat_pada: new Date().toISOString().slice(0, 19).replace('T', ' '),
        },
      ],
    }));
    notify(`Akun Admin "${payload.username}" ditambahkan.`, 'ok');
    return null;
  };

  const resetUserPassword = (id: number, newPass: string) => {
    setDb((prev) => ({
      ...prev,
      pengguna: prev.pengguna.map((u) =>
        u.id_pengguna === id ? { ...u, password: newPass } : u
      ),
    }));
    notify('Password pengguna berhasil direset.', 'ok');
  };

  const toggleUserActive = (id: number) => {
    if (id === currentUser?.id_pengguna) {
      notify('Owner tidak dapat menonaktifkan akun sendiri.', 'warn');
      return;
    }
    setDb((prev) => ({
      ...prev,
      pengguna: prev.pengguna.map((u) =>
        u.id_pengguna === id ? { ...u, status_aktif: !u.status_aktif } : u
      ),
    }));
    notify('Status aktif akun pengguna diperbarui.', 'info');
  };

  const saveOwnProfile = (patch: {
    nama: string;
    no_telepon: string;
    passwordBaru?: string;
  }) => {
    if (!currentUser) return;
    setDb((prev) => ({
      ...prev,
      pengguna: prev.pengguna.map((u) =>
        u.id_pengguna === currentUser.id_pengguna
          ? {
              ...u,
              nama: patch.nama,
              no_telepon: patch.no_telepon,
              password: patch.passwordBaru || u.password,
            }
          : u
      ),
    }));
    notify('Profil & password Anda berhasil diperbarui.', 'ok');
  };

  const counts = calcCashSummary(db.pemasukan, db.pengeluaran);
  const kasirNama =
    (notaTr &&
      db.pengguna.find((u) => u.id_pengguna === notaTr.id_pengguna)?.nama) ||
    currentUser?.nama ||
    'Admin';

  const showNavbar = page !== 'login';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Progress Bar */}
      <div
        className="pt-progress no-print"
        style={{
          width: `${progress}%`,
          opacity: progress > 0 ? 1 : 0,
        }}
      />

      {showNavbar && (
        <Navbar
          role={role}
          page={page}
          currentUser={currentUser}
          theme={theme}
          unverifiedIn={counts.unverifiedMasuk}
          unverifiedOut={counts.unverifiedKeluar}
          cartCount={totalCartCount}
          onOpenCart={() => setCartOpen(true)}
          onNavigate={navigate}
          onToggleTheme={handleToggleTheme}
          onOpenLogin={() => setPage('login')}
          onLogout={handleLogout}
          onOpenGuestCatalog={handleOpenGuestCatalog}
        />
      )}

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8 print-hide-for-nota">
        <div key={`${role}-${page}`} className="pt-anim-page">
        {page === 'login' && (
          <LoginView
            users={db.pengguna}
            theme={theme}
            onLoginSuccess={handleLoginSuccess}
            onOpenGuestCatalog={handleOpenGuestCatalog}
            onToggleTheme={handleToggleTheme}
          />
        )}

        {page === '403' && (
          <ErrorPageView
            code="403"
            onBack={() =>
              navigate(
                role === 'owner'
                  ? 'dashboard'
                  : role === 'admin'
                    ? 'ringkasan'
                    : 'katalog'
              )
            }
          />
        )}

        {page === '404' && (
          <ErrorPageView
            code="404"
            onBack={() =>
              navigate(
                role === 'owner'
                  ? 'dashboard'
                  : role === 'admin'
                    ? 'ringkasan'
                    : 'katalog'
              )
            }
          />
        )}

        {page === 'katalog' && (
          <EtalasePublikView
            products={db.produk}
            cart={cart}
            onAddToCart={addToCart}
            onOpenCart={() => setCartOpen(true)}
            onOpenAbout={() => navigate('tentang')}
            onNotify={notify}
          />
        )}

        {page === 'tentang' && <TentangDoyamiView onNotify={notify} />}

        {page === 'profil' && currentUser && (
          <ProfileView user={currentUser} onSave={saveOwnProfile} />
        )}

        {/* Owner Pages */}
        {page === 'dashboard' && canAccessPage(role, 'dashboard') && (
          <OwnerDashboard
            incomes={db.pemasukan}
            expenses={db.pengeluaran}
            products={db.produk}
            onNavigate={navigate}
            onOpenNota={(tr) => setNotaTr(tr)}
          />
        )}

        {page === 'pemasukan' && canAccessPage(role, 'pemasukan') && (
          <OwnerPemasukanView
            incomes={db.pemasukan}
            users={db.pengguna}
            onAdd={addIncomeManual}
            onEdit={editIncome}
            onDelete={deleteIncome}
            onVerify={verifyIncome}
            onOpenNota={(tr) => setNotaTr(tr)}
          />
        )}

        {page === 'pengeluaran' && canAccessPage(role, 'pengeluaran') && (
          <OwnerPengeluaranView
            expenses={db.pengeluaran}
            users={db.pengguna}
            onAdd={addExpense}
            onEdit={editExpense}
            onDelete={deleteExpense}
            onVerify={verifyExpense}
          />
        )}

        {page === 'produk' && canAccessPage(role, 'produk') && (
          <OwnerProductsView
            products={db.produk}
            onSave={saveProduct}
            onToggleActive={toggleProductActive}
          />
        )}

        {page === 'laporan' && canAccessPage(role, 'laporan') && (
          <OwnerReportsView
            db={db}
            onNotify={notify}
            onResetDemo={handleResetDemo}
          />
        )}

        {page === 'pengguna' && canAccessPage(role, 'pengguna') && (
          <OwnerUsersView
            users={db.pengguna}
            currentUserId={currentUser?.id_pengguna || 1}
            onAddAdmin={addAdminUser}
            onResetPassword={resetUserPassword}
            onToggleActive={toggleUserActive}
          />
        )}

        {page === 'profil_usaha' && canAccessPage(role, 'profil_usaha') && (
          <TentangDoyamiView onNotify={notify} isOwnerView />
        )}

        {/* Admin Pages */}
        {page === 'ringkasan' && canAccessPage(role, 'ringkasan') && currentUser && (
          <AdminRingkasanView
            currentUser={currentUser}
            incomes={db.pemasukan}
            expenses={db.pengeluaran}
            products={db.produk}
            onNavigate={navigate}
          />
        )}

        {page === 'input_pemasukan' && canAccessPage(role, 'input_pemasukan') && (
          <AdminInputPemasukanView
            products={db.produk}
            onSubmitPOS={addIncomePOS}
            onSubmitManual={addIncomeManual}
          />
        )}

        {page === 'input_pengeluaran' && canAccessPage(role, 'input_pengeluaran') && (
          <AdminInputPengeluaranView
            onSubmit={(payload) => {
              addExpense(payload);
              navigate('riwayat');
            }}
          />
        )}

        {page === 'riwayat' && canAccessPage(role, 'riwayat') && (
          <AdminRiwayatView
            incomes={db.pemasukan}
            expenses={db.pengeluaran}
            onOpenNota={(tr) => setNotaTr(tr)}
          />
        )}

        {page === 'daftar_menu' && canAccessPage(role, 'daftar_menu') && (
          <AdminDaftarMenuView products={db.produk} />
        )}

        {page !== 'login' &&
          page !== '403' &&
          page !== '404' &&
          page !== 'katalog' &&
          page !== 'tentang' &&
          !canAccessPage(role, page) && (
            <ErrorPageView
              code="403"
              onBack={() =>
                navigate(
                  role === 'owner'
                    ? 'dashboard'
                    : role === 'admin'
                      ? 'ringkasan'
                      : 'katalog'
                )
              }
            />
          )}
        </div>
      </main>

      <footer
        className="no-print py-5 px-4 text-center text-xs font-mono-tabular"
        style={{ borderTop: '1px solid var(--border)', color: 'var(--muted)' }}
      >
        ProfiTrack · {DOYAMI_PROFILE.nama} &ldquo;{DOYAMI_PROFILE.tagline}&rdquo; ·{' '}
        {DOYAMI_PROFILE.konteksAkademik}
      </footer>

      <NotaModal
        transaksi={notaTr}
        products={db.produk}
        kasirNama={kasirNama}
        onClose={() => setNotaTr(null)}
      />

      <CartDrawer
        open={cartOpen}
        cart={cart}
        products={db.produk}
        onClose={() => setCartOpen(false)}
        onUpdateQty={updateCartQty}
        onRemove={removeFromCart}
        onClear={clearCart}
        onNotify={notify}
      />

      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}

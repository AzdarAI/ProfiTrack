import React, { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, LogOut, Menu, Moon, ShoppingCart, Sun, User, X } from 'lucide-react';
import type { AppPage, Pengguna, ThemeMode, ViewRole } from '../types';
import { BrandLogo } from './UI';
import { DOYAMI_PROFILE } from '../data/doyami';

interface NavLinkItem {
  id: AppPage;
  label: string;
  badge?: number;
}

interface NavbarProps {
  role: ViewRole;
  page: AppPage;
  currentUser: Pengguna | null;
  theme: ThemeMode;
  unverifiedIn: number;
  unverifiedOut: number;
  cartCount?: number;
  onOpenCart?: () => void;
  onNavigate: (page: AppPage) => void;
  onToggleTheme: () => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onOpenGuestCatalog: () => void;
}

export function Navbar({
  role,
  page,
  currentUser,
  theme,
  unverifiedIn,
  unverifiedOut,
  cartCount = 0,
  onOpenCart,
  onNavigate,
  onToggleTheme,
  onOpenLogin,
  onLogout,
  onOpenGuestCatalog,
}: NavbarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);

  const totalUnverified = unverifiedIn + unverifiedOut;

  let primaryLinks: NavLinkItem[] = [];
  let moreLinks: NavLinkItem[] = [];

  if (role === 'owner') {
    primaryLinks = [
      { id: 'dashboard', label: 'Dashboard' },
      { id: 'pemasukan', label: 'Pemasukan', badge: unverifiedIn },
      { id: 'pengeluaran', label: 'Pengeluaran', badge: unverifiedOut },
      { id: 'produk', label: 'Menu' },
    ];
    moreLinks = [
      { id: 'laporan', label: 'Laporan & Ekspor' },
      { id: 'pengguna', label: 'Kelola Pengguna' },
      { id: 'profil_usaha', label: 'Profil & Jejak Doyami' },
    ];
  } else if (role === 'admin') {
    primaryLinks = [
      { id: 'ringkasan', label: 'Ringkasan' },
      { id: 'input_pemasukan', label: 'Uang Masuk' },
      { id: 'input_pengeluaran', label: 'Uang Keluar' },
      { id: 'riwayat', label: 'Riwayat' },
    ];
    moreLinks = [
      { id: 'daftar_menu', label: 'Referensi Harga Menu' },
      { id: 'profil', label: 'Profil Saya' },
    ];
  } else {
    primaryLinks = [
      { id: 'katalog', label: 'Katalog Menu' },
      { id: 'tentang', label: 'Tentang Doyami' },
    ];
  }

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setMoreOpen(false);
        setProfileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMoreOpen(false);
        setProfileOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleNavClick = (id: AppPage) => {
    setMoreOpen(false);
    setProfileOpen(false);
    setDrawerOpen(false);
    onNavigate(id);
  };

  const homePage: AppPage =
    role === 'owner' ? 'dashboard' : role === 'admin' ? 'ringkasan' : 'katalog';

  const firstName = currentUser?.nama ? currentUser.nama.split(' ')[0] : 'Akun';

  return (
    <div ref={navRef} className="no-print sticky top-0 z-[100]">
      {/* Desktop Top Horizontal Navbar (>= 768px) — Tanpa Sidebar */}
      <header className="hidden md:flex pt-header h-16 px-6 items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => handleNavClick(homePage)}
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap text-left"
          aria-label="Beranda ProfiTrack"
        >
          <span
            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            <BrandLogo className="w-5 h-5" />
          </span>
          <span className="text-lg font-extrabold tracking-tight">ProfiTrack</span>
        </button>

        <nav className="flex items-center gap-1 flex-1 justify-center min-w-0" aria-label="Navigasi utama">
          {primaryLinks.map((item) => {
            const active = page === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className="relative h-16 px-3.5 flex items-center gap-2 text-sm font-semibold whitespace-nowrap shrink-0 transition-opacity hover:opacity-100"
                style={{ opacity: active ? 1 : 0.82 }}
                aria-current={active ? 'page' : undefined}
              >
                <span>{item.label}</span>
                {item.badge ? (
                  <span
                    className="px-1.5 py-0.5 rounded-full font-mono-tabular text-[10px] font-bold leading-none"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                  >
                    {item.badge}
                  </span>
                ) : null}
                {active && (
                  <span
                    className="pt-anim-tab-bar absolute left-3 right-3 bottom-0 h-[3px] rounded-t"
                    style={{
                      backgroundColor:
                        theme === 'oat' ? 'var(--header-text)' : 'var(--highlight)',
                    }}
                  />
                )}
              </button>
            );
          })}

          {moreLinks.length > 0 && (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen((v) => !v);
                  setProfileOpen(false);
                }}
                aria-expanded={moreOpen}
                className="h-16 px-3.5 flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-opacity hover:opacity-100"
                style={{
                  opacity: moreLinks.some((m) => m.id === page) ? 1 : 0.82,
                }}
              >
                <span>Lainnya</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${moreOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {moreOpen && (
                <div
                  className="pt-anim-dropdown absolute left-0 top-[calc(100%-2px)] w-60 pt-surface rounded-xl p-1.5 flex flex-col gap-0.5 z-[150]"
                  style={{ borderColor: 'var(--border-strong)', color: 'var(--text)' }}
                >
                  {moreLinks.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleNavClick(m.id)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        page === m.id ? 'pt-status-ok' : 'hover:opacity-90'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                  {role === 'owner' && (
                    <>
                      <div className="my-1" style={{ borderTop: '1px solid var(--border)' }} />
                      <button
                        type="button"
                        onClick={() => {
                          setMoreOpen(false);
                          onOpenGuestCatalog();
                        }}
                        className="w-full text-left px-3 py-2 rounded-lg text-xs font-semibold hover:opacity-90"
                      >
                        Lihat Etalase Publik
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            className="h-9 w-9 rounded-lg flex items-center justify-center border transition-all duration-200 hover:scale-105 active:scale-95"
            style={{
              borderColor: 'rgba(220, 229, 211, 0.28)',
              backgroundColor: 'rgba(24, 36, 21, 0.16)',
            }}
            aria-label={
              theme === 'dark' ? 'Ganti ke tema Warm Oat' : 'Ganti ke tema Dark Moringa'
            }
            title={theme === 'dark' ? 'Warm Oat & Turmeric' : 'Dark Moringa & Gold'}
          >
            <span key={theme} className="pt-anim-icon-swap flex items-center justify-center">
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </span>
          </button>

          {role !== 'guest' && (
            <>
              <button
                type="button"
                onClick={() =>
                  handleNavClick(role === 'owner' ? 'pemasukan' : 'riwayat')
                }
                className="relative h-9 w-9 rounded-lg flex items-center justify-center border transition-opacity hover:opacity-95"
                style={{
                  borderColor: 'rgba(220, 229, 211, 0.28)',
                  backgroundColor: 'rgba(24, 36, 21, 0.16)',
                }}
                aria-label={`Notifikasi ${totalUnverified} transaksi menunggu cek`}
              >
                <Bell className="w-4 h-4" />
                {totalUnverified > 0 && (
                  <span
                    key={totalUnverified}
                    className="pt-anim-pop absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full font-mono-tabular text-[10px] font-bold flex items-center justify-center"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: 'var(--accent-text)',
                      border: '1px solid var(--header-bg)',
                    }}
                  >
                    {totalUnverified}
                  </span>
                )}
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((v) => !v);
                    setMoreOpen(false);
                  }}
                  aria-expanded={profileOpen}
                  className="h-9 px-3 rounded-lg flex items-center gap-1.5 text-xs font-bold border whitespace-nowrap"
                  style={{
                    borderColor: 'rgba(220, 229, 211, 0.28)',
                    backgroundColor: 'rgba(24, 36, 21, 0.16)',
                  }}
                >
                  <span>{firstName}</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {profileOpen && (
                  <div
                    className="pt-anim-dropdown absolute right-0 top-[calc(100%+6px)] w-60 pt-surface rounded-xl p-1.5 z-[150]"
                    style={{ borderColor: 'var(--border-strong)', color: 'var(--text)' }}
                  >
                    <div
                      className="px-3 py-2 mb-1"
                      style={{ borderBottom: '1px solid var(--border)' }}
                    >
                      <div className="text-xs font-bold truncate">
                        {currentUser?.nama || 'Pengguna'}
                      </div>
                      <div
                        className="text-[11px] font-mono-tabular mt-0.5"
                        style={{ color: 'var(--muted)' }}
                      >
                        Peran: {role.toUpperCase()}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNavClick('profil')}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold hover:opacity-90"
                    >
                      <User className="w-3.5 h-3.5" />
                      Profil & Ganti Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold"
                      style={{ color: 'var(--danger-text)' }}
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Keluar / Ganti Peran
                    </button>
                  </div>
                )}
              </div>
            </>
          )}

          {role === 'guest' && (
            <>
              {onOpenCart && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="relative h-9 px-3 rounded-lg flex items-center gap-1.5 text-xs font-bold border whitespace-nowrap transition-opacity hover:opacity-95"
                  style={{
                    borderColor: 'rgba(220, 229, 211, 0.28)',
                    backgroundColor: 'rgba(24, 36, 21, 0.16)',
                  }}
                  aria-label={`Keranjang belanja ${cartCount} item`}
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Keranjang</span>
                  {cartCount > 0 && (
                    <span
                      key={cartCount}
                      className="pt-anim-pop min-w-[18px] h-[18px] px-1 rounded-full font-mono-tabular text-[10px] font-bold flex items-center justify-center"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-text)',
                      }}
                    >
                      {cartCount}
                    </span>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={onOpenLogin}
                className="pt-btn-cta h-9 px-4 rounded-lg text-xs font-bold whitespace-nowrap"
              >
                Masuk Staff
              </button>
            </>
          )}
        </div>
      </header>

      {/* Mobile Header (< 768px) — Hamburger Menu */}
      <header className="flex md:hidden pt-header h-14 px-3 items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-expanded={drawerOpen}
          aria-label="Buka menu navigasi"
          className="w-10 h-10 rounded-lg flex items-center justify-center border shrink-0"
          style={{
            borderColor: 'rgba(220, 229, 211, 0.28)',
            backgroundColor: 'rgba(24, 36, 21, 0.16)',
          }}
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => handleNavClick(homePage)}
          className="flex items-center gap-2 whitespace-nowrap"
        >
          <span
            className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
          >
            <BrandLogo className="w-4 h-4" />
          </span>
          <span className="text-base font-extrabold tracking-tight">ProfiTrack</span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          {role !== 'guest' ? (
            <button
              type="button"
              onClick={() =>
                handleNavClick(role === 'owner' ? 'pemasukan' : 'riwayat')
              }
              aria-label={`Notifikasi ${totalUnverified} menunggu cek`}
              className="relative w-10 h-10 rounded-lg flex items-center justify-center border"
              style={{
                borderColor: 'rgba(220, 229, 211, 0.28)',
                backgroundColor: 'rgba(24, 36, 21, 0.16)',
              }}
            >
              <Bell className="w-4 h-4" />
              {totalUnverified > 0 && (
                <span
                  className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full font-mono-tabular text-[10px] font-bold flex items-center justify-center"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: 'var(--accent-text)',
                  }}
                >
                  {totalUnverified}
                </span>
              )}
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              {onOpenCart && (
                <button
                  type="button"
                  onClick={onOpenCart}
                  aria-label={`Keranjang belanja ${cartCount} item`}
                  className="relative w-10 h-10 rounded-lg flex items-center justify-center border"
                  style={{
                    borderColor: 'rgba(220, 229, 211, 0.28)',
                    backgroundColor: 'rgba(24, 36, 21, 0.16)',
                  }}
                >
                  <ShoppingCart className="w-4 h-4" />
                  {cartCount > 0 && (
                    <span
                      key={cartCount}
                      className="pt-anim-pop absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full font-mono-tabular text-[10px] font-bold flex items-center justify-center"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-text)',
                      }}
                    >
                      {cartCount}
                    </span>
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={onOpenLogin}
                className="pt-btn-cta px-3 h-9 rounded-lg text-xs font-bold whitespace-nowrap"
              >
                Masuk
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[220] md:hidden">
          <div
            className="absolute inset-0 pt-anim-fade"
            style={{ backgroundColor: 'var(--backdrop)' }}
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            aria-label="Menu navigasi mobile"
            className="absolute top-0 left-0 bottom-0 w-[290px] max-w-[85vw] pt-surface pt-anim-drawer flex flex-col"
            style={{ borderRight: '1px solid var(--border-strong)', color: 'var(--text)' }}
          >
            <div className="pt-header px-4 h-14 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="w-7 h-7 rounded-md flex items-center justify-center"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
                >
                  <BrandLogo className="w-4 h-4" />
                </span>
                <span className="font-extrabold text-sm">ProfiTrack</span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Tutup menu navigasi"
                className="w-9 h-9 rounded-lg flex items-center justify-center border"
                style={{ borderColor: 'rgba(220, 229, 211, 0.28)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 m-3 rounded-xl pt-surface-alt">
              <div className="text-sm font-bold truncate">
                {role === 'guest' ? 'Pengunjung Publik' : currentUser?.nama || 'Staff'}
              </div>
              <div className="text-[11px] font-mono-tabular mt-0.5" style={{ color: 'var(--muted)' }}>
                {role === 'guest'
                  ? DOYAMI_PROFILE.nama
                  : `Peran: ${role.toUpperCase()}`}
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 pb-3 flex flex-col gap-1">
              {[...primaryLinks, ...moreLinks].map((item) => {
                const active = page === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full min-h-[44px] px-3 rounded-lg flex items-center justify-between text-sm font-semibold text-left ${
                      active ? 'pt-btn-hi' : 'hover:opacity-90'
                    }`}
                  >
                    <span>{item.label}</span>
                    {item.badge ? (
                      <span
                        className="px-2 py-0.5 rounded-full font-mono-tabular text-[11px] font-bold"
                        style={{
                          backgroundColor: 'var(--accent)',
                          color: 'var(--accent-text)',
                        }}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}

              {role === 'guest' && onOpenCart && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenCart();
                  }}
                  className="w-full min-h-[44px] px-3 rounded-lg flex items-center justify-between text-sm font-semibold text-left"
                >
                  <span className="inline-flex items-center gap-2">
                    <ShoppingCart className="w-4 h-4" />
                    Keranjang Pesanan
                  </span>
                  {cartCount > 0 && (
                    <span
                      className="px-2 py-0.5 rounded-full font-mono-tabular text-[11px] font-bold"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: 'var(--accent-text)',
                      }}
                    >
                      {cartCount}
                    </span>
                  )}
                </button>
              )}

              {role === 'owner' && (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenGuestCatalog();
                  }}
                  className="w-full min-h-[44px] px-3 rounded-lg flex items-center text-sm font-semibold text-left"
                >
                  Lihat Etalase Publik
                </button>
              )}

              <div className="my-2" style={{ borderTop: '1px solid var(--border)' }} />

              <button
                type="button"
                onClick={onToggleTheme}
                className="w-full min-h-[44px] px-3 rounded-lg flex items-center gap-2 text-sm font-semibold text-left"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                <span>
                  Tema: {theme === 'dark' ? 'Dark Moringa & Gold' : 'Warm Oat & Turmeric'}
                </span>
              </button>
            </nav>

            <div className="p-3" style={{ borderTop: '1px solid var(--border)' }}>
              {role === 'guest' ? (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onOpenLogin();
                  }}
                  className="pt-btn-cta w-full py-2.5 rounded-lg text-sm font-bold"
                >
                  Masuk Owner / Admin
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    onLogout();
                  }}
                  className="pt-btn-cta w-full py-2.5 rounded-lg text-sm font-bold"
                >
                  Keluar / Ganti Peran
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

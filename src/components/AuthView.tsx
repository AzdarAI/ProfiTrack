import React, { useState } from 'react';
import { Eye, EyeOff, ShieldAlert, Store, UserCheck } from 'lucide-react';
import type { Pengguna, ThemeMode } from '../types';
import { DOYAMI_ASSETS, DOYAMI_PROFILE } from '../data/doyami';
import { BrandLogo } from './UI';

export function LoginView({
  users,
  theme,
  onLoginSuccess,
  onOpenGuestCatalog,
  onToggleTheme,
}: {
  users: Pengguna[];
  theme: ThemeMode;
  onLoginSuccess: (user: Pengguna) => void;
  onOpenGuestCatalog: () => void;
  onToggleTheme: () => void;
}) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!username.trim() || !password) {
      setError('Username dan password wajib diisi.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const found = users.find(
        (u) => u.username === username.trim() && u.password === password
      );
      setLoading(false);
      if (!found) {
        setError('Username atau password tidak sesuai.');
        return;
      }
      if (!found.status_aktif) {
        setError('Akun ini sedang dinonaktifkan oleh Owner.');
        return;
      }
      onLoginSuccess(found);
    }, 280);
  };

  const quickLogin = (targetUsername: string) => {
    const found = users.find((u) => u.username === targetUsername && u.status_aktif);
    if (!found) {
      setError(`Akun demo "${targetUsername}" sedang nonaktif.`);
      return;
    }
    setUsername(found.username);
    setPassword(found.password);
    setError('');
    onLoginSuccess(found);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Visual Story Panel */}
        <div
          className="lg:col-span-6 rounded-2xl overflow-hidden relative flex flex-col justify-end min-h-[300px] lg:min-h-[480px] border"
          style={{ borderColor: 'var(--border-strong)' }}
        >
          <img
            src={DOYAMI_ASSETS.boothJakabaring}
            alt="Booth resmi UMKM Doyami Jakabaring"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div
            className="relative z-10 p-6 md:p-8 flex flex-col gap-3"
            style={{
              background:
                'linear-gradient(to top, rgba(24,36,21,0.95) 0%, rgba(24,36,21,0.68) 60%, rgba(24,36,21,0.12) 100%)',
              color: '#DCE5D3',
            }}
          >
            <div className="flex items-center gap-2.5">
              <span
                className="w-9 h-9 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#E6B325', color: '#182415' }}
              >
                <BrandLogo className="w-5 h-5" />
              </span>
              <span className="text-xl font-extrabold tracking-tight">ProfiTrack</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">
              Pencatatan Cash Basis untuk UMKM Doyami
            </h1>
            <p className="text-sm leading-relaxed opacity-90 max-w-md">
              {DOYAMI_PROFILE.nama} — &ldquo;{DOYAMI_PROFILE.tagline}&rdquo;. Kelola uang
              masuk, uang keluar, bukti nota, dan perhitungan laba usaha secara akurat.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3 text-xs font-mono-tabular opacity-85">
              <span>Palembang</span>
              <span aria-hidden="true">·</span>
              <span>WA {DOYAMI_PROFILE.waDisplay}</span>
              <span aria-hidden="true">·</span>
              <span>IG {DOYAMI_PROFILE.ig}</span>
            </div>
          </div>
        </div>

        {/* Auth Form Panel */}
        <div className="lg:col-span-6 pt-surface rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-2 mb-6">
              <div>
                <h2 className="text-xl font-extrabold tracking-tight">Masuk ke ProfiTrack</h2>
                <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                  Akses internal khusus Owner dan Admin pengelola.
                </p>
              </div>
              <button
                type="button"
                onClick={onToggleTheme}
                className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
              >
                {theme === 'dark' ? 'Warm Oat' : 'Dark Moringa'}
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="pt-status-danger rounded-lg px-3.5 py-2.5 text-xs font-semibold mb-4 flex items-center gap-2 border"
                style={{ borderColor: 'var(--danger-border)' }}
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-username" className="block text-xs font-bold mb-1.5">
                  Username
                </label>
                <input
                  id="login-username"
                  type="text"
                  autoComplete="username"
                  className="pt-input"
                  placeholder="owner / admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs font-bold mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    className="pt-input pr-11"
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Sembunyikan password' : 'Tampilkan password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded opacity-75 hover:opacity-100"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="pt-btn-cta w-full py-2.5 rounded-lg text-sm font-bold"
              >
                {loading ? 'Memverifikasi...' : 'Masuk'}
              </button>
            </form>
          </div>

          {/* Pemilih Peran Demo Cepat */}
          <div className="pt-5" style={{ borderTop: '1px solid var(--border)' }}>
            <p className="text-xs font-bold mb-3" style={{ color: 'var(--muted)' }}>
              Akses cepat presentasi & uji coba
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-2.5">
              <button
                type="button"
                onClick={() => quickLogin('owner')}
                className="pt-btn-cta px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <UserCheck className="w-4 h-4" />
                Masuk Owner (Novi)
              </button>
              <button
                type="button"
                onClick={() => quickLogin('admin')}
                className="pt-btn-hi px-3 py-2.5 rounded-lg text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <UserCheck className="w-4 h-4" />
                Masuk Admin (Aslam)
              </button>
            </div>
            <button
              type="button"
              onClick={onOpenGuestCatalog}
              className="pt-btn-neutral w-full py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-2"
            >
              <Store className="w-4 h-4" />
              Lihat Etalase Menu Publik (Tanpa Login)
            </button>
            <p className="text-[11px] font-mono-tabular mt-3 text-center" style={{ color: 'var(--muted)' }}>
              Demo: owner / owner123 · admin / admin123 · admin_bazar / bazar123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ProfileView({
  user,
  onSave,
}: {
  user: Pengguna;
  onSave: (patch: { nama: string; no_telepon: string; passwordBaru?: string }) => void;
}) {
  const [nama, setNama] = useState(user.nama);
  const [telp, setTelp] = useState(user.no_telepon);
  const [passLama, setPassLama] = useState('');
  const [passBaru, setPassBaru] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!nama.trim() || !telp.trim()) {
      setError('Nama lengkap dan nomor telepon wajib diisi.');
      return;
    }
    if (passBaru) {
      if (passLama !== user.password) {
        setError('Password lama tidak sesuai.');
        return;
      }
      if (passBaru.length < 6) {
        setError('Password baru minimal 6 karakter.');
        return;
      }
    }
    onSave({
      nama: nama.trim(),
      no_telepon: telp.trim(),
      passwordBaru: passBaru || undefined,
    });
    setPassLama('');
    setPassBaru('');
  };

  return (
    <div className="max-w-xl">
      <div className="pb-3 mb-5" style={{ borderBottom: '1px solid var(--border)' }}>
        <h1 className="text-2xl font-extrabold tracking-tight">Profil Saya & Ganti Password</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          Perbarui informasi kontak akun Anda atau ubah password secara aman.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="pt-surface rounded-2xl p-6 space-y-4">
        {error && (
          <div className="pt-status-danger px-3 py-2 rounded-lg text-xs font-semibold">
            {error}
          </div>
        )}
        <div>
          <label htmlFor="prof-nama" className="block text-xs font-bold mb-1.5">
            Nama Lengkap
          </label>
          <input
            id="prof-nama"
            className="pt-input"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            required
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="prof-user" className="block text-xs font-bold mb-1.5">
              Username
            </label>
            <input id="prof-user" className="pt-input font-mono-tabular" value={user.username} disabled />
          </div>
          <div>
            <label htmlFor="prof-role" className="block text-xs font-bold mb-1.5">
              Peran
            </label>
            <input
              id="prof-role"
              className="pt-input font-mono-tabular uppercase"
              value={user.peran}
              disabled
            />
          </div>
        </div>
        <div>
          <label htmlFor="prof-telp" className="block text-xs font-bold mb-1.5">
            No. Telepon
          </label>
          <input
            id="prof-telp"
            className="pt-input font-mono-tabular"
            value={telp}
            onChange={(e) => setTelp(e.target.value)}
            required
          />
        </div>
        <div className="pt-4 space-y-3" style={{ borderTop: '1px solid var(--border)' }}>
          <p className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
            Ubah Password (opsional)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-old" className="block text-xs font-bold mb-1.5">
                Password Lama
              </label>
              <input
                id="prof-old"
                type="password"
                className="pt-input"
                placeholder="Verifikasi password lama"
                value={passLama}
                onChange={(e) => setPassLama(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="prof-new" className="block text-xs font-bold mb-1.5">
                Password Baru
              </label>
              <input
                id="prof-new"
                type="password"
                className="pt-input"
                placeholder="Minimal 6 karakter"
                value={passBaru}
                onChange={(e) => setPassBaru(e.target.value)}
              />
            </div>
          </div>
        </div>
        <div className="pt-2">
          <button type="submit" className="pt-btn-cta px-5 py-2.5 rounded-lg text-sm font-bold">
            Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}

export function ErrorPageView({
  code,
  onBack,
}: {
  code: '403' | '404';
  onBack: () => void;
}) {
  return (
    <div className="pt-surface rounded-2xl p-10 text-center max-w-lg mx-auto my-8">
      <div
        className="font-mono-tabular text-5xl font-extrabold mb-2"
        style={{ color: code === '403' ? 'var(--accent-ink)' : 'var(--muted)' }}
      >
        {code}
      </div>
      <h1 className="text-xl font-extrabold mb-2">
        {code === '403' ? 'Akses Ditolak (Forbidden)' : 'Halaman Tidak Ditemukan'}
      </h1>
      <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--muted)' }}>
        {code === '403'
          ? 'Akun Admin tidak memiliki izin untuk membuka halaman khusus Owner (Dashboard Laba, Laporan/Ekspor, Master Produk, atau Kelola Pengguna).'
          : 'Halaman yang Anda tuju tidak tersedia di sistem ProfiTrack UMKM Doyami.'}
      </p>
      <button
        type="button"
        onClick={onBack}
        className="pt-btn-cta px-5 py-2.5 rounded-lg text-sm font-bold"
      >
        Kembali ke Halaman Utama
      </button>
    </div>
  );
}

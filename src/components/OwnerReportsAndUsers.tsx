import React, { useState } from 'react';
import { Database, Download, KeyRound, Plus, Printer, RotateCcw } from 'lucide-react';
import type { Pengguna, PeriodFilter, ProfiTrackDB } from '../types';
import { DOYAMI_PROFILE } from '../data/doyami';
import {
  buildCSVContent,
  buildSQLDump,
  calcCashSummary,
  filterByPeriod,
  formatRupiah,
  getChannelBreakdown,
  getExpenseBreakdown,
  getTopProducts,
} from '../utils/finance';
import { ConfirmModal, Modal, StatusText } from './UI';

export function OwnerReportsView({
  db,
  onNotify,
  onResetDemo,
}: {
  db: ProfiTrackDB;
  onNotify: (msg: string, tone?: 'ok' | 'warn' | 'info') => void;
  onResetDemo: () => void;
}) {
  const [period, setPeriod] = useState<PeriodFilter>('Bulanan');
  const [customFrom, setCustomFrom] = useState('2026-10-01');
  const [customTo, setCustomTo] = useState('2026-12-31');
  const [resetConfirm, setResetConfirm] = useState(false);

  const incomes = filterByPeriod(db.pemasukan, period, customFrom, customTo);
  const expenses = filterByPeriod(db.pengeluaran, period, customFrom, customTo);
  const summary = calcCashSummary(incomes, expenses);
  const channels = getChannelBreakdown(incomes);
  const expCats = getExpenseBreakdown(expenses);
  const topProducts = getTopProducts(incomes, db.produk);

  const periodLabel =
    period === 'Kustom' ? `${customFrom} s.d. ${customTo}` : period;

  const handleDownloadCSV = () => {
    const csv = buildCSVContent(periodLabel, incomes, expenses, db.produk);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ProfiTrack_Doyami_${period}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('Laporan CSV (UTF-8 BOM Excel) berhasil diunduh.', 'ok');
  };

  const handleDownloadSQL = () => {
    const sql = buildSQLDump(db);
    const blob = new Blob([sql], { type: 'text/sql;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'profitrack_doyami_cashbasis.sql';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    onNotify('Backup profitrack_doyami_cashbasis.sql berhasil diunduh.', 'ok');
  };

  const handlePrint = () => {
    document.body.classList.remove(
      'print-mode-nota',
      'print-mode-thermal-58',
      'print-mode-thermal-80'
    );
    window.print();
  };

  return (
    <div className="space-y-5">
      {/* Header Print (Kop UMKM Doyami saat dicetak) */}
      <div className="print-only mb-4 pb-3" style={{ borderBottom: '2px solid #2A1E15' }}>
        <div className="text-xl font-extrabold">{DOYAMI_PROFILE.nama}</div>
        <div className="text-xs">
          &ldquo;{DOYAMI_PROFILE.tagline}&rdquo; · {DOYAMI_PROFILE.alamat}
        </div>
        <div className="text-xs font-mono-tabular mt-1">
          WA: {DOYAMI_PROFILE.waDisplay} · IG: {DOYAMI_PROFILE.ig} · Email: {DOYAMI_PROFILE.email}
        </div>
      </div>

      <div
        className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Laporan Keuangan & Ekspor</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Siap cetak A4 krem hemat tinta untuk arsip internal maupun pelaporan pembina UMKM.
          </p>
        </div>

        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadCSV}
            className="pt-btn-hi px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Unduh CSV (Excel)
          </button>
          <button
            type="button"
            onClick={handleDownloadSQL}
            className="pt-btn-neutral px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Database className="w-3.5 h-3.5" />
            Backup .sql
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="pt-btn-cta px-3.5 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak / Simpan PDF
          </button>
        </div>
      </div>

      {/* Filter Periode */}
      <div className="no-print pt-surface rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div>
          <label htmlFor="rep-period" className="block text-xs font-bold mb-1">
            Periode Laporan
          </label>
          <select
            id="rep-period"
            className="pt-input"
            value={period}
            onChange={(e) => setPeriod(e.target.value as PeriodFilter)}
          >
            {(['Harian', 'Mingguan', 'Bulanan', 'Tahunan', 'Kustom'] as PeriodFilter[]).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="rep-from" className="block text-xs font-bold mb-1">
            Dari Tanggal (Kustom)
          </label>
          <input
            id="rep-from"
            type="date"
            className="pt-input font-mono-tabular"
            value={customFrom}
            onChange={(e) => {
              setCustomFrom(e.target.value);
              setPeriod('Kustom');
            }}
          />
        </div>
        <div>
          <label htmlFor="rep-to" className="block text-xs font-bold mb-1">
            Sampai Tanggal (Kustom)
          </label>
          <input
            id="rep-to"
            type="date"
            className="pt-input font-mono-tabular"
            value={customTo}
            onChange={(e) => {
              setCustomTo(e.target.value);
              setPeriod('Kustom');
            }}
          />
        </div>
      </div>

      {/* Ringkasan Laba Usaha */}
      <div className="pt-surface print-card rounded-2xl p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold">
            Ringkasan Laba Usaha — {periodLabel}
          </h2>
          <span className="text-xs font-mono-tabular" style={{ color: 'var(--muted)' }}>
            Cash Basis
          </span>
        </div>
        <div className="rounded-xl overflow-hidden pt-surface-deep">
          <table className="w-full text-sm border-collapse">
            <tbody>
              <tr>
                <td className="py-3 px-4">Total Pemasukan ({incomes.length} transaksi)</td>
                <td className="py-3 px-4 font-mono-tabular font-bold text-right">
                  {formatRupiah(summary.totalMasuk)}
                </td>
              </tr>
              <tr style={{ borderTop: '1px solid var(--border)' }}>
                <td className="py-3 px-4">
                  (−) Total Pengeluaran Operasional ({expenses.length} catatan)
                </td>
                <td className="py-3 px-4 font-mono-tabular text-right">
                  {formatRupiah(summary.totalKeluar)}
                </td>
              </tr>
              <tr
                className={summary.laba >= 0 ? 'pt-status-ok' : 'pt-status-danger'}
                style={{ borderTop: '1px solid var(--border-strong)' }}
              >
                <td className="py-3.5 px-4 font-extrabold">
                  Laba Usaha Bersih (Margin {summary.margin}%)
                </td>
                <td className="py-3.5 px-4 font-mono-tabular font-extrabold text-right text-base">
                  {formatRupiah(summary.laba)}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Rekap Kanal & Kategori */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="pt-surface print-card rounded-2xl p-5">
          <h2 className="text-sm font-bold mb-3">Rekap Pemasukan per Kanal</h2>
          <div className="rounded-xl overflow-hidden pt-surface-deep">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr
                  className="print-table-header uppercase text-[11px]"
                  style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
                >
                  <th className="py-2 px-3 text-left">Kanal</th>
                  <th className="py-2 px-3 text-right">Persen</th>
                  <th className="py-2 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {channels.map((c) => (
                  <tr key={c.kanal} style={{ borderTop: '1px solid var(--border)' }}>
                    <td className="py-2.5 px-3 font-medium">{c.kanal}</td>
                    <td className="py-2.5 px-3 font-mono-tabular text-right">{c.persen}%</td>
                    <td className="py-2.5 px-3 font-mono-tabular font-bold text-right">
                      {formatRupiah(c.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="pt-surface print-card rounded-2xl p-5">
          <h2 className="text-sm font-bold mb-3">Rekap Pengeluaran per Kategori</h2>
          <div className="rounded-xl overflow-hidden pt-surface-deep">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr
                  className="print-table-header uppercase text-[11px]"
                  style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
                >
                  <th className="py-2 px-3 text-left">Kategori</th>
                  <th className="py-2 px-3 text-right">Persen</th>
                  <th className="py-2 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody>
                {expCats.map((e) => (
                  <tr key={e.kategori} style={{ borderTop: '1px solid var(--border)' }}>
                    <td className="py-2.5 px-3 font-medium">{e.kategori}</td>
                    <td className="py-2.5 px-3 font-mono-tabular text-right">{e.persen}%</td>
                    <td className="py-2.5 px-3 font-mono-tabular font-bold text-right">
                      {formatRupiah(e.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Rekap Produk Terlaris */}
      <div className="pt-surface print-card rounded-2xl p-5">
        <h2 className="text-sm font-bold mb-3">Rekap Produk Terlaris ({periodLabel})</h2>
        {!topProducts.length ? (
          <p className="text-xs" style={{ color: 'var(--muted)' }}>
            Belum ada rincian produk pada rentang tanggal ini.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl pt-surface-deep">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr
                  className="print-table-header uppercase text-[11px]"
                  style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
                >
                  <th className="py-2 px-3 text-left">#</th>
                  <th className="py-2 px-3 text-left">Produk</th>
                  <th className="py-2 px-3 text-left">Kategori</th>
                  <th className="py-2 px-3 text-center">Qty</th>
                  <th className="py-2 px-3 text-right">Omzet</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((p, idx) => (
                  <tr key={p.id_produk} style={{ borderTop: '1px solid var(--border)' }}>
                    <td className="py-2 px-3 font-mono-tabular">{idx + 1}</td>
                    <td className="py-2 px-3 font-semibold">{p.nama}</td>
                    <td className="py-2 px-3">{p.kategori}</td>
                    <td className="py-2 px-3 font-mono-tabular text-center">{p.qty}</td>
                    <td className="py-2 px-3 font-mono-tabular font-bold text-right">
                      {formatRupiah(p.omzet)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Reset Data Demo */}
      <div className="no-print pt-surface rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="text-xs font-bold">Penyimpanan Lokal (Demo Mode)</div>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
            Seluruh perubahan transaksi, menu, dan pengguna disimpan otomatis di browser ini.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetConfirm(true)}
          className="pt-btn-neutral px-3.5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Data Demo
        </button>
      </div>

      <ConfirmModal
        open={resetConfirm}
        title="Reset Data Demo ke Awal?"
        description="Semua perubahan transaksi, menu baru, dan akun yang ditambahkan akan dikembalikan ke data seed asli UMKM Doyami (21 produk, 12 pemasukan, 10 pengeluaran)."
        confirmLabel="Ya, Reset Data"
        onCancel={() => setResetConfirm(false)}
        onConfirm={() => {
          setResetConfirm(false);
          onResetDemo();
        }}
      />
    </div>
  );
}

export function OwnerUsersView({
  users,
  currentUserId,
  onAddAdmin,
  onResetPassword,
  onToggleActive,
}: {
  users: Pengguna[];
  currentUserId: number;
  onAddAdmin: (payload: {
    nama: string;
    username: string;
    no_telepon: string;
    password: string;
  }) => string | null;
  onResetPassword: (id: number, newPass: string) => void;
  onToggleActive: (id: number) => void;
}) {
  const [addOpen, setAddOpen] = useState(false);
  const [resetTarget, setResetTarget] = useState<Pengguna | null>(null);
  const [nama, setNama] = useState('');
  const [username, setUsername] = useState('');
  const [telp, setTelp] = useState('');
  const [password, setPassword] = useState('');
  const [newPass, setNewPass] = useState('');
  const [err, setErr] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (password.length < 6) {
      setErr('Password awal minimal 6 karakter.');
      return;
    }
    const resultErr = onAddAdmin({
      nama: nama.trim(),
      username: username.trim(),
      no_telepon: telp.trim(),
      password,
    });
    if (resultErr) {
      setErr(resultErr);
      return;
    }
    setNama('');
    setUsername('');
    setTelp('');
    setPassword('');
    setAddOpen(false);
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resetTarget || newPass.length < 6) return;
    onResetPassword(resetTarget.id_pengguna, newPass);
    setNewPass('');
    setResetTarget(null);
  };

  return (
    <div className="space-y-5">
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Kelola Pengguna</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Manajemen akun internal 2 peran (Owner dan Admin). Owner tidak dapat menonaktifkan
            akunnya sendiri.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setErr('');
            setAddOpen(true);
          }}
          className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Tambah Admin
        </button>
      </div>

      <div className="pt-surface rounded-2xl p-4">
        <div className="hidden md:block overflow-x-auto rounded-xl pt-surface-deep">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
              >
                <th className="py-2.5 px-3">Nama</th>
                <th className="py-2.5 px-3">Username</th>
                <th className="py-2.5 px-3">Peran</th>
                <th className="py-2.5 px-3">No. Telepon</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id_pengguna} style={{ borderTop: '1px solid var(--border)' }}>
                  <td className="py-2.5 px-3 font-bold">{u.nama}</td>
                  <td className="py-2.5 px-3 font-mono-tabular">{u.username}</td>
                  <td className="py-2.5 px-3 uppercase font-mono-tabular">{u.peran}</td>
                  <td className="py-2.5 px-3 font-mono-tabular">{u.no_telepon}</td>
                  <td className="py-2.5 px-3">
                    <StatusText status={u.status_aktif ? 'Aktif' : 'Nonaktif'} />
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => {
                          setResetTarget(u);
                          setNewPass('');
                        }}
                        className="pt-btn-neutral px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1"
                      >
                        <KeyRound className="w-3 h-3" />
                        Reset Pass
                      </button>
                      <button
                        type="button"
                        disabled={u.id_pengguna === currentUserId}
                        onClick={() => onToggleActive(u.id_pengguna)}
                        className="pt-btn-neutral px-2.5 py-1 rounded-md text-[11px] font-semibold"
                      >
                        {u.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden space-y-2.5">
          {users.map((u) => (
            <div key={u.id_pengguna} className="pt-surface-alt rounded-xl p-3.5 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm">{u.nama}</span>
                <StatusText status={u.status_aktif ? 'Aktif' : 'Nonaktif'} />
              </div>
              <div className="text-xs font-mono-tabular" style={{ color: 'var(--muted)' }}>
                {u.username} · {u.peran.toUpperCase()} · {u.no_telepon}
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setResetTarget(u);
                    setNewPass('');
                  }}
                  className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold"
                >
                  Reset Pass
                </button>
                <button
                  type="button"
                  disabled={u.id_pengguna === currentUserId}
                  onClick={() => onToggleActive(u.id_pengguna)}
                  className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold"
                >
                  {u.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Tambah Akun Admin" maxWidth="max-w-md">
        <form onSubmit={handleAdd} className="space-y-3.5">
          {err && (
            <div className="pt-status-danger px-3 py-2 rounded-lg text-xs font-semibold">
              {err}
            </div>
          )}
          <div>
            <label htmlFor="u-nama" className="block text-xs font-bold mb-1">
              Nama Lengkap
            </label>
            <input
              id="u-nama"
              className="pt-input"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="u-user" className="block text-xs font-bold mb-1">
              Username
            </label>
            <input
              id="u-user"
              className="pt-input font-mono-tabular"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="u-telp" className="block text-xs font-bold mb-1">
              No. Telepon
            </label>
            <input
              id="u-telp"
              className="pt-input font-mono-tabular"
              value={telp}
              onChange={(e) => setTelp(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="u-pass" className="block text-xs font-bold mb-1">
              Password Awal (min. 6 karakter)
            </label>
            <input
              id="u-pass"
              type="password"
              className="pt-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="pt-btn-neutral px-4 py-2 rounded-lg text-xs font-semibold"
            >
              Batal
            </button>
            <button type="submit" className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold">
              Simpan Admin
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(resetTarget)}
        onClose={() => setResetTarget(null)}
        title={`Reset Password · ${resetTarget?.username || ''}`}
        maxWidth="max-w-sm"
      >
        <form onSubmit={handleReset} className="space-y-4">
          <div>
            <label htmlFor="r-pass" className="block text-xs font-bold mb-1">
              Password Baru (min. 6 karakter)
            </label>
            <input
              id="r-pass"
              type="password"
              minLength={6}
              className="pt-input"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              required
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setResetTarget(null)}
              className="pt-btn-neutral px-4 py-2 rounded-lg text-xs font-semibold"
            >
              Batal
            </button>
            <button type="submit" className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold">
              Simpan Password
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

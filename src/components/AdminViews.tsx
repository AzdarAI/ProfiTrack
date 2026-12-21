import React, { useState } from 'react';
import { ArrowRight, Minus, Plus, Search, Upload } from 'lucide-react';
import type {
  AppPage,
  ExpenseCategory,
  IncomeChannel,
  PaymentMethod,
  Pemasukan,
  Pengeluaran,
  Pengguna,
  Produk,
} from '../types';
import {
  DEMO_REF_DATE,
  EXPENSE_CATEGORIES,
  INCOME_CHANNELS,
  PAYMENT_METHODS,
  PRODUCT_CATEGORIES,
} from '../data/doyami';
import {
  calcCashSummary,
  filterByPeriod,
  formatRupiah,
  formatTanggalIndo,
} from '../utils/finance';
import { StatusText } from './UI';

export function AdminRingkasanView({
  currentUser,
  incomes,
  expenses,
  products,
  onNavigate,
}: {
  currentUser: Pengguna;
  incomes: Pemasukan[];
  expenses: Pengeluaran[];
  products: Produk[];
  onNavigate: (page: AppPage) => void;
}) {
  const todayIn = filterByPeriod(incomes, 'Harian');
  const todayOut = filterByPeriod(expenses, 'Harian');
  const activeMenu = products.filter((p) => p.status_aktif).length;
  const unverifiedCount = calcCashSummary(incomes, expenses).unverifiedTotal;

  return (
    <div className="space-y-6">
      <div
        className="pb-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
          Ringkasan Admin Harian
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          Halo, <strong style={{ color: 'var(--text)' }}>{currentUser.nama}</strong>. Catat
          uang masuk dan pengeluaran harian dengan cepat — status otomatis Menunggu Cek Owner.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="pt-surface rounded-2xl p-5">
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            Pemasukan Hari Ini
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold mt-2">
            {formatRupiah(todayIn.reduce((s, x) => s + x.nominal_total, 0))}
          </div>
          <div className="text-xs mt-1 font-mono-tabular" style={{ color: 'var(--muted)' }}>
            {todayIn.length} transaksi
          </div>
        </div>

        <div className="pt-surface rounded-2xl p-5">
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            Pengeluaran Hari Ini
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold mt-2">
            {formatRupiah(todayOut.reduce((s, x) => s + x.nominal, 0))}
          </div>
          <div className="text-xs mt-1 font-mono-tabular" style={{ color: 'var(--muted)' }}>
            {todayOut.length} catatan
          </div>
        </div>

        <div className="pt-surface rounded-2xl p-5">
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            Menu Aktif
          </div>
          <div className="font-mono-tabular text-2xl font-extrabold mt-2">{activeMenu}</div>
          <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
            5 kategori Doyami
          </div>
        </div>

        <div className="pt-surface rounded-2xl p-5">
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            Menunggu Cek Owner
          </div>
          <div
            className="font-mono-tabular text-2xl font-extrabold mt-2"
            style={{ color: 'var(--accent-ink)' }}
          >
            {unverifiedCount}
          </div>
          <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
            Perlu verifikasi Owner
          </div>
        </div>
      </div>

      {/* Pintasan Aksi Cepat */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('input_pemasukan')}
          className="pt-surface rounded-2xl p-5 text-left transition-transform hover:-translate-y-0.5 flex flex-col justify-between gap-4"
        >
          <div>
            <div className="text-base font-extrabold">Catat Pemasukan Cepat</div>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
              Gunakan mode Pilih Menu (POS) bazar untuk langsung membuat nota digital, atau input
              nominal cepat.
            </p>
          </div>
          <span
            className="text-xs font-bold inline-flex items-center gap-1"
            style={{ color: 'var(--accent-ink)' }}
          >
            Buka Kasir POS <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('input_pengeluaran')}
          className="pt-surface rounded-2xl p-5 text-left transition-transform hover:-translate-y-0.5 flex flex-col justify-between gap-4"
        >
          <div>
            <div className="text-base font-extrabold">Catat Pengeluaran</div>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
              Input belanja bahan baku, kemasan, gas, listrik, gaji, atau operasional + upload
              foto bukti nota.
            </p>
          </div>
          <span
            className="text-xs font-bold inline-flex items-center gap-1"
            style={{ color: 'var(--accent-ink)' }}
          >
            Catat Belanja <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('daftar_menu')}
          className="pt-surface rounded-2xl p-5 text-left transition-transform hover:-translate-y-0.5 flex flex-col justify-between gap-4"
        >
          <div>
            <div className="text-base font-extrabold">Referensi Harga Menu</div>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--muted)' }}>
              Cek cepat harga jual, kemasan, dan komposisi asli 21 menu Doyami saat melayani
              pembeli.
            </p>
          </div>
          <span
            className="text-xs font-bold inline-flex items-center gap-1"
            style={{ color: 'var(--accent-ink)' }}
          >
            Lihat Harga <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </div>
    </div>
  );
}

export function AdminInputPemasukanView({
  products,
  onSubmitPOS,
  onSubmitManual,
}: {
  products: Produk[];
  onSubmitPOS: (payload: {
    tanggal: string;
    kanal: IncomeChannel;
    metode_bayar: PaymentMethod;
    keterangan: string;
    cart: { id_produk: number; qty: number }[];
  }) => void;
  onSubmitManual: (payload: {
    tanggal: string;
    kanal: IncomeChannel;
    metode_bayar: PaymentMethod;
    nominal_total: number;
    keterangan: string;
  }) => void;
}) {
  const [mode, setMode] = useState<'pos' | 'manual'>('pos');
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('ALL');
  const [cart, setCart] = useState<{ id_produk: number; qty: number }[]>([]);

  const [tanggal, setTanggal] = useState(DEMO_REF_DATE);
  const [kanal, setKanal] = useState<IncomeChannel>('Penjualan Langsung');
  const [metode, setMetode] = useState<PaymentMethod>('Tunai');
  const [keterangan, setKeterangan] = useState('');
  const [manualNom, setManualNom] = useState('');
  const [err, setErr] = useState('');

  const activeProducts = products.filter(
    (p) =>
      p.status_aktif &&
      (cat === 'ALL' || p.kategori === cat) &&
      (!search.trim() ||
        p.nama_produk.toLowerCase().includes(search.trim().toLowerCase()))
  );

  const prodMap = new Map(products.map((p) => [p.id_produk, p]));

  const addItem = (id: number) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.id_produk === id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { id_produk: id, qty: 1 }];
    });
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => (c.id_produk === id ? { ...c, qty: c.qty + delta } : c))
        .filter((c) => c.qty > 0)
    );
  };

  const posTotal = cart.reduce(
    (s, c) => s + (prodMap.get(c.id_produk)?.harga_jual || 0) * c.qty,
    0
  );

  const handleSavePOS = () => {
    if (!cart.length) {
      setErr('Pilih minimal satu menu terlebih dahulu.');
      return;
    }
    setErr('');
    onSubmitPOS({
      tanggal,
      kanal,
      metode_bayar: metode,
      keterangan: keterangan.trim() || 'Penjualan via kasir cepat',
      cart,
    });
    setCart([]);
    setKeterangan('');
  };

  const handleSaveManual = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(manualNom);
    if (!val || val < 500 || !keterangan.trim()) {
      setErr('Lengkapi nominal minimal Rp 500 dan keterangan.');
      return;
    }
    setErr('');
    onSubmitManual({
      tanggal,
      kanal,
      metode_bayar: metode,
      nominal_total: val,
      keterangan: keterangan.trim(),
    });
    setManualNom('');
    setKeterangan('');
  };

  return (
    <div className="space-y-5">
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Catat Pemasukan Cepat</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Total dihitung otomatis dari harga master produk. Status awal: Menunggu Cek.
          </p>
        </div>

        <div
          className="inline-flex p-1 rounded-xl gap-1 self-start sm:self-auto"
          style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('pos');
              setErr('');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
              mode === 'pos' ? 'pt-btn-hi' : 'hover:opacity-90'
            }`}
          >
            Pilih Menu (POS)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('manual');
              setErr('');
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
              mode === 'manual' ? 'pt-btn-hi' : 'hover:opacity-90'
            }`}
          >
            Nominal Cepat
          </button>
        </div>
      </div>

      {err && (
        <div className="pt-status-danger rounded-xl px-4 py-2.5 text-xs font-semibold">
          {err}
        </div>
      )}

      {mode === 'manual' ? (
        <form
          onSubmit={handleSaveManual}
          className="pt-surface rounded-2xl p-6 max-w-2xl space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mi-tgl" className="block text-xs font-bold mb-1">
                Tanggal
              </label>
              <input
                id="mi-tgl"
                type="date"
                className="pt-input font-mono-tabular"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="mi-kanal" className="block text-xs font-bold mb-1">
                Kanal Penjualan
              </label>
              <select
                id="mi-kanal"
                className="pt-input"
                value={kanal}
                onChange={(e) => setKanal(e.target.value as IncomeChannel)}
              >
                {INCOME_CHANNELS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mi-met" className="block text-xs font-bold mb-1">
                Metode Bayar
              </label>
              <select
                id="mi-met"
                className="pt-input"
                value={metode}
                onChange={(e) => setMetode(e.target.value as PaymentMethod)}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="mi-nom" className="block text-xs font-bold mb-1">
                Nominal Total (Rp)
              </label>
              <input
                id="mi-nom"
                type="number"
                min={500}
                className="pt-input font-mono-tabular"
                placeholder="Mis. 180000"
                value={manualNom}
                onChange={(e) => setManualNom(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="mi-ket" className="block text-xs font-bold mb-1">
              Keterangan Penjualan
            </label>
            <input
              id="mi-ket"
              className="pt-input"
              placeholder="Mis. Paket bazar / reseller"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="pt-btn-cta px-5 py-2.5 rounded-lg text-sm font-bold">
            Simpan Pemasukan
          </button>
        </form>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Grid Menu Aktif */}
          <div className="lg:col-span-8 pt-surface rounded-2xl p-4 space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
                <input
                  type="search"
                  aria-label="Cari menu kasir"
                  className="pt-input pl-9"
                  placeholder="Cari menu Doyami..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select
                aria-label="Filter kategori kasir"
                className="pt-input sm:w-52"
                value={cat}
                onChange={(e) => setCat(e.target.value)}
              >
                <option value="ALL">Semua Kategori</option>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeProducts.map((p) => {
                const inCart = cart.find((c) => c.id_produk === p.id_produk);
                return (
                  <button
                    key={p.id_produk}
                    type="button"
                    onClick={() => addItem(p.id_produk)}
                    className="pt-surface-alt rounded-xl p-3.5 text-left transition-all flex flex-col gap-1.5"
                    style={{
                      borderColor: inCart ? 'var(--accent)' : 'var(--border)',
                      boxShadow: inCart ? 'inset 0 0 0 1px var(--accent)' : 'none',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-bold leading-snug">{p.nama_produk}</span>
                      {inCart && (
                        <span
                          className="px-2 py-0.5 rounded-full font-mono-tabular text-[11px] font-bold shrink-0"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-text)',
                          }}
                        >
                          {inCart.qty}x
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span style={{ color: 'var(--muted)' }}>
                        {p.kategori} · {p.kemasan}
                      </span>
                      <span
                        className="font-mono-tabular font-extrabold shrink-0"
                        style={{ color: 'var(--accent-ink)' }}
                      >
                        {formatRupiah(p.harga_jual)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ringkasan Nota */}
          <div className="lg:col-span-4 pt-surface rounded-2xl p-4 space-y-4 lg:sticky lg:top-20">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold">Ringkasan Nota</h2>
              {cart.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="pt-btn-neutral px-2.5 py-1 rounded-md text-[11px] font-semibold"
                >
                  Kosongkan
                </button>
              )}
            </div>

            {!cart.length ? (
              <p className="text-xs py-6 text-center" style={{ color: 'var(--muted)' }}>
                Ketuk menu di samping untuk menambahkan item ke nota.
              </p>
            ) : (
              <div className="max-h-56 overflow-y-auto divide-y" style={{ borderColor: 'var(--border)' }}>
                {cart.map((c) => {
                  const p = prodMap.get(c.id_produk);
                  if (!p) return null;
                  return (
                    <div
                      key={c.id_produk}
                      className="py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold truncate">{p.nama_produk}</div>
                        <div className="font-mono-tabular text-[11px]" style={{ color: 'var(--muted)' }}>
                          {formatRupiah(p.harga_jual)} × {c.qty}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateQty(p.id_produk, -1)}
                          aria-label={`Kurangi ${p.nama_produk}`}
                          className="pt-btn-neutral w-7 h-7 rounded-md flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="font-mono-tabular font-bold w-5 text-center">
                          {c.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(p.id_produk, 1)}
                          aria-label={`Tambah ${p.nama_produk}`}
                          className="pt-btn-neutral w-7 h-7 rounded-md flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="space-y-3 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
              <div>
                <label htmlFor="pos-tgl" className="block text-xs font-bold mb-1">
                  Tanggal
                </label>
                <input
                  id="pos-tgl"
                  type="date"
                  className="pt-input font-mono-tabular"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="pos-kanal" className="block text-xs font-bold mb-1">
                    Kanal
                  </label>
                  <select
                    id="pos-kanal"
                    className="pt-input text-xs"
                    value={kanal}
                    onChange={(e) => setKanal(e.target.value as IncomeChannel)}
                  >
                    {INCOME_CHANNELS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="pos-met" className="block text-xs font-bold mb-1">
                    Metode
                  </label>
                  <select
                    id="pos-met"
                    className="pt-input text-xs"
                    value={metode}
                    onChange={(e) => setMetode(e.target.value as PaymentMethod)}
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="pos-ket" className="block text-xs font-bold mb-1">
                  Keterangan
                </label>
                <input
                  id="pos-ket"
                  className="pt-input"
                  placeholder="Mis. Pembeli langsung booth"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                />
              </div>
            </div>

            <div
              className="flex items-center justify-between pt-3 font-extrabold text-base"
              style={{ borderTop: '1px solid var(--border-strong)' }}
            >
              <span>Total</span>
              <span className="font-mono-tabular">{formatRupiah(posTotal)}</span>
            </div>

            <button
              type="button"
              disabled={!cart.length}
              onClick={handleSavePOS}
              className="pt-btn-cta w-full py-2.5 rounded-lg text-sm font-bold"
            >
              Simpan & Lihat Nota
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminInputPengeluaranView({
  onSubmit,
}: {
  onSubmit: (payload: {
    tanggal: string;
    kategori: ExpenseCategory;
    nominal: number;
    keterangan: string;
    bukti_nota: string;
    bukti_preview?: string;
  }) => void;
}) {
  const [tanggal, setTanggal] = useState(DEMO_REF_DATE);
  const [kategori, setKategori] = useState<ExpenseCategory>('Bahan Baku');
  const [nominal, setNominal] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [buktiNota, setBuktiNota] = useState('');
  const [buktiPreview, setBuktiPreview] = useState<string | undefined>(undefined);
  const [err, setErr] = useState('');

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setErr('Ukuran file bukti maksimal 2 MB.');
      return;
    }
    setErr('');
    setBuktiNota(file.name);
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setBuktiPreview(String(reader.result || ''));
      reader.readAsDataURL(file);
    } else {
      setBuktiPreview(undefined);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(nominal);
    if (!val || val < 500 || !keterangan.trim()) {
      setErr('Lengkapi nominal minimal Rp 500 dan keterangan belanja.');
      return;
    }
    onSubmit({
      tanggal,
      kategori,
      nominal: val,
      keterangan: keterangan.trim(),
      bukti_nota: buktiNota.trim() || 'nota_operasional.jpg',
      bukti_preview: buktiPreview,
    });
    setNominal('');
    setKeterangan('');
    setBuktiNota('');
    setBuktiPreview(undefined);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div className="pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <h1 className="text-2xl font-extrabold tracking-tight">Catat Pengeluaran Operasional</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          Pilih salah satu dari 6 kategori resmi dan lampirkan bukti nota (maks. 2 MB). Status
          awal otomatis Menunggu Cek Owner.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="pt-surface rounded-2xl p-6 space-y-4">
        {err && (
          <div className="pt-status-danger rounded-lg px-3.5 py-2 text-xs font-semibold">
            {err}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="ae-tgl" className="block text-xs font-bold mb-1">
              Tanggal
            </label>
            <input
              id="ae-tgl"
              type="date"
              className="pt-input font-mono-tabular"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="ae-kat" className="block text-xs font-bold mb-1">
              Kategori Pengeluaran
            </label>
            <select
              id="ae-kat"
              className="pt-input"
              value={kategori}
              onChange={(e) => setKategori(e.target.value as ExpenseCategory)}
            >
              {EXPENSE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ae-nom" className="block text-xs font-bold mb-1">
              Nominal (Rp)
            </label>
            <input
              id="ae-nom"
              type="number"
              min={500}
              className="pt-input font-mono-tabular"
              placeholder="Mis. 88000"
              value={nominal}
              onChange={(e) => setNominal(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="ae-file" className="block text-xs font-bold mb-1">
              Upload Bukti Nota (JPG/PNG/WEBP/PDF)
            </label>
            <input
              id="ae-file"
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.pdf"
              className="pt-input text-xs"
              onChange={handleFile}
            />
          </div>
        </div>

        {buktiNota && (
          <div className="pt-surface-alt rounded-xl p-3 flex items-center gap-3">
            {buktiPreview ? (
              <img
                src={buktiPreview}
                alt="Pratinjau bukti nota"
                className="w-12 h-12 rounded-lg object-cover border"
                style={{ borderColor: 'var(--border)' }}
              />
            ) : (
              <Upload className="w-5 h-5 opacity-70" />
            )}
            <div className="text-xs font-mono-tabular truncate">{buktiNota}</div>
          </div>
        )}

        <div>
          <label htmlFor="ae-ket" className="block text-xs font-bold mb-1">
            Keterangan Belanja
          </label>
          <textarea
            id="ae-ket"
            rows={2}
            className="pt-input"
            placeholder="Mis. Isi ulang LPG 3 kg produksi batch bazar (4 tabung)"
            value={keterangan}
            onChange={(e) => setKeterangan(e.target.value)}
            required
          />
        </div>

        <button type="submit" className="pt-btn-cta px-5 py-2.5 rounded-lg text-sm font-bold">
          Simpan Pengeluaran
        </button>
      </form>
    </div>
  );
}

export function AdminRiwayatView({
  incomes,
  expenses,
  onOpenNota,
}: {
  incomes: Pemasukan[];
  expenses: Pengeluaran[];
  onOpenNota: (tr: Pemasukan) => void;
}) {
  const [tipe, setTipe] = useState<'ALL' | 'Masuk' | 'Keluar'>('ALL');

  const combined = [
    ...incomes.map((x) => ({
      tipe: 'Masuk' as const,
      id: x.id_pemasukan,
      kode: x.kode_transaksi,
      tanggal: x.tanggal,
      label: x.kanal,
      ket: x.keterangan,
      nominal: x.nominal_total,
      status: x.status_validasi,
      rawIn: x,
    })),
    ...expenses.map((x) => ({
      tipe: 'Keluar' as const,
      id: x.id_pengeluaran,
      kode: x.kode_transaksi,
      tanggal: x.tanggal,
      label: x.kategori,
      ket: x.keterangan,
      nominal: x.nominal,
      status: x.status_validasi,
      rawIn: null,
    })),
  ]
    .filter((r) => tipe === 'ALL' || r.tipe === tipe)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  return (
    <div className="space-y-5">
      <div className="pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <h1 className="text-2xl font-extrabold tracking-tight">Riwayat Transaksi</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          Gabungan pencatatan uang masuk dan uang keluar terbaru ({combined.length} baris).
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(['ALL', 'Masuk', 'Keluar'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTipe(t)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              tipe === t ? 'pt-btn-hi' : 'pt-btn-neutral'
            }`}
          >
            {t === 'ALL' ? 'Semua' : t === 'Masuk' ? 'Uang Masuk' : 'Uang Keluar'}
          </button>
        ))}
      </div>

      <div className="pt-surface rounded-2xl p-4">
        <div className="hidden md:block overflow-x-auto rounded-xl pt-surface-deep">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
              >
                <th className="py-2.5 px-3">Kode</th>
                <th className="py-2.5 px-3">Tipe</th>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Kanal / Kategori</th>
                <th className="py-2.5 px-3">Keterangan</th>
                <th className="py-2.5 px-3 text-right">Nominal</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {combined.map((r) => (
                <tr key={`${r.tipe}-${r.id}`} style={{ borderTop: '1px solid var(--border)' }}>
                  <td className="py-2.5 px-3 font-mono-tabular font-semibold whitespace-nowrap">
                    {r.kode}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`inline-flex px-2 py-0.5 rounded-full font-mono-tabular text-[11px] font-bold ${
                        r.tipe === 'Masuk' ? 'pt-status-ok' : 'pt-status-warn'
                      }`}
                    >
                      {r.tipe === 'Masuk' ? '+ Masuk' : '− Keluar'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap">
                    {formatTanggalIndo(r.tanggal)}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{r.label}</td>
                  <td className="py-2.5 px-3 max-w-[260px] truncate">{r.ket}</td>
                  <td className="py-2.5 px-3 font-mono-tabular font-bold text-right whitespace-nowrap">
                    {formatRupiah(r.nominal)}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusText status={r.status} />
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    {r.rawIn ? (
                      <button
                        type="button"
                        onClick={() => onOpenNota(r.rawIn)}
                        className="pt-btn-neutral px-2.5 py-1 rounded-md text-[11px] font-semibold"
                      >
                        Nota
                      </button>
                    ) : (
                      <span className="text-[11px]" style={{ color: 'var(--muted)' }}>
                        —
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden space-y-2.5">
          {combined.map((r) => (
            <div key={`${r.tipe}-${r.id}`} className="pt-surface-alt rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-xs font-bold">{r.kode}</span>
                <span
                  className={`inline-flex px-2 py-0.5 rounded-full font-mono-tabular text-[11px] font-bold ${
                    r.tipe === 'Masuk' ? 'pt-status-ok' : 'pt-status-warn'
                  }`}
                >
                  {r.tipe === 'Masuk' ? '+ Masuk' : '− Keluar'}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: 'var(--muted)' }}>
                  {r.label} · {formatTanggalIndo(r.tanggal)}
                </span>
                <span className="font-mono-tabular font-extrabold">{formatRupiah(r.nominal)}</span>
              </div>
              <div className="text-xs" style={{ color: 'var(--muted)' }}>
                {r.ket} · {r.status}
              </div>
              {r.rawIn && (
                <button
                  type="button"
                  onClick={() => onOpenNota(r.rawIn)}
                  className="pt-btn-neutral px-3 py-1 rounded-lg text-xs font-semibold mt-1"
                >
                  Lihat Nota
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminDaftarMenuView({ products }: { products: Produk[] }) {
  const active = products.filter((p) => p.status_aktif);
  return (
    <div className="space-y-5">
      <div className="pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
        <h1 className="text-2xl font-extrabold tracking-tight">
          Referensi Harga Menu ({active.length} Aktif)
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
          Daftar harga dan komposisi resmi UMKM Doyami (read-only untuk Admin).
        </p>
      </div>

      <div className="pt-surface rounded-2xl p-4">
        <div className="hidden md:block overflow-x-auto rounded-xl pt-surface-deep">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
              >
                <th className="py-2.5 px-3">Nama Produk</th>
                <th className="py-2.5 px-3">Kategori</th>
                <th className="py-2.5 px-3">Kemasan</th>
                <th className="py-2.5 px-3 text-right">Harga</th>
                <th className="py-2.5 px-3">Komposisi Ringkas</th>
              </tr>
            </thead>
            <tbody>
              {active.map((p) => (
                <tr key={p.id_produk} style={{ borderTop: '1px solid var(--border)' }}>
                  <td className="py-2.5 px-3 font-bold">{p.nama_produk}</td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{p.kategori}</td>
                  <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap">{p.kemasan}</td>
                  <td className="py-2.5 px-3 font-mono-tabular font-bold text-right whitespace-nowrap">
                    {formatRupiah(p.harga_jual)}
                  </td>
                  <td className="py-2.5 px-3 max-w-md" style={{ color: 'var(--muted)' }}>
                    {p.komposisi}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden space-y-2.5">
          {active.map((p) => (
            <div key={p.id_produk} className="pt-surface-alt rounded-xl p-3.5 space-y-1">
              <div className="flex items-start justify-between gap-2">
                <strong className="text-sm">{p.nama_produk}</strong>
                <span className="font-mono-tabular text-xs font-extrabold shrink-0">
                  {formatRupiah(p.harga_jual)}
                </span>
              </div>
              <div className="text-xs" style={{ color: 'var(--muted)' }}>
                {p.kategori} · {p.kemasan}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

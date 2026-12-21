import React, { useState } from 'react';
import { CheckCircle2, FileText, Pencil, Plus, Trash2 } from 'lucide-react';
import type {
  ExpenseCategory,
  IncomeChannel,
  PaymentMethod,
  Pemasukan,
  Pengeluaran,
  Pengguna,
} from '../types';
import {
  DEMO_REF_DATE,
  EXPENSE_CATEGORIES,
  INCOME_CHANNELS,
  PAYMENT_METHODS,
} from '../data/doyami';
import { formatRupiah, formatTanggalIndo } from '../utils/finance';
import { ConfirmModal, Modal, StatusText } from './UI';

export function OwnerPemasukanView({
  incomes,
  users,
  onAdd,
  onEdit,
  onDelete,
  onVerify,
  onOpenNota,
}: {
  incomes: Pemasukan[];
  users: Pengguna[];
  onAdd: (payload: {
    tanggal: string;
    kanal: IncomeChannel;
    metode_bayar: PaymentMethod;
    nominal_total: number;
    keterangan: string;
  }) => void;
  onEdit: (
    id: number,
    payload: {
      tanggal: string;
      kanal: IncomeChannel;
      metode_bayar: PaymentMethod;
      nominal_total: number;
      keterangan: string;
    }
  ) => void;
  onDelete: (id: number) => void;
  onVerify: (id: number) => void;
  onOpenNota: (tr: Pemasukan) => void;
}) {
  const [filterChannel, setFilterChannel] = useState<string>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Pemasukan | null>(null);
  const [pendingDel, setPendingDel] = useState<Pemasukan | null>(null);

  const [tanggal, setTanggal] = useState(DEMO_REF_DATE);
  const [kanal, setKanal] = useState<IncomeChannel>('Penjualan Langsung');
  const [metode, setMetode] = useState<PaymentMethod>('Tunai');
  const [nominal, setNominal] = useState('');
  const [keterangan, setKeterangan] = useState('');

  const userMap = new Map(users.map((u) => [u.id_pengguna, u.nama]));

  const rows = incomes
    .filter((x) => filterChannel === 'ALL' || x.kanal === filterChannel)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id_pemasukan - a.id_pemasukan);

  const totalNominal = rows.reduce((s, x) => s + x.nominal_total, 0);

  const openAddModal = () => {
    setEditing(null);
    setTanggal(DEMO_REF_DATE);
    setKanal('Penjualan Langsung');
    setMetode('Tunai');
    setNominal('');
    setKeterangan('');
    setFormOpen(true);
  };

  const openEditModal = (tr: Pemasukan) => {
    setEditing(tr);
    setTanggal(tr.tanggal);
    setKanal(tr.kanal);
    setMetode(tr.metode_bayar);
    setNominal(String(tr.nominal_total));
    setKeterangan(tr.keterangan);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(nominal);
    if (!val || val <= 0 || !keterangan.trim()) return;
    const payload = {
      tanggal,
      kanal,
      metode_bayar: metode,
      nominal_total: val,
      keterangan: keterangan.trim(),
    };
    if (editing) onEdit(editing.id_pemasukan, payload);
    else onAdd(payload);
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Data Pemasukan</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Total filter aktif:{' '}
            <strong className="font-mono-tabular" style={{ color: 'var(--text)' }}>
              {formatRupiah(totalNominal)}
            </strong>{' '}
            ({rows.length} transaksi) · Status otomatis Terverifikasi untuk input Owner.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Tambah Pemasukan
        </button>
      </div>

      {/* Filter 4 Kanal */}
      <div className="flex flex-wrap gap-1.5">
        {['ALL', ...INCOME_CHANNELS].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilterChannel(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              filterChannel === c ? 'pt-btn-hi' : 'pt-btn-neutral'
            }`}
          >
            {c === 'ALL' ? 'Semua Kanal' : c}
          </button>
        ))}
      </div>

      {!rows.length ? (
        <div className="pt-surface rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold mb-2">Belum ada transaksi pemasukan di kanal ini.</p>
          <button
            type="button"
            onClick={() => setFilterChannel('ALL')}
            className="pt-btn-neutral px-4 py-2 rounded-lg text-xs font-semibold"
          >
            Tampilkan Semua Kanal
          </button>
        </div>
      ) : (
        <div className="pt-surface rounded-2xl p-4">
          <div className="hidden md:block overflow-x-auto rounded-xl pt-surface-deep">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
                >
                  <th className="py-2.5 px-3">Kode</th>
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Kanal</th>
                  <th className="py-2.5 px-3">Keterangan</th>
                  <th className="py-2.5 px-3">Metode</th>
                  <th className="py-2.5 px-3 text-right">Nominal</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((tr) => (
                  <tr key={tr.id_pemasukan} style={{ borderTop: '1px solid var(--border)' }}>
                    <td className="py-2.5 px-3 font-mono-tabular font-semibold whitespace-nowrap">
                      {tr.kode_transaksi}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap">
                      {formatTanggalIndo(tr.tanggal)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">{tr.kanal}</td>
                    <td className="py-2.5 px-3 max-w-[230px]">
                      <div className="truncate font-medium">{tr.keterangan}</div>
                      <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                        Oleh {userMap.get(tr.id_pengguna) || 'Staff'}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">{tr.metode_bayar}</td>
                    <td className="py-2.5 px-3 font-mono-tabular font-bold text-right whitespace-nowrap">
                      {formatRupiah(tr.nominal_total)}
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusText status={tr.status_validasi} />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center justify-end gap-1 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenNota(tr)}
                          className="pt-btn-neutral px-2 py-1 rounded-md text-[11px] font-semibold"
                          aria-label={`Nota ${tr.kode_transaksi}`}
                        >
                          Nota
                        </button>
                        {tr.status_validasi !== 'Terverifikasi' && (
                          <button
                            type="button"
                            onClick={() => onVerify(tr.id_pemasukan)}
                            className="pt-btn-hi px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1"
                            aria-label={`Verifikasi ${tr.kode_transaksi}`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Cek OK
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(tr)}
                          className="pt-btn-neutral p-1.5 rounded-md"
                          aria-label={`Edit ${tr.kode_transaksi}`}
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDel(tr)}
                          className="pt-btn-danger p-1.5 rounded-md"
                          aria-label={`Hapus ${tr.kode_transaksi}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-2.5">
            {rows.map((tr) => (
              <div key={tr.id_pemasukan} className="pt-surface-alt rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono-tabular text-xs font-bold">{tr.kode_transaksi}</span>
                  <StatusText status={tr.status_validasi} />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span style={{ color: 'var(--muted)' }}>
                    {tr.kanal} · {tr.metode_bayar} · {formatTanggalIndo(tr.tanggal)}
                  </span>
                  <span className="font-mono-tabular font-extrabold">
                    {formatRupiah(tr.nominal_total)}
                  </span>
                </div>
                <div className="text-xs" style={{ color: 'var(--muted)' }}>
                  {tr.keterangan}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenNota(tr)}
                    className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Nota
                  </button>
                  {tr.status_validasi !== 'Terverifikasi' && (
                    <button
                      type="button"
                      onClick={() => onVerify(tr.id_pemasukan)}
                      className="pt-btn-hi px-3 py-1.5 rounded-lg text-xs font-bold"
                    >
                      Cek OK
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditModal(tr)}
                    className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDel(tr)}
                    className="pt-btn-danger px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit Pemasukan ${editing.kode_transaksi}` : 'Tambah Pemasukan (Owner)'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ow-in-tgl" className="block text-xs font-bold mb-1">
                Tanggal
              </label>
              <input
                id="ow-in-tgl"
                type="date"
                className="pt-input font-mono-tabular"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="ow-in-kanal" className="block text-xs font-bold mb-1">
                Kanal Pemasukan
              </label>
              <select
                id="ow-in-kanal"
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
              <label htmlFor="ow-in-met" className="block text-xs font-bold mb-1">
                Metode Bayar
              </label>
              <select
                id="ow-in-met"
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
              <label htmlFor="ow-in-nom" className="block text-xs font-bold mb-1">
                Nominal Total (Rp)
              </label>
              <input
                id="ow-in-nom"
                type="number"
                min={500}
                className="pt-input font-mono-tabular"
                value={nominal}
                onChange={(e) => setNominal(e.target.value)}
                placeholder="Mis. 250000"
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="ow-in-ket" className="block text-xs font-bold mb-1">
              Keterangan
            </label>
            <input
              id="ow-in-ket"
              className="pt-input"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Mis. Pesanan langsung / bazar"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="pt-btn-neutral px-4 py-2 rounded-lg text-xs font-semibold"
            >
              Batal
            </button>
            <button type="submit" className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold">
              {editing ? 'Simpan Perubahan' : 'Simpan Pemasukan'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(pendingDel)}
        title="Hapus Transaksi Pemasukan"
        description={`Yakin ingin menghapus transaksi ${pendingDel?.kode_transaksi || ''} (${formatRupiah(
          pendingDel?.nominal_total || 0
        )})? Data akan langsung dikeluarkan dari perhitungan Laba Usaha.`}
        onCancel={() => setPendingDel(null)}
        onConfirm={() => {
          if (pendingDel) onDelete(pendingDel.id_pemasukan);
          setPendingDel(null);
        }}
      />
    </div>
  );
}

export function OwnerPengeluaranView({
  expenses,
  users,
  onAdd,
  onEdit,
  onDelete,
  onVerify,
}: {
  expenses: Pengeluaran[];
  users: Pengguna[];
  onAdd: (payload: {
    tanggal: string;
    kategori: ExpenseCategory;
    nominal: number;
    keterangan: string;
    bukti_nota: string;
    bukti_preview?: string;
  }) => void;
  onEdit: (
    id: number,
    payload: {
      tanggal: string;
      kategori: ExpenseCategory;
      nominal: number;
      keterangan: string;
      bukti_nota: string;
      bukti_preview?: string;
    }
  ) => void;
  onDelete: (id: number) => void;
  onVerify: (id: number) => void;
}) {
  const [filterCat, setFilterCat] = useState<string>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Pengeluaran | null>(null);
  const [pendingDel, setPendingDel] = useState<Pengeluaran | null>(null);
  const [previewItem, setPreviewItem] = useState<Pengeluaran | null>(null);

  const [tanggal, setTanggal] = useState(DEMO_REF_DATE);
  const [kategori, setKategori] = useState<ExpenseCategory>('Bahan Baku');
  const [nominal, setNominal] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [buktiNota, setBuktiNota] = useState('');
  const [buktiPreview, setBuktiPreview] = useState<string | undefined>(undefined);

  const userMap = new Map(users.map((u) => [u.id_pengguna, u.nama]));

  const rows = expenses
    .filter((x) => filterCat === 'ALL' || x.kategori === filterCat)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id_pengeluaran - a.id_pengeluaran);

  const totalNominal = rows.reduce((s, x) => s + x.nominal, 0);

  const openAddModal = () => {
    setEditing(null);
    setTanggal(DEMO_REF_DATE);
    setKategori('Bahan Baku');
    setNominal('');
    setKeterangan('');
    setBuktiNota('');
    setBuktiPreview(undefined);
    setFormOpen(true);
  };

  const openEditModal = (tr: Pengeluaran) => {
    setEditing(tr);
    setTanggal(tr.tanggal);
    setKategori(tr.kategori);
    setNominal(String(tr.nominal));
    setKeterangan(tr.keterangan);
    setBuktiNota(tr.bukti_nota);
    setBuktiPreview(tr.bukti_preview);
    setFormOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return;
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
    if (!val || val <= 0 || !keterangan.trim()) return;
    const payload = {
      tanggal,
      kategori,
      nominal: val,
      keterangan: keterangan.trim(),
      bukti_nota: buktiNota.trim() || 'nota_manual.jpg',
      bukti_preview: buktiPreview,
    };
    if (editing) onEdit(editing.id_pengeluaran, payload);
    else onAdd(payload);
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Pengeluaran Operasional</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Total filter aktif:{' '}
            <strong className="font-mono-tabular" style={{ color: 'var(--text)' }}>
              {formatRupiah(totalNominal)}
            </strong>{' '}
            ({rows.length} catatan) · 6 kategori resmi Cash Basis.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Tambah Pengeluaran
        </button>
      </div>

      {/* Filter 6 Kategori */}
      <div className="flex flex-wrap gap-1.5">
        {['ALL', ...EXPENSE_CATEGORIES].map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setFilterCat(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
              filterCat === c ? 'pt-btn-hi' : 'pt-btn-neutral'
            }`}
          >
            {c === 'ALL' ? 'Semua' : c}
          </button>
        ))}
      </div>

      {!rows.length ? (
        <div className="pt-surface rounded-2xl p-10 text-center">
          <p className="text-sm font-semibold mb-2">Belum ada pengeluaran di kategori ini.</p>
          <button
            type="button"
            onClick={() => setFilterCat('ALL')}
            className="pt-btn-neutral px-4 py-2 rounded-lg text-xs font-semibold"
          >
            Tampilkan Semua Kategori
          </button>
        </div>
      ) : (
        <div className="pt-surface rounded-2xl p-4">
          <div className="hidden md:block overflow-x-auto rounded-xl pt-surface-deep">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr
                  className="text-[11px] font-bold uppercase tracking-wider"
                  style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
                >
                  <th className="py-2.5 px-3">Kode</th>
                  <th className="py-2.5 px-3">Tanggal</th>
                  <th className="py-2.5 px-3">Kategori</th>
                  <th className="py-2.5 px-3">Keterangan</th>
                  <th className="py-2.5 px-3">Bukti Nota</th>
                  <th className="py-2.5 px-3 text-right">Nominal</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((tr) => (
                  <tr key={tr.id_pengeluaran} style={{ borderTop: '1px solid var(--border)' }}>
                    <td className="py-2.5 px-3 font-mono-tabular font-semibold whitespace-nowrap">
                      {tr.kode_transaksi}
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap">
                      {formatTanggalIndo(tr.tanggal)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap font-semibold">{tr.kategori}</td>
                    <td className="py-2.5 px-3 max-w-[230px]">
                      <div className="truncate">{tr.keterangan}</div>
                      <div className="text-[11px]" style={{ color: 'var(--muted)' }}>
                        Oleh {userMap.get(tr.id_pengguna) || 'Staff'}
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(tr)}
                        className="inline-flex items-center gap-1 font-mono-tabular text-[11px] underline underline-offset-2 hover:opacity-80"
                        style={{ color: 'var(--accent-ink)' }}
                      >
                        <FileText className="w-3 h-3" />
                        <span className="max-w-[130px] truncate">{tr.bukti_nota}</span>
                      </button>
                    </td>
                    <td className="py-2.5 px-3 font-mono-tabular font-bold text-right whitespace-nowrap">
                      {formatRupiah(tr.nominal)}
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusText status={tr.status_validasi} />
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center justify-end gap-1 whitespace-nowrap">
                        {tr.status_validasi !== 'Terverifikasi' && (
                          <button
                            type="button"
                            onClick={() => onVerify(tr.id_pengeluaran)}
                            className="pt-btn-hi px-2 py-1 rounded-md text-[11px] font-bold flex items-center gap-1"
                            aria-label={`Verifikasi ${tr.kode_transaksi}`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            Cek OK
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditModal(tr)}
                          className="pt-btn-neutral p-1.5 rounded-md"
                          aria-label={`Edit ${tr.kode_transaksi}`}
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setPendingDel(tr)}
                          className="pt-btn-danger p-1.5 rounded-md"
                          aria-label={`Hapus ${tr.kode_transaksi}`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="md:hidden space-y-2.5">
            {rows.map((tr) => (
              <div key={tr.id_pengeluaran} className="pt-surface-alt rounded-xl p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold">{tr.kategori}</span>
                  <StatusText status={tr.status_validasi} />
                </div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono-tabular" style={{ color: 'var(--muted)' }}>
                    {tr.kode_transaksi} · {formatTanggalIndo(tr.tanggal)}
                  </span>
                  <span className="font-mono-tabular font-extrabold">
                    {formatRupiah(tr.nominal)}
                  </span>
                </div>
                <div className="text-xs" style={{ color: 'var(--muted)' }}>
                  {tr.keterangan} · Bukti: {tr.bukti_nota}
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setPreviewItem(tr)}
                    className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Bukti
                  </button>
                  {tr.status_validasi !== 'Terverifikasi' && (
                    <button
                      type="button"
                      onClick={() => onVerify(tr.id_pengeluaran)}
                      className="pt-btn-hi px-3 py-1.5 rounded-lg text-xs font-bold"
                    >
                      Cek OK
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openEditModal(tr)}
                    className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDel(tr)}
                    className="pt-btn-danger px-3 py-1.5 rounded-lg text-xs font-semibold"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Form */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={
          editing ? `Edit Pengeluaran ${editing.kode_transaksi}` : 'Tambah Pengeluaran (Owner)'
        }
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="ow-out-tgl" className="block text-xs font-bold mb-1">
                Tanggal
              </label>
              <input
                id="ow-out-tgl"
                type="date"
                className="pt-input font-mono-tabular"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="ow-out-kat" className="block text-xs font-bold mb-1">
                Kategori
              </label>
              <select
                id="ow-out-kat"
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
              <label htmlFor="ow-out-nom" className="block text-xs font-bold mb-1">
                Nominal (Rp)
              </label>
              <input
                id="ow-out-nom"
                type="number"
                min={500}
                className="pt-input font-mono-tabular"
                value={nominal}
                onChange={(e) => setNominal(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="ow-out-bukti" className="block text-xs font-bold mb-1">
                Upload Bukti (JPG/PNG/PDF, maks. 2 MB)
              </label>
              <input
                id="ow-out-bukti"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                className="pt-input text-xs"
                onChange={handleFileChange}
              />
            </div>
          </div>
          <div>
            <label htmlFor="ow-out-ket" className="block text-xs font-bold mb-1">
              Keterangan
            </label>
            <input
              id="ow-out-ket"
              className="pt-input"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Rincian belanja operasional"
              required
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="pt-btn-neutral px-4 py-2 rounded-lg text-xs font-semibold"
            >
              Batal
            </button>
            <button type="submit" className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold">
              {editing ? 'Simpan Perubahan' : 'Simpan Pengeluaran'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Preview Bukti */}
      <Modal
        open={Boolean(previewItem)}
        onClose={() => setPreviewItem(null)}
        title={`Bukti Nota · ${previewItem?.kode_transaksi || ''}`}
        subtitle={previewItem?.bukti_nota}
        maxWidth="max-w-md"
      >
        {previewItem?.bukti_preview ? (
          <img
            src={previewItem.bukti_preview}
            alt={`Bukti nota ${previewItem.kode_transaksi}`}
            className="w-full max-h-[60vh] object-contain rounded-xl border"
            style={{ borderColor: 'var(--border)' }}
          />
        ) : (
          <div className="pt-surface-alt rounded-xl p-6 text-center space-y-2">
            <FileText className="w-10 h-10 mx-auto opacity-60" />
            <div className="font-mono-tabular text-xs font-bold">{previewItem?.bukti_nota}</div>
            <p className="text-xs" style={{ color: 'var(--muted)' }}>
              {previewItem?.keterangan} · {formatRupiah(previewItem?.nominal || 0)}
            </p>
            <p className="text-[11px]" style={{ color: 'var(--muted)' }}>
              Arsip bukti simulasi terdaftar untuk verifikasi Owner.
            </p>
          </div>
        )}
      </Modal>

      <ConfirmModal
        open={Boolean(pendingDel)}
        title="Hapus Catatan Pengeluaran"
        description={`Yakin ingin menghapus pengeluaran ${pendingDel?.kode_transaksi || ''} (${formatRupiah(
          pendingDel?.nominal || 0
        )})?`}
        onCancel={() => setPendingDel(null)}
        onConfirm={() => {
          if (pendingDel) onDelete(pendingDel.id_pengeluaran);
          setPendingDel(null);
        }}
      />
    </div>
  );
}

import React, { useState } from 'react';
import { Pencil, Plus, Search } from 'lucide-react';
import type { ProductCategory, Produk } from '../types';
import { PRODUCT_CATEGORIES } from '../data/doyami';
import { formatRupiah } from '../utils/finance';
import { Modal, ProductImage, StatusText } from './UI';

export function OwnerProductsView({
  products,
  onSave,
  onToggleActive,
}: {
  products: Produk[];
  onSave: (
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
  ) => void;
  onToggleActive: (id: number) => void;
}) {
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Produk | null>(null);

  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState<ProductCategory>('Mie Kelor');
  const [harga, setHarga] = useState('20000');
  const [kemasan, setKemasan] = useState('Pouch 65g');
  const [komposisi, setKomposisi] = useState('');
  const [labels, setLabels] = useState('Halal Indonesia');
  const [foto, setFoto] = useState<string | undefined>(undefined);

  const filtered = products.filter((p) => {
    const okC = filterCat === 'ALL' || p.kategori === filterCat;
    const q = search.trim().toLowerCase();
    const okS =
      !q ||
      p.nama_produk.toLowerCase().includes(q) ||
      p.komposisi.toLowerCase().includes(q) ||
      p.kategori.toLowerCase().includes(q);
    return okC && okS;
  });

  const openAdd = () => {
    setEditing(null);
    setNama('');
    setKategori('Mie Kelor');
    setHarga('20000');
    setKemasan('Pouch 65g');
    setKomposisi('');
    setLabels('Halal Indonesia');
    setFoto(undefined);
    setFormOpen(true);
  };

  const openEdit = (p: Produk) => {
    setEditing(p);
    setNama(p.nama_produk);
    setKategori(p.kategori);
    setHarga(String(p.harga_jual));
    setKemasan(p.kemasan);
    setKomposisi(p.komposisi);
    setLabels(p.label_info.join(', '));
    setFoto(p.foto_produk);
    setFormOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => setFoto(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim() || !komposisi.trim()) return;
    onSave(editing ? editing.id_produk : null, {
      nama_produk: nama.trim(),
      kategori,
      harga_jual: Math.max(1000, Number(harga || 0)),
      kemasan: kemasan.trim() || '-',
      komposisi: komposisi.trim(),
      label_info: labels
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      foto_produk: foto,
    });
    setFormOpen(false);
  };

  return (
    <div className="space-y-5">
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Katalog Menu Doyami ({products.length} Produk)
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Gunakan toggle Aktif / Nonaktif agar riwayat transaksi lama pada{' '}
            <span className="font-mono-tabular">detail_pemasukan</span> tetap aman.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Tambah Menu
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="pt-surface rounded-2xl p-3.5 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Cari menu Doyami"
            className="pt-input pl-9"
            placeholder="Cari menu atau bahan (mis. kelor, tenggiri, jahe)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter kategori produk"
          className="pt-input sm:w-56"
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
        >
          <option value="ALL">Semua Kategori (5)</option>
          {PRODUCT_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-surface rounded-2xl p-4">
        <div className="hidden md:block overflow-x-auto rounded-xl pt-surface-deep">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
              >
                <th className="py-2.5 px-3">Menu</th>
                <th className="py-2.5 px-3">Kategori</th>
                <th className="py-2.5 px-3">Kemasan</th>
                <th className="py-2.5 px-3 text-right">Harga Jual</th>
                <th className="py-2.5 px-3">Label</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p.id_produk} style={{ borderTop: '1px solid var(--border)' }}>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-lg overflow-hidden shrink-0 border flex items-center justify-center"
                        style={{
                          backgroundColor: 'var(--surface-alt)',
                          borderColor: 'var(--border)',
                        }}
                      >
                        <ProductImage
                          src={p.foto_produk}
                          alt={p.nama_produk}
                          kategori={p.kategori}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold">{p.nama_produk}</div>
                        <div className="text-[11px] truncate max-w-[260px]" style={{ color: 'var(--muted)' }}>
                          {p.sumber_data}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">{p.kategori}</td>
                  <td className="py-2.5 px-3 font-mono-tabular whitespace-nowrap">{p.kemasan}</td>
                  <td className="py-2.5 px-3 font-mono-tabular font-bold text-right whitespace-nowrap">
                    {formatRupiah(p.harga_jual)}
                  </td>
                  <td className="py-2.5 px-3 text-[11px]" style={{ color: 'var(--muted)' }}>
                    {p.label_info.join(' · ')}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusText status={p.status_aktif ? 'Aktif' : 'Nonaktif'} />
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="pt-btn-neutral px-2.5 py-1 rounded-md text-[11px] font-semibold inline-flex items-center gap-1"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleActive(p.id_produk)}
                        className="pt-btn-neutral px-2.5 py-1 rounded-md text-[11px] font-semibold"
                      >
                        {p.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden space-y-2.5">
          {filtered.map((p) => (
            <div key={p.id_produk} className="pt-surface-alt rounded-xl p-3.5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="font-bold text-sm">{p.nama_produk}</div>
                <StatusText status={p.status_aktif ? 'Aktif' : 'Nonaktif'} />
              </div>
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: 'var(--muted)' }}>
                  {p.kategori} · {p.kemasan}
                </span>
                <span className="font-mono-tabular font-extrabold">
                  {formatRupiah(p.harga_jual)}
                </span>
              </div>
              <div className="text-xs line-clamp-2" style={{ color: 'var(--muted)' }}>
                {p.komposisi}
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => openEdit(p)}
                  className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onToggleActive(p.id_produk)}
                  className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold"
                >
                  {p.status_aktif ? 'Nonaktifkan' : 'Aktifkan'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit Menu · ${editing.nama_produk}` : 'Tambah Menu Baru'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="pf-nama" className="block text-xs font-bold mb-1">
                Nama Produk
              </label>
              <input
                id="pf-nama"
                className="pt-input"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="pf-kat" className="block text-xs font-bold mb-1">
                Kategori
              </label>
              <select
                id="pf-kat"
                className="pt-input"
                value={kategori}
                onChange={(e) => setKategori(e.target.value as ProductCategory)}
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pf-harga" className="block text-xs font-bold mb-1">
                Harga Jual (Rp)
              </label>
              <input
                id="pf-harga"
                type="number"
                min={1000}
                className="pt-input font-mono-tabular"
                value={harga}
                onChange={(e) => setHarga(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="pf-kemasan" className="block text-xs font-bold mb-1">
                Kemasan / Berat
              </label>
              <input
                id="pf-kemasan"
                className="pt-input"
                value={kemasan}
                onChange={(e) => setKemasan(e.target.value)}
                required
              />
            </div>
          </div>
          <div>
            <label htmlFor="pf-komp" className="block text-xs font-bold mb-1">
              Komposisi Asli
            </label>
            <textarea
              id="pf-komp"
              rows={2}
              className="pt-input"
              value={komposisi}
              onChange={(e) => setKomposisi(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="pf-label" className="block text-xs font-bold mb-1">
              Label Info (pisahkan dengan koma)
            </label>
            <input
              id="pf-label"
              className="pt-input"
              value={labels}
              onChange={(e) => setLabels(e.target.value)}
              placeholder="SNI, Halal Indonesia, 137 Kalori"
            />
          </div>
          <div>
            <label htmlFor="pf-foto" className="block text-xs font-bold mb-1">
              Foto Produk Opsional (maks. 2 MB)
            </label>
            <input
              id="pf-foto"
              type="file"
              accept="image/*"
              className="pt-input text-xs"
              onChange={handlePhotoUpload}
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
              Simpan Menu
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

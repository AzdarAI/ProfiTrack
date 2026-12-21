import React, { useEffect, useState } from 'react';
import {
  Copy,
  ExternalLink,
  MapPin,
  MessageCircle,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import type { CartItem, Produk } from '../types';
import {
  DOYAMI_ASSETS,
  DOYAMI_GALLERY,
  DOYAMI_PROFILE,
  PRODUCT_CATEGORIES,
} from '../data/doyami';
import {
  buildCartOrderText,
  buildWhatsAppCartUrl,
  buildWhatsAppOrderUrl,
  formatRupiah,
} from '../utils/finance';
import { Modal, ProductImage } from './UI';

export function EtalasePublikView({
  products,
  cart,
  onAddToCart,
  onOpenCart,
  onOpenAbout,
  onNotify,
}: {
  products: Produk[];
  cart: CartItem[];
  onAddToCart: (product: Produk, qty?: number) => void;
  onOpenCart: () => void;
  onOpenAbout: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'info' | 'warn') => void;
}) {
  const [cat, setCat] = useState('ALL');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState<Produk | null>(null);
  const [detailQty, setDetailQty] = useState(1);

  const list = products
    .filter((p) => {
      if (!p.status_aktif) return false;
      const okC = cat === 'ALL' || p.kategori === cat;
      const q = search.trim().toLowerCase();
      const okS =
        !q ||
        p.nama_produk.toLowerCase().includes(q) ||
        p.komposisi.toLowerCase().includes(q) ||
        p.kategori.toLowerCase().includes(q);
      return okC && okS;
    })
    .sort((a, b) => {
      const aHas = Boolean(a.foto_produk);
      const bHas = Boolean(b.foto_produk);
      if (aHas === bHas) return 0;
      return aHas ? -1 : 1;
    });

  const withPhotoList = list.filter((p) => Boolean(p.foto_produk));
  const withoutPhotoList = list.filter((p) => !p.foto_produk);

  const getProductImageMeta = (src?: string) => {
    if (!src) {
      return { className: 'w-full h-full object-cover object-center', bg: 'var(--surface-alt)' };
    }
    if (src.includes('image_81247a77.png')) {
      return { className: 'w-full h-full object-contain p-1.5', bg: '#1D2021' };
    }
    return { className: 'w-full h-full object-contain p-2', bg: '#F4EFE4' };
  };

  const cartQtyMap = new Map(cart.map((c) => [c.id_produk, c.qty]));
  const totalCartItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const totalCartAmount = cart.reduce((sum, item) => {
    const prod = products.find((p) => p.id_produk === item.id_produk);
    return sum + (prod ? prod.harga_jual * item.qty : 0);
  }, 0);

  const openDetail = (p: Produk) => {
    setDetail(p);
    setDetailQty(1);
  };

  const handleCopyInfo = (p: Produk) => {
    const text = `${p.nama_produk} (${p.kemasan} - ${formatRupiah(p.harga_jual)}) — UMKM Doyami WA ${DOYAMI_PROFILE.waDisplay}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => onNotify('Info produk disalin ke clipboard.', 'ok'))
        .catch(() => onNotify('Gagal menyalin info produk.', 'warn'));
    } else {
      onNotify('Info produk disalin ke clipboard.', 'ok');
    }
  };

  return (
    <div className={`space-y-6 ${totalCartItems > 0 ? 'pb-20' : ''}`}>
      {/* Hero Banner with Authentic Flatlay Photo */}
      <section
        className="rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border items-stretch"
        style={{ backgroundColor: 'var(--header-bg)', borderColor: 'var(--border-strong)' }}
      >
        <div
          className="lg:col-span-7 p-6 md:p-8 flex flex-col justify-center gap-4"
          style={{ color: 'var(--header-text)' }}
        >
          <div className="text-xs font-mono-tabular opacity-85">
            Program 100.000 Sultan Muda Sumsel · Binaan TP PKK Kec. Jakabaring
          </div>
          <h1
            className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight"
            style={{ textWrap: 'balance' }}
          >
            Doyami — &ldquo;{DOYAMI_PROFILE.tagline}&rdquo;
          </h1>
          <p className="text-sm md:text-base opacity-90 max-w-xl leading-relaxed">
            Inovasi pangan sehat berbahan dasar daun kelor, tepung mocaf, dan rempah nusantara
            dari Palembang. Tanpa pengawet, bernutrisi, memberdayakan ibu rumah tangga lokal.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono-tabular opacity-85">
            <span>{products.filter((p) => p.status_aktif).length} Produk Asli</span>
            <span aria-hidden="true">·</span>
            <span>Mie Kelor 137 Kalori</span>
            <span aria-hidden="true">·</span>
            <span>Halal & SNI</span>
            <span aria-hidden="true">·</span>
            <span>IG {DOYAMI_PROFILE.ig}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={buildWhatsAppOrderUrl(DOYAMI_PROFILE.waIntl)}
              target="_blank"
              rel="noopener noreferrer"
              className="pt-btn-cta px-5 py-2.5 rounded-lg text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Pesan via WhatsApp
            </a>
            <button
              type="button"
              onClick={onOpenCart}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold border inline-flex items-center gap-2 whitespace-nowrap transition-opacity hover:opacity-90"
              style={{
                borderColor: 'rgba(220, 229, 211, 0.36)',
                backgroundColor: 'rgba(24, 36, 21, 0.24)',
                color: 'var(--header-text)',
              }}
            >
              <ShoppingCart className="w-4 h-4" />
              Keranjang{totalCartItems > 0 ? ` (${totalCartItems})` : ''}
            </button>
            <button
              type="button"
              onClick={onOpenAbout}
              className="px-4 py-2.5 rounded-lg text-sm font-semibold border whitespace-nowrap transition-opacity hover:opacity-90"
              style={{
                borderColor: 'rgba(220, 229, 211, 0.36)',
                backgroundColor: 'rgba(24, 36, 21, 0.24)',
                color: 'var(--header-text)',
              }}
            >
              Profil & Lokasi Usaha
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] lg:min-h-full overflow-hidden">
          <img
            src={DOYAMI_ASSETS.productFlatlay}
            alt="Rangkaian produk asli UMKM Doyami: Mie Kelor, Pempek Krispy, Wedang Kelor, dan Wedang Jahe"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover transition-transform duration-700 hover:scale-[1.04]"
          />
        </div>
      </section>

      {/* Search & Category Filter */}
      <div className="space-y-3">
        <div className="pt-surface rounded-2xl p-3.5 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
            <input
              type="search"
              aria-label="Cari produk Doyami"
              className="pt-input pl-9"
              placeholder="Cari Mie Kelor, Pempek Krispy, Wedang, Keripik..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            aria-label="Pilih kategori etalase"
            className="pt-input sm:w-56"
            value={cat}
            onChange={(e) => setCat(e.target.value)}
          >
            <option value="ALL">
              Semua Kategori ({products.filter((p) => p.status_aktif).length})
            </option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['ALL', ...PRODUCT_CATEGORIES].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                cat === c ? 'pt-btn-hi' : 'pt-btn-neutral'
              }`}
            >
              {c === 'ALL' ? 'Semua Menu' : c}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Produk */}
      {!list.length ? (
        <div className="pt-surface rounded-2xl p-10 text-center space-y-3">
          <h2 className="text-base font-bold">Menu Tidak Ditemukan</h2>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>
            Coba kata kunci lain atau reset filter kategori.
          </p>
          <button
            type="button"
            onClick={() => {
              setCat('ALL');
              setSearch('');
            }}
            className="pt-btn-hi px-4 py-2 rounded-lg text-xs font-bold"
          >
            Reset Filter
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {withPhotoList.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {withPhotoList.map((p, idx) => {
                const inCartQty = cartQtyMap.get(p.id_produk) || 0;
                const imgMeta = getProductImageMeta(p.foto_produk);
                return (
                  <article
                    key={`${cat}-${p.id_produk}`}
                    className="group pt-surface pt-card-lift pt-anim-card rounded-2xl overflow-hidden flex flex-col"
                    style={{ animationDelay: `${Math.min(idx, 11) * 45}ms` }}
                  >
                    <div
                      className="relative h-56 overflow-hidden flex items-center justify-center cursor-pointer"
                      style={{
                        backgroundColor: imgMeta.bg,
                        borderBottom: '1px solid var(--border)',
                      }}
                      onClick={() => openDetail(p)}
                    >
                      <ProductImage
                        src={p.foto_produk}
                        alt={p.nama_produk}
                        kategori={p.kategori}
                        className={`${imgMeta.className} transition-transform duration-500 ease-out group-hover:scale-[1.06]`}
                      />
                      {inCartQty > 0 && (
                        <span
                          key={inCartQty}
                          className="pt-anim-pop absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md font-mono-tabular text-[11px] font-bold"
                          style={{
                            backgroundColor: 'var(--accent)',
                            color: 'var(--accent-text)',
                          }}
                        >
                          Di keranjang: {inCartQty}
                        </span>
                      )}
                      <span
                        className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md font-mono-tabular text-[11px] font-bold"
                        style={{
                          backgroundColor: 'rgba(24, 36, 21, 0.84)',
                          color: '#DCE5D3',
                        }}
                      >
                        {p.kemasan}
                      </span>
                    </div>

                    <div className="p-4 flex flex-col flex-1 gap-2">
                      <div className="text-[11px] font-mono-tabular" style={{ color: 'var(--muted)' }}>
                        {p.kategori} · {p.label_info.slice(0, 2).join(' · ')}
                      </div>
                      <h2
                        className="text-base font-extrabold leading-snug cursor-pointer hover:opacity-85"
                        onClick={() => openDetail(p)}
                      >
                        {p.nama_produk}
                      </h2>
                      <p
                        className="text-xs leading-relaxed line-clamp-2 flex-1"
                        style={{ color: 'var(--muted)' }}
                      >
                        {p.komposisi}
                      </p>
                      <div
                        className="pt-3 mt-1 space-y-2.5"
                        style={{ borderTop: '1px solid var(--border)' }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="font-mono-tabular text-base font-extrabold"
                            style={{ color: 'var(--accent-ink)' }}
                          >
                            {formatRupiah(p.harga_jual)}
                          </span>
                          <button
                            type="button"
                            onClick={() => openDetail(p)}
                            className="text-xs font-semibold underline-offset-2 hover:underline"
                            style={{ color: 'var(--muted)' }}
                          >
                            Lihat Detail
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => onAddToCart(p, 1)}
                          className="pt-btn-cta w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          Tambah ke Keranjang
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {withoutPhotoList.length > 0 && (
            <section className="space-y-4">
              {withPhotoList.length > 0 && (
                <div
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pt-2 pb-3"
                  style={{ borderBottom: '1px solid var(--border)' }}
                >
                  <h2 className="text-base font-extrabold">
                    Produk Lainnya ({withoutPhotoList.length})
                  </h2>
                  <span className="text-xs" style={{ color: 'var(--muted)' }}>
                    Foto produk sedang dilengkapi · Tetap bisa dipesan via keranjang
                  </span>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {withoutPhotoList.map((p, idx) => {
                  const inCartQty = cartQtyMap.get(p.id_produk) || 0;
                  return (
                    <article
                      key={`${cat}-${p.id_produk}`}
                      className="group pt-surface pt-card-lift pt-anim-card rounded-2xl overflow-hidden flex flex-col"
                      style={{ animationDelay: `${Math.min(idx, 12) * 35}ms` }}
                    >
                      <div
                        className="relative h-40 overflow-hidden flex items-center justify-center cursor-pointer"
                        style={{
                          backgroundColor: 'var(--surface-alt)',
                          borderBottom: '1px solid var(--border)',
                        }}
                        onClick={() => openDetail(p)}
                      >
                        <ProductImage
                          src={p.foto_produk}
                          alt={p.nama_produk}
                          kategori={p.kategori}
                          className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                        />
                        {inCartQty > 0 && (
                          <span
                            key={inCartQty}
                            className="pt-anim-pop absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md font-mono-tabular text-[11px] font-bold"
                            style={{
                              backgroundColor: 'var(--accent)',
                              color: 'var(--accent-text)',
                            }}
                          >
                            Di keranjang: {inCartQty}
                          </span>
                        )}
                        <span
                          className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md font-mono-tabular text-[11px] font-bold"
                          style={{
                            backgroundColor: 'rgba(24, 36, 21, 0.84)',
                            color: '#DCE5D3',
                          }}
                        >
                          {p.kemasan}
                        </span>
                      </div>

                      <div className="p-4 flex flex-col flex-1 gap-2">
                        <div className="text-[11px] font-mono-tabular" style={{ color: 'var(--muted)' }}>
                          {p.kategori} · {p.label_info.slice(0, 2).join(' · ')}
                        </div>
                        <h2
                          className="text-base font-extrabold leading-snug cursor-pointer hover:opacity-85"
                          onClick={() => openDetail(p)}
                        >
                          {p.nama_produk}
                        </h2>
                        <p
                          className="text-xs leading-relaxed line-clamp-2 flex-1"
                          style={{ color: 'var(--muted)' }}
                        >
                          {p.komposisi}
                        </p>
                        <div
                          className="pt-3 mt-1 space-y-2.5"
                          style={{ borderTop: '1px solid var(--border)' }}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className="font-mono-tabular text-base font-extrabold"
                              style={{ color: 'var(--accent-ink)' }}
                            >
                              {formatRupiah(p.harga_jual)}
                            </span>
                            <button
                              type="button"
                              onClick={() => openDetail(p)}
                              className="text-xs font-semibold underline-offset-2 hover:underline"
                              style={{ color: 'var(--muted)' }}
                            >
                              Lihat Detail
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAddToCart(p, 1)}
                            className="pt-btn-cta w-full py-2 px-3 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-1.5"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            Tambah ke Keranjang
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Floating Cart Summary Bar */}
      {totalCartItems > 0 && (
        <div className="pt-anim-float-in fixed bottom-4 right-4 left-4 sm:left-auto z-[120] flex justify-end no-print">
          <button
            type="button"
            onClick={onOpenCart}
            className="pt-btn-cta w-full sm:w-auto px-5 py-3 rounded-xl font-bold text-sm flex items-center justify-between sm:justify-center gap-4 border"
            style={{
              borderColor: 'rgba(24, 36, 21, 0.2)',
              boxShadow: '0 10px 28px rgba(24, 36, 21, 0.36)',
            }}
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              <span key={totalCartItems} className="pt-anim-pop inline-block">
                Keranjang ({totalCartItems})
              </span>
            </span>
            <span key={totalCartAmount} className="pt-anim-fade font-mono-tabular">
              {formatRupiah(totalCartAmount)}
            </span>
          </button>
        </div>
      )}

      {/* Modal Detail Produk */}
      <Modal
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        title={detail?.nama_produk || ''}
        subtitle={detail ? `${detail.kategori} · ${detail.kemasan}` : undefined}
        maxWidth="max-w-lg"
      >
        {detail && (
          <div className="space-y-4">
            <div
              className="h-64 rounded-xl overflow-hidden flex items-center justify-center border"
              style={{
                backgroundColor: getProductImageMeta(detail.foto_produk).bg,
                borderColor: 'var(--border)',
              }}
            >
              <ProductImage
                src={detail.foto_produk}
                alt={detail.nama_produk}
                kategori={detail.kategori}
                className={getProductImageMeta(detail.foto_produk).className}
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                {detail.label_info.join(' · ')}
              </div>
              <div
                className="font-mono-tabular text-xl font-extrabold"
                style={{ color: 'var(--accent-ink)' }}
              >
                {formatRupiah(detail.harga_jual)}
              </div>
            </div>

            <div className="pt-surface-alt rounded-xl p-4">
              <div className="text-xs font-bold mb-1">Komposisi Asli</div>
              <p className="text-sm leading-relaxed">{detail.komposisi}</p>
            </div>

            <div className="text-xs" style={{ color: 'var(--muted)' }}>
              Sumber referensi: {detail.sumber_data}
            </div>

            {/* Qty & Add to Cart */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div
                className="flex items-center justify-between rounded-lg border px-2 py-1 sm:w-32"
                style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--surface-alt)' }}
              >
                <button
                  type="button"
                  aria-label="Kurangi jumlah"
                  onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 rounded-md flex items-center justify-center hover:opacity-80"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-mono-tabular text-sm font-bold">{detailQty}</span>
                <button
                  type="button"
                  aria-label="Tambah jumlah"
                  onClick={() => setDetailQty((q) => q + 1)}
                  className="w-8 h-8 rounded-md flex items-center justify-center hover:opacity-80"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  onAddToCart(detail, detailQty);
                  setDetail(null);
                }}
                className="pt-btn-cta flex-1 py-2.5 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-2"
              >
                <ShoppingCart className="w-4 h-4" />
                Tambah ke Keranjang ({formatRupiah(detail.harga_jual * detailQty)})
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <a
                href={buildWhatsAppOrderUrl(
                  DOYAMI_PROFILE.waIntl,
                  detail.nama_produk,
                  detail.kemasan,
                  detail.harga_jual
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="pt-btn-hi flex-1 py-2.5 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Pesan Langsung via WA
              </a>
              <button
                type="button"
                onClick={() => handleCopyInfo(detail)}
                className="pt-btn-neutral py-2.5 px-4 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin Info
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function CartDrawer({
  open,
  cart,
  products,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
  onNotify,
}: {
  open: boolean;
  cart: CartItem[];
  products: Produk[];
  onClose: () => void;
  onUpdateQty: (productId: number, qty: number) => void;
  onRemove: (productId: number) => void;
  onClear: () => void;
  onNotify: (msg: string, tone?: 'ok' | 'info' | 'warn') => void;
}) {
  const [customerName, setCustomerName] = useState('');
  const [addressNote, setAddressNote] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const prodMap = new Map(products.map((p) => [p.id_produk, p]));
  const detailedItems = cart
    .map((entry) => {
      const prod = prodMap.get(entry.id_produk);
      if (!prod) return null;
      return { ...entry, prod, subtotal: prod.harga_jual * entry.qty };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const totalQty = detailedItems.reduce((s, x) => s + x.qty, 0);
  const totalAmount = detailedItems.reduce((s, x) => s + x.subtotal, 0);
  const waLines = detailedItems.map((x) => ({
    nama: x.prod.nama_produk,
    kemasan: x.prod.kemasan,
    harga: x.prod.harga_jual,
    qty: x.qty,
  }));

  const handleCopyOrder = () => {
    const text = buildCartOrderText(waLines, customerName, addressNote);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(text)
        .then(() => onNotify('Ringkasan pesanan disalin ke clipboard.', 'ok'))
        .catch(() => onNotify('Gagal menyalin ringkasan pesanan.', 'warn'));
    } else {
      onNotify('Ringkasan pesanan disalin ke clipboard.', 'ok');
    }
  };

  return (
    <div className="fixed inset-0 z-[240] flex justify-end no-print">
      <div
        className="absolute inset-0 pt-anim-fade"
        style={{ backgroundColor: 'var(--backdrop)' }}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Keranjang Pesanan Pembeli"
        className="pt-anim-drawer-right relative w-full max-w-md h-full pt-surface flex flex-col border-l"
        style={{ borderColor: 'var(--border-strong)', color: 'var(--text)' }}
      >
        <div className="pt-header px-5 h-16 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="w-5 h-5" />
            <div>
              <h2 className="text-sm font-extrabold leading-tight">Keranjang Pesanan</h2>
              <div className="text-[11px] font-mono-tabular opacity-85">
                {totalQty} item dipilih
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="w-9 h-9 rounded-lg flex items-center justify-center border"
            style={{ borderColor: 'rgba(220, 229, 211, 0.28)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {!detailedItems.length ? (
            <div className="pt-surface-alt rounded-2xl p-8 text-center space-y-3 my-6">
              <ShoppingCart className="w-8 h-8 mx-auto opacity-50" />
              <h3 className="text-sm font-bold">Keranjang Masih Kosong</h3>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--muted)' }}>
                Pilih produk Mie Kelor, Pempek Krispy, Wedang Herbal, atau camilan sehat Doyami
                dari katalog untuk membuat pesanan WhatsApp sekaligus.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold"
              >
                Lihat Katalog Menu
              </button>
            </div>
          ) : (
            <>
              {detailedItems.map(({ prod, qty, subtotal }) => (
                <div
                  key={prod.id_produk}
                  className="pt-surface-alt rounded-xl p-3 flex gap-3 items-start border"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <div
                    className="w-16 h-16 rounded-lg overflow-hidden shrink-0 border"
                    style={{
                      backgroundColor: prod.foto_produk?.includes('image_81247a77.png')
                        ? '#1D2021'
                        : prod.foto_produk
                          ? '#F4EFE4'
                          : 'var(--surface)',
                      borderColor: 'var(--border)',
                    }}
                  >
                    <ProductImage
                      src={prod.foto_produk}
                      alt={prod.nama_produk}
                      kategori={prod.kategori}
                      className={
                        prod.foto_produk
                          ? 'w-full h-full object-contain p-1'
                          : 'w-full h-full object-cover'
                      }
                    />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold leading-snug truncate">
                          {prod.nama_produk}
                        </div>
                        <div
                          className="text-[11px] font-mono-tabular"
                          style={{ color: 'var(--muted)' }}
                        >
                          {prod.kemasan} · {formatRupiah(prod.harga_jual)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(prod.id_produk)}
                        aria-label={`Hapus ${prod.nama_produk}`}
                        className="p-1 rounded hover:opacity-80 shrink-0"
                        style={{ color: 'var(--danger-text)' }}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div
                        className="inline-flex items-center rounded-lg border"
                        style={{
                          borderColor: 'var(--border-strong)',
                          backgroundColor: 'var(--surface)',
                        }}
                      >
                        <button
                          type="button"
                          aria-label={`Kurangi ${prod.nama_produk}`}
                          onClick={() => onUpdateQty(prod.id_produk, qty - 1)}
                          className="w-7 h-7 flex items-center justify-center hover:opacity-80"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 font-mono-tabular text-xs font-bold">{qty}</span>
                        <button
                          type="button"
                          aria-label={`Tambah ${prod.nama_produk}`}
                          onClick={() => onUpdateQty(prod.id_produk, qty + 1)}
                          className="w-7 h-7 flex items-center justify-center hover:opacity-80"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span
                        className="font-mono-tabular text-xs font-extrabold"
                        style={{ color: 'var(--accent-ink)' }}
                      >
                        {formatRupiah(subtotal)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div
                className="pt-surface-alt rounded-xl p-3.5 space-y-2.5 border"
                style={{ borderColor: 'var(--border)' }}
              >
                <div className="text-xs font-bold">Data Pengiriman (Opsional)</div>
                <input
                  type="text"
                  className="pt-input text-xs"
                  placeholder="Nama pemesan"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                />
                <textarea
                  rows={2}
                  className="pt-input text-xs"
                  placeholder="Alamat pengiriman / catatan pesanan"
                  value={addressNote}
                  onChange={(e) => setAddressNote(e.target.value)}
                />
              </div>
            </>
          )}
        </div>

        {detailedItems.length > 0 && (
          <div
            className="p-4 space-y-3 shrink-0"
            style={{
              borderTop: '1px solid var(--border-strong)',
              backgroundColor: 'var(--surface-alt)',
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
                  Total Estimasi Belanja
                </div>
                <div className="text-[11px] leading-snug" style={{ color: 'var(--muted)' }}>
                  Belum termasuk ongkir · Konfirmasi via WA
                </div>
              </div>
              <div
                className="font-mono-tabular text-lg font-extrabold whitespace-nowrap shrink-0"
                style={{ color: 'var(--accent-ink)' }}
              >
                {formatRupiah(totalAmount)}
              </div>
            </div>

            <a
              href={buildWhatsAppCartUrl(
                DOYAMI_PROFILE.waIntl,
                waLines,
                customerName,
                addressNote
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="pt-btn-cta w-full py-2.5 px-4 rounded-lg text-xs font-bold inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Kirim Pesanan via WhatsApp ({DOYAMI_PROFILE.waDisplay})
            </a>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleCopyOrder}
                className="pt-btn-neutral flex-1 py-2 px-3 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin Pesanan
              </button>
              <button
                type="button"
                onClick={onClear}
                className="pt-btn-neutral py-2 px-3 rounded-lg text-xs font-semibold"
                style={{ color: 'var(--danger-text)' }}
              >
                Kosongkan
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

export function TentangDoyamiView({
  onNotify,
  isOwnerView = false,
}: {
  onNotify: (msg: string, tone?: 'ok' | 'info') => void;
  isOwnerView?: boolean;
}) {
  const copyWA = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(DOYAMI_PROFILE.waDisplay)
        .then(() => onNotify('Nomor WhatsApp resmi disalin.', 'ok'))
        .catch(() => onNotify('Nomor WhatsApp: ' + DOYAMI_PROFILE.waDisplay, 'info'));
    } else {
      onNotify('Nomor WhatsApp: ' + DOYAMI_PROFILE.waDisplay, 'info');
    }
  };

  return (
    <div className="space-y-6">
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            {isOwnerView ? 'Profil Usaha & Jejak Doyami' : 'Tentang UMKM Doyami'}
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            &ldquo;{DOYAMI_PROFILE.tagline}&rdquo; · Berdiri {DOYAMI_PROFILE.berdiri} di
            Jakabaring, Palembang.
          </p>
        </div>
        <button
          type="button"
          onClick={copyWA}
          className="pt-btn-hi px-4 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
        >
          <Copy className="w-3.5 h-3.5" />
          Salin WA: {DOYAMI_PROFILE.waDisplay}
        </button>
      </div>

      {/* Misi & Kontak */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="pt-surface rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-extrabold">Latar Belakang & Dampak Sosial</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
            {DOYAMI_PROFILE.misiSosial}
          </p>
          <div className="text-xs font-mono-tabular pt-2" style={{ color: 'var(--accent-ink)' }}>
            Berdiri Des 2023 · Sultan Muda Sumsel · KKI BI 2026 · SMEXPO Pertamina
          </div>
        </div>

        <div className="pt-surface rounded-2xl p-6 space-y-3">
          <h2 className="text-base font-extrabold">Kontak & Rumah Produksi</h2>
          <dl className="text-sm space-y-2.5">
            <div>
              <dt className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                Founder / Owner
              </dt>
              <dd className="font-semibold">{DOYAMI_PROFILE.owner}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold flex items-center gap-1" style={{ color: 'var(--muted)' }}>
                <MapPin className="w-3.5 h-3.5" /> Alamat Produksi
              </dt>
              <dd className="text-xs leading-relaxed mt-0.5">{DOYAMI_PROFILE.alamat}</dd>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div>
                <dt className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                  WhatsApp Resmi
                </dt>
                <dd className="font-mono-tabular text-xs font-semibold">
                  {DOYAMI_PROFILE.waDisplay}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                  Instagram
                </dt>
                <dd className="font-mono-tabular text-xs font-semibold">{DOYAMI_PROFILE.ig}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                  Email
                </dt>
                <dd className="font-mono-tabular text-xs break-all">{DOYAMI_PROFILE.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-bold" style={{ color: 'var(--muted)' }}>
                  Jam Operasional
                </dt>
                <dd className="text-xs">{DOYAMI_PROFILE.jamBuka}</dd>
              </div>
            </div>
          </dl>
        </div>
      </div>

      {/* Jejak Kegiatan 2023–2026 */}
      <div className="pt-surface rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-extrabold">Jejak Kegiatan, Kurasi & Pembinaan</h2>
        <div className="divide-y" style={{ borderColor: 'var(--border)' }}>
          {DOYAMI_PROFILE.milestones.map((m) => (
            <div
              key={`${m.tanggal}-${m.judul}`}
              className="pt-row-hover py-3.5 px-2 -mx-2 rounded-lg grid grid-cols-1 sm:grid-cols-12 gap-2"
            >
              <div
                className="sm:col-span-3 font-mono-tabular text-xs font-bold"
                style={{ color: 'var(--accent-ink)' }}
              >
                {m.tanggal}
              </div>
              <div className="sm:col-span-9">
                <div className="text-sm font-bold">{m.judul}</div>
                <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--muted)' }}>
                  {m.deskripsi}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Galeri Dokumentasi Asli */}
      <div className="space-y-3">
        <h2 className="text-base font-extrabold">Dokumentasi Lapangan & Pameran</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DOYAMI_GALLERY.map((photo, idx) => (
            <figure
              key={photo.id}
              className="group pt-surface pt-card-lift pt-anim-card rounded-2xl overflow-hidden flex flex-col"
              style={{ animationDelay: `${idx * 60}ms` }}
            >
              <div className="h-48 overflow-hidden">
                <img
                  src={photo.src}
                  alt={`${photo.judul} — ${photo.kegiatan}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.06]"
                />
              </div>
              <figcaption className="p-3.5">
                <div className="text-sm font-bold">{photo.judul}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                  {photo.kegiatan} · {photo.tanggal}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </div>
  );
}

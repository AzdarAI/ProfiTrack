import type {
  DetailPemasukan,
  ExpenseCategory,
  IncomeChannel,
  Pemasukan,
  Pengeluaran,
  PeriodFilter,
  Produk,
  ProfiTrackDB,
} from '../types';
import { DEMO_REF_DATE, EXPENSE_CATEGORIES, INCOME_CHANNELS } from '../data/doyami';

export interface CashSummary {
  totalMasuk: number;
  totalKeluar: number;
  laba: number;
  margin: number;
  unverifiedMasuk: number;
  unverifiedKeluar: number;
  unverifiedTotal: number;
}

export interface ProductRanking {
  id_produk: number;
  nama: string;
  kategori: string;
  qty: number;
  omzet: number;
}

export interface ChannelBreakdown {
  kanal: IncomeChannel;
  total: number;
  persen: number;
}

export interface ExpenseBreakdown {
  kategori: ExpenseCategory;
  total: number;
  persen: number;
}

export interface MonthlyPoint {
  key: string;
  label: string;
  masuk: number;
  keluar: number;
  laba: number;
}

export function formatRupiah(value: number): string {
  const num = Number.isFinite(value) ? Math.round(value) : 0;
  const abs = Math.abs(num).toLocaleString('id-ID');
  return num < 0 ? `-Rp ${abs}` : `Rp ${abs}`;
}

export function formatTanggalIndo(isoDate: string): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '-';
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  const [y, m, d] = isoDate.split('-').map(Number);
  return `${String(d).padStart(2, '0')} ${months[m - 1] || m} ${y}`;
}

/**
 * Filter baris transaksi berdasarkan periode Cash Basis.
 * Default refDate mengacu pada DEMO_REF_DATE (2026-12-21) agar seed Okt–Des 2026 langsung akurat.
 */
export function filterByPeriod<T extends { tanggal: string }>(
  items: T[],
  period: PeriodFilter,
  customFrom?: string,
  customTo?: string,
  refDate: string = DEMO_REF_DATE
): T[] {
  if (period === 'Harian') {
    return items.filter((item) => item.tanggal === refDate);
  }
  if (period === 'Mingguan') {
    const end = new Date(`${refDate}T00:00:00Z`);
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - 6);
    const startIso = start.toISOString().slice(0, 10);
    return items.filter((item) => item.tanggal >= startIso && item.tanggal <= refDate);
  }
  if (period === 'Bulanan') {
    const monthPrefix = refDate.slice(0, 7);
    return items.filter((item) => item.tanggal.startsWith(monthPrefix));
  }
  if (period === 'Tahunan') {
    const yearPrefix = refDate.slice(0, 4);
    return items.filter((item) => item.tanggal.startsWith(yearPrefix));
  }
  if (period === 'Kustom') {
    return items.filter((item) => {
      if (customFrom && item.tanggal < customFrom) return false;
      if (customTo && item.tanggal > customTo) return false;
      return true;
    });
  }
  return items;
}

/**
 * Rumus inti akuntansi Cash Basis murni:
 * Laba Usaha = Total Pemasukan - Total Pengeluaran
 * Margin (%) = Total Pemasukan > 0 ? round((Laba / Total Pemasukan) * 100) : 0
 */
export function calcCashSummary(
  incomes: Pemasukan[],
  expenses: Pengeluaran[]
): CashSummary {
  const totalMasuk = incomes.reduce((sum, x) => sum + Number(x.nominal_total || 0), 0);
  const totalKeluar = expenses.reduce((sum, x) => sum + Number(x.nominal || 0), 0);
  const laba = totalMasuk - totalKeluar;
  const margin = totalMasuk > 0 ? Math.round((laba / totalMasuk) * 100) : 0;
  const unverifiedMasuk = incomes.filter((x) => x.status_validasi !== 'Terverifikasi').length;
  const unverifiedKeluar = expenses.filter((x) => x.status_validasi !== 'Terverifikasi').length;
  return {
    totalMasuk,
    totalKeluar,
    laba,
    margin,
    unverifiedMasuk,
    unverifiedKeluar,
    unverifiedTotal: unverifiedMasuk + unverifiedKeluar,
  };
}

export function getTopProducts(
  incomes: Pemasukan[],
  products: Produk[]
): ProductRanking[] {
  const prodMap = new Map<number, Produk>(products.map((p) => [p.id_produk, p]));
  const map = new Map<number, ProductRanking>();

  for (const tr of incomes) {
    for (const item of tr.items || []) {
      const prod = prodMap.get(item.id_produk);
      const current = map.get(item.id_produk) || {
        id_produk: item.id_produk,
        nama: prod ? prod.nama_produk : `Produk #${item.id_produk}`,
        kategori: prod ? prod.kategori : '-',
        qty: 0,
        omzet: 0,
      };
      const qty = Number(item.qty || 0);
      const price = Number(item.harga_satuan || prod?.harga_jual || 0);
      current.qty += qty;
      current.omzet += qty * price;
      map.set(item.id_produk, current);
    }
  }

  return Array.from(map.values()).sort((a, b) => b.qty - a.qty || b.omzet - a.omzet);
}

export function getChannelBreakdown(incomes: Pemasukan[]): ChannelBreakdown[] {
  const totalAll = incomes.reduce((s, x) => s + Number(x.nominal_total || 0), 0);
  const map = new Map<IncomeChannel, number>();
  for (const c of INCOME_CHANNELS) map.set(c, 0);
  for (const tr of incomes) {
    map.set(tr.kanal, (map.get(tr.kanal) || 0) + Number(tr.nominal_total || 0));
  }
  return INCOME_CHANNELS.map((kanal) => {
    const total = map.get(kanal) || 0;
    return {
      kanal,
      total,
      persen: totalAll > 0 ? Math.round((total / totalAll) * 100) : 0,
    };
  });
}

export function getExpenseBreakdown(expenses: Pengeluaran[]): ExpenseBreakdown[] {
  const totalAll = expenses.reduce((s, x) => s + Number(x.nominal || 0), 0);
  const map = new Map<ExpenseCategory, number>();
  for (const c of EXPENSE_CATEGORIES) map.set(c, 0);
  for (const tr of expenses) {
    map.set(tr.kategori, (map.get(tr.kategori) || 0) + Number(tr.nominal || 0));
  }
  return EXPENSE_CATEGORIES.map((kategori) => {
    const total = map.get(kategori) || 0;
    return {
      kategori,
      total,
      persen: totalAll > 0 ? Math.round((total / totalAll) * 100) : 0,
    };
  }).sort((a, b) => b.total - a.total);
}

export function getMonthlySeries(
  incomes: Pemasukan[],
  expenses: Pengeluaran[]
): MonthlyPoint[] {
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  const keys = new Set<string>(['2026-10', '2026-11', '2026-12']);
  for (const tr of incomes) if (tr.tanggal.length >= 7) keys.add(tr.tanggal.slice(0, 7));
  for (const tr of expenses) if (tr.tanggal.length >= 7) keys.add(tr.tanggal.slice(0, 7));

  return Array.from(keys)
    .sort()
    .map((key) => {
      const masuk = incomes
        .filter((x) => x.tanggal.startsWith(key))
        .reduce((s, x) => s + Number(x.nominal_total || 0), 0);
      const keluar = expenses
        .filter((x) => x.tanggal.startsWith(key))
        .reduce((s, x) => s + Number(x.nominal || 0), 0);
      const [y, m] = key.split('-').map(Number);
      return {
        key,
        label: `${monthNames[(m || 1) - 1]} ${y}`,
        masuk,
        keluar,
        laba: masuk - keluar,
      };
    });
}

export function generateKodeTransaksi(
  prefix: 'IN' | 'OUT',
  tanggal: string,
  existingCodes: string[]
): string {
  const cleanDate = (tanggal || DEMO_REF_DATE).replaceAll('-', '');
  const stem = `${prefix}-${cleanDate}-`;
  let maxSeq = 0;
  for (const code of existingCodes) {
    if (code.startsWith(stem)) {
      const tail = Number(code.slice(stem.length));
      if (Number.isFinite(tail) && tail > maxSeq) maxSeq = tail;
    }
  }
  return `${stem}${String(maxSeq + 1).padStart(2, '0')}`;
}

export function buildDetailItems(
  cart: { id_produk: number; qty: number }[],
  products: Produk[],
  id_pemasukan: number
): { items: DetailPemasukan[]; total: number } {
  const prodMap = new Map<number, Produk>(products.map((p) => [p.id_produk, p]));
  let seq = 1;
  const items: DetailPemasukan[] = [];
  let total = 0;

  for (const entry of cart) {
    const prod = prodMap.get(entry.id_produk);
    const qty = Math.floor(Number(entry.qty || 0));
    if (!prod || qty <= 0) continue;
    const subtotal = qty * prod.harga_jual;
    items.push({
      id_detail: seq++,
      id_pemasukan,
      id_produk: prod.id_produk,
      qty,
      harga_satuan: prod.harga_jual,
      subtotal,
    });
    total += subtotal;
  }

  return { items, total };
}

export function buildWhatsAppOrderUrl(
  waIntl: string,
  productName?: string,
  kemasan?: string,
  harga?: number
): string {
  const text = productName
    ? `Halo UMKM Doyami, saya tertarik memesan *${productName}* (${kemasan || ''} - ${formatRupiah(harga || 0)}). Apakah tersedia?`
    : 'Halo UMKM Doyami, saya ingin memesan produk Mie Kelor / Pempek Krispy / Wedang Herbal.';
  return `https://wa.me/${waIntl}?text=${encodeURIComponent(text)}`;
}

export function buildCartOrderText(
  cartLines: { nama: string; kemasan: string; harga: number; qty: number }[],
  customerName?: string,
  addressNote?: string
): string {
  if (!cartLines.length) {
    return 'Halo UMKM Doyami, saya ingin memesan produk Mie Kelor / Pempek Krispy / Wedang Herbal.';
  }
  const total = cartLines.reduce((sum, item) => sum + item.harga * item.qty, 0);
  const lines = [
    'Halo UMKM Doyami, saya ingin memesan:',
    '',
    ...cartLines.map(
      (item, idx) =>
        `${idx + 1}. ${item.nama} (${item.kemasan}) × ${item.qty} = ${formatRupiah(item.harga * item.qty)}`
    ),
    '',
    `Total Estimasi: *${formatRupiah(total)}*`,
  ];
  if (customerName?.trim()) lines.push(`Nama Pemesan: ${customerName.trim()}`);
  if (addressNote?.trim()) lines.push(`Catatan / Alamat: ${addressNote.trim()}`);
  lines.push('', 'Mohon konfirmasi ketersediaan dan ongkir. Terima kasih!');
  return lines.join('\n');
}

export function buildWhatsAppCartUrl(
  waIntl: string,
  cartLines: { nama: string; kemasan: string; harga: number; qty: number }[],
  customerName?: string,
  addressNote?: string
): string {
  return `https://wa.me/${waIntl}?text=${encodeURIComponent(
    buildCartOrderText(cartLines, customerName, addressNote)
  )}`;
}

export function buildCSVContent(
  periodLabel: string,
  incomes: Pemasukan[],
  expenses: Pengeluaran[],
  products: Produk[]
): string {
  const sum = calcCashSummary(incomes, expenses);
  const channels = getChannelBreakdown(incomes);
  const expCats = getExpenseBreakdown(expenses);
  const topProds = getTopProducts(incomes, products);

  const q = (val: string | number) => `"${String(val ?? '').replaceAll('"', '""')}"`;

  const lines: string[] = [
    q('Laporan Keuangan ProfiTrack (Cash Basis) - UMKM Doyami Palembang'),
    `Periode,${q(periodLabel)}`,
    `Total Pemasukan,${sum.totalMasuk}`,
    `Total Pengeluaran,${sum.totalKeluar}`,
    `Laba Usaha Bersih,${sum.laba}`,
    `Margin (%),${sum.margin}`,
    '',
    'REKAP PEMASUKAN PER KANAL',
    'Kanal,Total,Persen (%)',
    ...channels.map((c) => `${q(c.kanal)},${c.total},${c.persen}`),
    '',
    'REKAP PENGELUARAN PER KATEGORI',
    'Kategori,Total,Persen (%)',
    ...expCats.map((e) => `${q(e.kategori)},${e.total},${e.persen}`),
    '',
    'REKAP PRODUK TERLARIS',
    'Peringkat,Produk,Kategori,Qty Terjual,Omzet',
    ...topProds.map((p, i) => `${i + 1},${q(p.nama)},${q(p.kategori)},${p.qty},${p.omzet}`),
    '',
    'RINCIAN PEMASUKAN',
    'Kode,Tanggal,Kanal,Metode Bayar,Keterangan,Nominal,Status',
    ...incomes.map((x) =>
      [x.kode_transaksi, x.tanggal, q(x.kanal), q(x.metode_bayar), q(x.keterangan), x.nominal_total, q(x.status_validasi)].join(',')
    ),
    '',
    'RINCIAN PENGELUARAN',
    'Kode,Tanggal,Kategori,Keterangan,Bukti Nota,Nominal,Status',
    ...expenses.map((x) =>
      [x.kode_transaksi, x.tanggal, q(x.kategori), q(x.keterangan), q(x.bukti_nota), x.nominal, q(x.status_validasi)].join(',')
    ),
  ];

  // UTF-8 BOM untuk kompatibilitas Microsoft Excel
  return '\uFEFF' + lines.join('\r\n');
}

export function buildSQLDump(db: ProfiTrackDB): string {
  const escSql = (s: string) => String(s ?? '').replaceAll("'", "''");
  const userRows = db.pengguna
    .map(
      (u) =>
        `  (${u.id_pengguna}, '${escSql(u.nama)}', '${escSql(u.username)}', '${escSql(`$2y$10$demo_hash_${u.username}`)}', '${u.peran}', '${escSql(u.no_telepon)}', ${u.status_aktif ? 1 : 0})`
    )
    .join(',\n');

  const prodRows = db.produk
    .map(
      (p) =>
        `  (${p.id_produk}, '${escSql(p.nama_produk)}', '${escSql(p.kategori)}', ${p.harga_jual}, '${escSql(p.kemasan)}', '${escSql(p.komposisi)}', '${escSql(p.label_info.join(', '))}', ${p.foto_produk ? `'${escSql(p.foto_produk)}'` : 'NULL'}, ${p.status_aktif ? 1 : 0})`
    )
    .join(',\n');

  const incRows = db.pemasukan
    .map(
      (i) =>
        `  (${i.id_pemasukan}, '${escSql(i.kode_transaksi)}', ${i.id_pengguna}, '${i.tanggal}', '${escSql(i.kanal)}', '${escSql(i.metode_bayar)}', '${escSql(i.keterangan)}', ${i.nominal_total}, '${escSql(i.status_validasi)}')`
    )
    .join(',\n');

  const detList: DetailPemasukan[] = [];
  for (const inc of db.pemasukan) {
    for (const det of inc.items || []) detList.push(det);
  }
  const detRows = detList
    .map(
      (d, idx) =>
        `  (${idx + 1}, ${d.id_pemasukan}, ${d.id_produk}, ${d.qty}, ${d.harga_satuan}, ${d.subtotal})`
    )
    .join(',\n');

  const expRows = db.pengeluaran
    .map(
      (e) =>
        `  (${e.id_pengeluaran}, '${escSql(e.kode_transaksi)}', ${e.id_pengguna}, '${e.tanggal}', '${escSql(e.kategori)}', '${escSql(e.keterangan)}', '${escSql(e.bukti_nota)}', ${e.nominal}, '${escSql(e.status_validasi)}')`
    )
    .join(',\n');

  return `-- ProfiTrack UMKM Doyami (Palembang) — Backup MySQL Cash Basis
-- Kelompok 1, Kelas 3 MIB Politeknik Negeri Sriwijaya (Polsri), 2026
-- Catatan: password pada dump demo perlu di-hash ulang via PHP password_hash() saat produksi.

CREATE DATABASE IF NOT EXISTS profitrack_doyami CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE profitrack_doyami;

CREATE TABLE IF NOT EXISTS pengguna (
  id_pengguna INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  peran ENUM('owner','admin') NOT NULL DEFAULT 'admin',
  no_telepon VARCHAR(25),
  status_aktif TINYINT(1) NOT NULL DEFAULT 1,
  dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS produk (
  id_produk INT AUTO_INCREMENT PRIMARY KEY,
  nama_produk VARCHAR(120) NOT NULL,
  kategori VARCHAR(60) NOT NULL,
  harga_jual INT NOT NULL,
  kemasan VARCHAR(50),
  komposisi TEXT,
  label_info VARCHAR(120),
  foto_produk VARCHAR(255) NULL,
  status_aktif TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS pemasukan (
  id_pemasukan INT AUTO_INCREMENT PRIMARY KEY,
  kode_transaksi VARCHAR(30) UNIQUE NOT NULL,
  id_pengguna INT NOT NULL,
  tanggal DATE NOT NULL,
  kanal ENUM('Penjualan Langsung','Pesanan','Reseller','Online') NOT NULL,
  metode_bayar ENUM('Tunai','QRIS','Transfer') NOT NULL DEFAULT 'Tunai',
  keterangan VARCHAR(255),
  nominal_total INT NOT NULL,
  status_validasi ENUM('Menunggu Cek','Terverifikasi') NOT NULL DEFAULT 'Menunggu Cek',
  FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
);

CREATE TABLE IF NOT EXISTS detail_pemasukan (
  id_detail INT AUTO_INCREMENT PRIMARY KEY,
  id_pemasukan INT NOT NULL,
  id_produk INT NOT NULL,
  qty INT NOT NULL,
  harga_satuan INT NOT NULL,
  subtotal INT NOT NULL,
  FOREIGN KEY (id_pemasukan) REFERENCES pemasukan(id_pemasukan) ON DELETE CASCADE,
  FOREIGN KEY (id_produk) REFERENCES produk(id_produk)
);

CREATE TABLE IF NOT EXISTS pengeluaran (
  id_pengeluaran INT AUTO_INCREMENT PRIMARY KEY,
  kode_transaksi VARCHAR(30) UNIQUE NOT NULL,
  id_pengguna INT NOT NULL,
  tanggal DATE NOT NULL,
  kategori ENUM('Bahan Baku','Kemasan','Gas','Listrik','Gaji','Operasional Lainnya') NOT NULL,
  keterangan VARCHAR(255) NOT NULL,
  bukti_nota VARCHAR(255),
  nominal INT NOT NULL,
  status_validasi ENUM('Menunggu Cek','Terverifikasi') NOT NULL DEFAULT 'Menunggu Cek',
  FOREIGN KEY (id_pengguna) REFERENCES pengguna(id_pengguna)
);

INSERT INTO pengguna (id_pengguna, nama, username, password, peran, no_telepon, status_aktif) VALUES
${userRows};

INSERT INTO produk (id_produk, nama_produk, kategori, harga_jual, kemasan, komposisi, label_info, foto_produk, status_aktif) VALUES
${prodRows};

INSERT INTO pemasukan (id_pemasukan, kode_transaksi, id_pengguna, tanggal, kanal, metode_bayar, keterangan, nominal_total, status_validasi) VALUES
${incRows};
${detRows ? `\nINSERT INTO detail_pemasukan (id_detail, id_pemasukan, id_produk, qty, harga_satuan, subtotal) VALUES\n${detRows};\n` : ''}
INSERT INTO pengeluaran (id_pengeluaran, kode_transaksi, id_pengguna, tanggal, kategori, keterangan, bukti_nota, nominal, status_validasi) VALUES
${expRows};
`;
}

export function canAccessPage(role: 'owner' | 'admin' | 'guest', page: string): boolean {
  const publicPages = ['login', 'katalog', 'tentang', '403', '404'];
  if (publicPages.includes(page)) return true;

  const ownerPages = [
    'dashboard', 'pemasukan', 'pengeluaran', 'produk',
    'laporan', 'pengguna', 'profil_usaha', 'profil',
  ];
  const adminPages = [
    'ringkasan', 'input_pemasukan', 'input_pengeluaran',
    'riwayat', 'daftar_menu', 'profil',
  ];

  if (role === 'owner') return ownerPages.includes(page) || adminPages.includes(page);
  if (role === 'admin') return adminPages.includes(page);
  return false;
}

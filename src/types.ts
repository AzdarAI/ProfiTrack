export type UserRole = 'owner' | 'admin';
export type ViewRole = 'owner' | 'admin' | 'guest';
export type ThemeMode = 'dark' | 'oat';

export type ProductCategory =
  | 'Mie Kelor'
  | 'Pempek Krispy & Ikan'
  | 'Wedang Herbal'
  | 'Keripik & Peyek'
  | 'Dessert Kelor';

export type IncomeChannel =
  | 'Penjualan Langsung'
  | 'Pesanan'
  | 'Reseller'
  | 'Online';

export type ExpenseCategory =
  | 'Bahan Baku'
  | 'Kemasan'
  | 'Gas'
  | 'Listrik'
  | 'Gaji'
  | 'Operasional Lainnya';

export type PaymentMethod = 'Tunai' | 'QRIS' | 'Transfer';
export type ValidationStatus = 'Menunggu Cek' | 'Terverifikasi';
export type PeriodFilter = 'Harian' | 'Mingguan' | 'Bulanan' | 'Tahunan' | 'Kustom';
export type PrintPaperMode = 'a5' | 'thermal-58' | 'thermal-80';

export type AppPage =
  | 'login'
  | 'katalog'
  | 'tentang'
  | 'profil'
  | 'dashboard'
  | 'pemasukan'
  | 'pengeluaran'
  | 'produk'
  | 'laporan'
  | 'pengguna'
  | 'profil_usaha'
  | 'ringkasan'
  | 'input_pemasukan'
  | 'input_pengeluaran'
  | 'riwayat'
  | 'daftar_menu'
  | '403'
  | '404';

export interface Pengguna {
  id_pengguna: number;
  nama: string;
  username: string;
  password: string;
  peran: UserRole;
  no_telepon: string;
  status_aktif: boolean;
  dibuat_pada: string;
}

export interface Produk {
  id_produk: number;
  nama_produk: string;
  kategori: ProductCategory;
  harga_jual: number;
  kemasan: string;
  komposisi: string;
  label_info: string[];
  foto_produk?: string;
  sumber_data: string;
  status_aktif: boolean;
}

export interface DetailPemasukan {
  id_detail: number;
  id_pemasukan: number;
  id_produk: number;
  qty: number;
  harga_satuan: number;
  subtotal: number;
}

export interface Pemasukan {
  id_pemasukan: number;
  kode_transaksi: string;
  id_pengguna: number;
  tanggal: string;
  kanal: IncomeChannel;
  metode_bayar: PaymentMethod;
  keterangan: string;
  nominal_total: number;
  status_validasi: ValidationStatus;
  items: DetailPemasukan[];
}

export interface Pengeluaran {
  id_pengeluaran: number;
  kode_transaksi: string;
  id_pengguna: number;
  tanggal: string;
  kategori: ExpenseCategory;
  keterangan: string;
  bukti_nota: string;
  bukti_preview?: string;
  nominal: number;
  status_validasi: ValidationStatus;
}

export interface ProfiTrackDB {
  pengguna: Pengguna[];
  produk: Produk[];
  pemasukan: Pemasukan[];
  pengeluaran: Pengeluaran[];
}

export interface ToastItem {
  id: number;
  message: string;
  tone: 'ok' | 'warn' | 'danger' | 'info';
}

export interface MilestoneItem {
  tanggal: string;
  judul: string;
  deskripsi: string;
}

export interface GalleryPhoto {
  id: string;
  src: string;
  judul: string;
  kegiatan: string;
  tanggal: string;
}

export interface CartItem {
  id_produk: number;
  qty: number;
}


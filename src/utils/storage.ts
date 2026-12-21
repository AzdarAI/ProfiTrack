import type { CartItem, ProfiTrackDB, ThemeMode, ViewRole } from '../types';
import { createSeedDB } from '../data/doyami';

const DB_KEY = 'profitrack_doyami_db_v1';
const THEME_KEY = 'profitrack_doyami_theme_v1';
const SESSION_KEY = 'profitrack_doyami_session_v1';
const CART_KEY = 'profitrack_doyami_cart_v1';

export interface StoredSession {
  role: ViewRole;
  userId: number | null;
}

export function loadDB(): ProfiTrackDB {
  try {
    const raw = window.localStorage.getItem(DB_KEY);
    if (!raw) return createSeedDB();
    const parsed = JSON.parse(raw) as ProfiTrackDB;
    if (
      !parsed ||
      !Array.isArray(parsed.pengguna) ||
      !Array.isArray(parsed.produk) ||
      !Array.isArray(parsed.pemasukan) ||
      !Array.isArray(parsed.pengeluaran)
    ) {
      return createSeedDB();
    }
    const seed = createSeedDB();
    const seedPhotoMap = new Map(seed.produk.map((p) => [p.id_produk, p.foto_produk]));
    parsed.produk = parsed.produk.map((p) => {
      if (!seedPhotoMap.has(p.id_produk)) return p;
      // Pertahankan foto hasil unggah manual Owner (data URL)
      if (p.foto_produk && p.foto_produk.startsWith('data:')) return p;
      return { ...p, foto_produk: seedPhotoMap.get(p.id_produk) };
    });
    return parsed;
  } catch {
    return createSeedDB();
  }
}

export function saveDB(db: ProfiTrackDB): void {
  try {
    window.localStorage.setItem(DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetDB(): ProfiTrackDB {
  const seed = createSeedDB();
  saveDB(seed);
  return seed;
}

export function loadTheme(): ThemeMode {
  try {
    const val = window.localStorage.getItem(THEME_KEY);
    return val === 'oat' ? 'oat' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function loadSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as StoredSession;
  } catch {
    return null;
  }
}

export function saveSession(session: StoredSession): void {
  try {
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // Ignore
  }
}

export function loadCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => ({
        id_produk: Number(item?.id_produk || 0),
        qty: Math.floor(Number(item?.qty || 0)),
      }))
      .filter((item) => item.id_produk > 0 && item.qty > 0);
  } catch {
    return [];
  }
}

export function saveCart(cart: CartItem[]): void {
  try {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch {
    // Ignore
  }
}


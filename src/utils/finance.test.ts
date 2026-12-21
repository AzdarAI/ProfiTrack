import test from 'node:test';
import assert from 'node:assert/strict';
import { createSeedDB } from '../data/doyami';
import {
  buildCSVContent,
  buildDetailItems,
  buildSQLDump,
  calcCashSummary,
  canAccessPage,
  filterByPeriod,
  formatRupiah,
  generateKodeTransaksi,
  getChannelBreakdown,
  getExpenseBreakdown,
  getMonthlySeries,
  getTopProducts,
} from './finance';

test('seed database matches official Doyami counts (21 products, 3 users, >=12 incomes, >=10 expenses)', () => {
  const db = createSeedDB();
  assert.equal(db.produk.length, 21);
  assert.equal(db.pengguna.length, 3);
  assert.ok(db.pemasukan.length >= 12);
  assert.ok(db.pengeluaran.length >= 10);
});

test('Cash Basis profit and margin calculation is exact', () => {
  const db = createSeedDB();
  const decIn = filterByPeriod(db.pemasukan, 'Bulanan');
  const decOut = filterByPeriod(db.pengeluaran, 'Bulanan');
  const sum = calcCashSummary(decIn, decOut);

  assert.equal(sum.laba, sum.totalMasuk - sum.totalKeluar);
  assert.equal(sum.margin, Math.round((sum.laba / sum.totalMasuk) * 100));
  assert.equal(sum.unverifiedMasuk, 1);
  assert.equal(sum.unverifiedKeluar, 1);
  assert.equal(sum.unverifiedTotal, 2);

  // Zero income edge case
  const zeroSum = calcCashSummary([], decOut);
  assert.equal(zeroSum.margin, 0);
  assert.equal(zeroSum.laba, -zeroSum.totalKeluar);
});

test('generateKodeTransaksi increments sequence cleanly per date and prefix', () => {
  const existing = ['IN-20261221-01', 'IN-20261221-02', 'OUT-20261221-01'];
  assert.equal(generateKodeTransaksi('IN', '2026-12-21', existing), 'IN-20261221-03');
  assert.equal(generateKodeTransaksi('OUT', '2026-12-21', existing), 'OUT-20261221-02');
  assert.equal(generateKodeTransaksi('IN', '2026-12-22', existing), 'IN-20261222-01');
});

test('buildDetailItems recalculates prices and subtotals strictly from master product catalog', () => {
  const db = createSeedDB();
  const { items, total } = buildDetailItems(
    [
      { id_produk: 1, qty: 3 }, // Mie Kelor Bawang @18000 = 54000
      { id_produk: 10, qty: 2 }, // Wedang Kelor @35000 = 70000
    ],
    db.produk,
    99
  );
  assert.equal(items.length, 2);
  assert.equal(total, 124000);
  assert.equal(items[0].subtotal, 54000);
  assert.equal(items[1].subtotal, 70000);
});

test('getTopProducts, getChannelBreakdown, getExpenseBreakdown, and monthly series aggregate accurately', () => {
  const db = createSeedDB();
  const top = getTopProducts(db.pemasukan, db.produk);
  assert.ok(top.length > 0);
  assert.ok(top[0].qty >= top[1].qty);

  const channels = getChannelBreakdown(db.pemasukan);
  assert.equal(channels.length, 4);

  const expCats = getExpenseBreakdown(db.pengeluaran);
  assert.equal(expCats.length, 6);

  const monthly = getMonthlySeries(db.pemasukan, db.pengeluaran);
  assert.equal(monthly.length, 3);
  assert.equal(monthly[0].key, '2026-10');
});

test('RBAC blocks Admin from Owner-only pages while allowing public catalog', () => {
  assert.equal(canAccessPage('admin', 'pengguna'), false);
  assert.equal(canAccessPage('admin', 'laporan'), false);
  assert.equal(canAccessPage('admin', 'dashboard'), false);
  assert.equal(canAccessPage('admin', 'produk'), false);
  assert.equal(canAccessPage('admin', 'input_pemasukan'), true);
  assert.equal(canAccessPage('owner', 'pengguna'), true);
  assert.equal(canAccessPage('owner', 'laporan'), true);
  assert.equal(canAccessPage('guest', 'katalog'), true);
  assert.equal(canAccessPage('guest', 'dashboard'), false);
});

test('CSV includes UTF-8 BOM and SQL dump includes 5 CREATE TABLE statements and 21 products', () => {
  const db = createSeedDB();
  const csv = buildCSVContent('Bulanan', db.pemasukan, db.pengeluaran, db.produk);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('Laporan Keuangan ProfiTrack'));

  const sql = buildSQLDump(db);
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS pengguna'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS produk'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS pemasukan'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS detail_pemasukan'));
  assert.ok(sql.includes('CREATE TABLE IF NOT EXISTS pengeluaran'));
  assert.ok(sql.includes('Mie Kelor Rasa Bawang'));
  assert.ok(sql.includes('Ximilu Kelor'));
});

test('formatRupiah formats positive, zero, and negative amounts cleanly', () => {
  assert.equal(formatRupiah(0), 'Rp 0');
  assert.equal(formatRupiah(18000), 'Rp 18.000');
  assert.equal(formatRupiah(-50000), '-Rp 50.000');
});

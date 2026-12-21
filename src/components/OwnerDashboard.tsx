import React, { useState } from 'react';
import { AlertCircle, ArrowRight, FileSpreadsheet, TrendingUp } from 'lucide-react';
import type { AppPage, Pemasukan, Pengeluaran, PeriodFilter, Produk } from '../types';
import { DOYAMI_PROFILE } from '../data/doyami';
import {
  calcCashSummary,
  filterByPeriod,
  formatRupiah,
  formatTanggalIndo,
  getChannelBreakdown,
  getExpenseBreakdown,
  getMonthlySeries,
  getTopProducts,
} from '../utils/finance';
import {
  ChannelChart,
  ExpenseCategoryChart,
  MonthlyTrendChart,
  TopProductsChart,
} from './Charts';
import { StatusText } from './UI';

export function OwnerDashboard({
  incomes,
  expenses,
  products,
  onNavigate,
  onOpenNota,
}: {
  incomes: Pemasukan[];
  expenses: Pengeluaran[];
  products: Produk[];
  onNavigate: (page: AppPage) => void;
  onOpenNota: (tr: Pemasukan) => void;
}) {
  const [period, setPeriod] = useState<PeriodFilter>('Bulanan');

  const filteredIn = filterByPeriod(incomes, period);
  const filteredOut = filterByPeriod(expenses, period);
  const summary = calcCashSummary(filteredIn, filteredOut);
  const allUnverified = calcCashSummary(incomes, expenses).unverifiedTotal;

  const monthly = getMonthlySeries(incomes, expenses);
  const topProducts = getTopProducts(filteredIn, products);
  const channels = getChannelBreakdown(filteredIn);
  const expenseCats = getExpenseBreakdown(filteredOut);
  const bestProduct = topProducts[0];

  const latestIncomes = [...incomes]
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id_pemasukan - a.id_pemasukan)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4"
        style={{ borderBottom: '1px solid var(--border)' }}
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Dashboard Laba Usaha
          </h1>
          <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
            Halo, <strong style={{ color: 'var(--text)' }}>{DOYAMI_PROFILE.owner}</strong> ·{' '}
            <span className="font-mono-tabular whitespace-nowrap inline-block">
              Cash Basis: Laba = Pemasukan − Pengeluaran
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center p-1 rounded-xl gap-0.5"
            style={{ backgroundColor: 'var(--surface)', border: '1px solid var(--border)' }}
            role="group"
            aria-label="Filter periode dashboard"
          >
            {(['Harian', 'Mingguan', 'Bulanan', 'Tahunan'] as PeriodFilter[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  period === p ? 'pt-btn-hi' : 'hover:opacity-90'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('laporan')}
            className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Laporan & Ekspor
          </button>
        </div>
      </div>

      {/* Banner Peringatan Transaksi Menunggu Cek */}
      {allUnverified > 0 && (
        <div
          className="pt-status-warn rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border"
          style={{ borderColor: 'var(--accent-border)' }}
        >
          <div className="flex items-start gap-2.5 text-sm font-semibold">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Ada <span className="font-mono-tabular font-bold">{allUnverified}</span> transaksi
              dari Admin berstatus Menunggu Cek. Segera verifikasi agar laporan bulanan akurat.
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('pemasukan')}
            className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 self-start sm:self-center whitespace-nowrap flex items-center gap-1"
          >
            Periksa Sekarang
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="pt-surface pt-card-lift pt-anim-card rounded-2xl p-5" style={{ animationDelay: '40ms' }}>
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            Total Pemasukan ({period})
          </div>
          <div key={`${period}-in-${summary.totalMasuk}`} className="pt-anim-fade font-mono-tabular text-2xl font-extrabold mt-2 tracking-tight">
            {formatRupiah(summary.totalMasuk)}
          </div>
          <div className="text-xs mt-1.5 font-mono-tabular" style={{ color: 'var(--muted)' }}>
            {filteredIn.length} transaksi masuk
          </div>
        </div>

        <div className="pt-surface pt-card-lift pt-anim-card rounded-2xl p-5" style={{ animationDelay: '95ms' }}>
          <div className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
            Total Pengeluaran ({period})
          </div>
          <div key={`${period}-out-${summary.totalKeluar}`} className="pt-anim-fade font-mono-tabular text-2xl font-extrabold mt-2 tracking-tight">
            {formatRupiah(summary.totalKeluar)}
          </div>
          <div className="text-xs mt-1.5 font-mono-tabular" style={{ color: 'var(--muted)' }}>
            {filteredOut.length} catatan keluar
          </div>
        </div>

        <div className="pt-surface pt-card-lift pt-anim-card rounded-2xl p-5" style={{ animationDelay: '150ms' }}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
              Laba Usaha Bersih
            </span>
            <StatusText status={summary.laba >= 0 ? 'Laba' : 'Rugi'} />
          </div>
          <div
            key={`${period}-laba-${summary.laba}`}
            className="pt-anim-fade font-mono-tabular text-2xl font-extrabold mt-2 tracking-tight"
            style={{
              color: summary.laba >= 0 ? 'var(--ok-text)' : 'var(--danger-text)',
            }}
          >
            {formatRupiah(summary.laba)}
          </div>
          <div className="text-xs mt-1.5 font-mono-tabular" style={{ color: 'var(--muted)' }}>
            Margin usaha: <strong>{summary.margin}%</strong>
          </div>
        </div>

        <div className="pt-surface pt-card-lift pt-anim-card rounded-2xl p-5" style={{ animationDelay: '205ms' }}>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>
              Produk Terlaris
            </span>
            <TrendingUp className="w-4 h-4 shrink-0" style={{ color: 'var(--accent-ink)' }} />
          </div>
          <div className="text-base font-extrabold mt-2 leading-snug line-clamp-2 min-h-[2.5rem]">
            {bestProduct ? bestProduct.nama : 'Belum ada rincian'}
          </div>
          <div className="text-xs mt-1 font-mono-tabular" style={{ color: 'var(--muted)' }}>
            {bestProduct
              ? `${bestProduct.qty} pcs · ${formatRupiah(bestProduct.omzet)}`
              : '0 pcs terjual'}
          </div>
        </div>
      </div>

      {/* 4 Visualisasi Data Dinamis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="pt-surface pt-anim-card rounded-2xl p-5" style={{ animationDelay: '180ms' }}>
          <h2 className="text-sm font-bold mb-4">Tren Keuangan Bulanan</h2>
          <MonthlyTrendChart data={monthly} />
        </div>
        <div className="pt-surface pt-anim-card rounded-2xl p-5" style={{ animationDelay: '230ms' }}>
          <h2 className="text-sm font-bold mb-4">Produk Terlaris ({period})</h2>
          <TopProductsChart key={`prod-${period}`} data={topProducts} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="pt-surface pt-anim-card rounded-2xl p-5" style={{ animationDelay: '270ms' }}>
          <h2 className="text-sm font-bold mb-4">Sumber Pemasukan per Kanal ({period})</h2>
          <ChannelChart key={`ch-${period}`} data={channels} />
        </div>
        <div className="pt-surface pt-anim-card rounded-2xl p-5" style={{ animationDelay: '320ms' }}>
          <h2 className="text-sm font-bold mb-4">Pengeluaran per Kategori ({period})</h2>
          <ExpenseCategoryChart key={`exp-${period}`} data={expenseCats} />
        </div>
      </div>

      {/* Transaksi Pemasukan Terbaru */}
      <div className="pt-surface rounded-2xl p-5">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="text-sm font-bold">Transaksi Pemasukan Terbaru</h2>
          <button
            type="button"
            onClick={() => onNavigate('pemasukan')}
            className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
          >
            Lihat Semua
          </button>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto rounded-xl pt-surface-deep">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr
                className="text-[11px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: 'var(--surface-alt)', color: 'var(--muted)' }}
              >
                <th className="py-2.5 px-3">Kode</th>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Kanal</th>
                <th className="py-2.5 px-3">Keterangan</th>
                <th className="py-2.5 px-3 text-right">Nominal</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Nota</th>
              </tr>
            </thead>
            <tbody>
              {latestIncomes.map((tr) => (
                <tr
                  key={tr.id_pemasukan}
                  className="pt-row-hover"
                  style={{ borderTop: '1px solid var(--border)' }}
                >
                  <td className="py-2.5 px-3 font-mono-tabular text-xs font-semibold whitespace-nowrap">
                    {tr.kode_transaksi}
                  </td>
                  <td className="py-2.5 px-3 font-mono-tabular text-xs whitespace-nowrap">
                    {formatTanggalIndo(tr.tanggal)}
                  </td>
                  <td className="py-2.5 px-3 text-xs whitespace-nowrap">{tr.kanal}</td>
                  <td className="py-2.5 px-3 text-xs max-w-[260px] truncate">
                    {tr.keterangan}
                  </td>
                  <td className="py-2.5 px-3 font-mono-tabular text-xs font-bold text-right whitespace-nowrap">
                    {formatRupiah(tr.nominal_total)}
                  </td>
                  <td className="py-2.5 px-3">
                    <StatusText status={tr.status_validasi} />
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenNota(tr)}
                      className="pt-btn-neutral px-2.5 py-1 rounded-md text-xs font-semibold"
                    >
                      Nota
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Card List */}
        <div className="md:hidden space-y-2.5">
          {latestIncomes.map((tr) => (
            <div key={tr.id_pemasukan} className="pt-surface-alt rounded-xl p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-xs font-bold">{tr.kode_transaksi}</span>
                <StatusText status={tr.status_validasi} />
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span style={{ color: 'var(--muted)' }}>
                  {tr.kanal} · {formatTanggalIndo(tr.tanggal)}
                </span>
                <span className="font-mono-tabular font-extrabold">
                  {formatRupiah(tr.nominal_total)}
                </span>
              </div>
              <div className="text-xs" style={{ color: 'var(--muted)' }}>
                {tr.keterangan}
              </div>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => onOpenNota(tr)}
                  className="pt-btn-neutral px-3 py-1 rounded-md text-xs font-semibold"
                >
                  Lihat Nota
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

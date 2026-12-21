import React, { useEffect, useState } from 'react';
import { Printer } from 'lucide-react';
import type { Pemasukan, PrintPaperMode, Produk } from '../types';
import { DOYAMI_PROFILE } from '../data/doyami';
import { formatRupiah, formatTanggalIndo } from '../utils/finance';
import { Modal, StatusText } from './UI';

export function NotaModal({
  transaksi,
  products,
  kasirNama,
  onClose,
}: {
  transaksi: Pemasukan | null;
  products: Produk[];
  kasirNama: string;
  onClose: () => void;
}) {
  const [paperMode, setPaperMode] = useState<PrintPaperMode>('a5');

  useEffect(() => {
    if (!transaksi) return;
    const clear = () => {
      document.body.classList.remove(
        'print-mode-nota',
        'print-mode-thermal-58',
        'print-mode-thermal-80'
      );
    };
    window.addEventListener('afterprint', clear);
    return () => {
      window.removeEventListener('afterprint', clear);
      clear();
    };
  }, [transaksi]);

  if (!transaksi) return null;

  const prodMap = new Map(products.map((p) => [p.id_produk, p]));

  const handlePrint = (mode: PrintPaperMode) => {
    setPaperMode(mode);
    document.body.classList.remove(
      'print-mode-nota',
      'print-mode-thermal-58',
      'print-mode-thermal-80'
    );
    document.body.classList.add('print-mode-nota');
    if (mode === 'thermal-58') document.body.classList.add('print-mode-thermal-58');
    if (mode === 'thermal-80') document.body.classList.add('print-mode-thermal-80');
    setTimeout(() => {
      window.print();
    }, 80);
  };

  const sheetWidth =
    paperMode === 'thermal-58'
      ? 'max-w-[260px]'
      : paperMode === 'thermal-80'
        ? 'max-w-[340px]'
        : 'max-w-xl';

  return (
    <Modal
      open={Boolean(transaksi)}
      onClose={onClose}
      title={`Nota Digital · ${transaksi.kode_transaksi}`}
      subtitle={`${DOYAMI_PROFILE.nama} · ${formatTanggalIndo(transaksi.tanggal)}`}
      maxWidth="max-w-2xl"
      className="print-nota-portal"
    >
      <div className="no-print flex flex-wrap items-center gap-2 mb-4">
        <span className="text-xs font-semibold mr-1" style={{ color: 'var(--muted)' }}>
          Ukuran kertas:
        </span>
        {(
          [
            { id: 'a5', label: 'A5 Standar' },
            { id: 'thermal-58', label: 'Thermal 58mm' },
            { id: 'thermal-80', label: 'Thermal 80mm' },
          ] as { id: PrintPaperMode; label: string }[]
        ).map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setPaperMode(m.id)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold ${
              paperMode === m.id ? 'pt-btn-hi' : 'pt-btn-neutral'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Preview Nota */}
      <div
        className={`print-nota-sheet mx-auto ${sheetWidth} rounded-xl p-5`}
        style={{
          backgroundColor: 'var(--bg)',
          border: '1px dashed var(--border-strong)',
        }}
      >
        <div
          className="text-center pb-3 mb-3"
          style={{ borderBottom: '1px dashed var(--border-strong)' }}
        >
          <div className="text-base font-extrabold tracking-tight">{DOYAMI_PROFILE.nama}</div>
          <div className="text-xs" style={{ color: 'var(--muted)' }}>
            &ldquo;{DOYAMI_PROFILE.tagline}&rdquo;
          </div>
          <div className="text-[11px] font-mono-tabular mt-1" style={{ color: 'var(--muted)' }}>
            WA: {DOYAMI_PROFILE.waDisplay} · IG: {DOYAMI_PROFILE.ig}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-y-1 text-xs mb-3 pb-3" style={{ borderBottom: '1px dashed var(--border)' }}>
          <span style={{ color: 'var(--muted)' }}>No. Nota</span>
          <span className="font-mono-tabular font-bold text-right">
            {transaksi.kode_transaksi}
          </span>
          <span style={{ color: 'var(--muted)' }}>Tanggal</span>
          <span className="font-mono-tabular text-right">
            {formatTanggalIndo(transaksi.tanggal)}
          </span>
          <span style={{ color: 'var(--muted)' }}>Kanal / Metode</span>
          <span className="text-right">
            {transaksi.kanal} · {transaksi.metode_bayar}
          </span>
          <span style={{ color: 'var(--muted)' }}>Pencatat</span>
          <span className="text-right">{kasirNama}</span>
          <span style={{ color: 'var(--muted)' }}>Status</span>
          <span className="text-right">
            <StatusText status={transaksi.status_validasi} />
          </span>
        </div>

        {transaksi.items && transaksi.items.length > 0 ? (
          <div className="space-y-2 mb-3 pb-3" style={{ borderBottom: '1px dashed var(--border-strong)' }}>
            {transaksi.items.map((item, idx) => {
              const prod = prodMap.get(item.id_produk);
              return (
                <div key={`${item.id_produk}-${idx}`} className="flex items-start justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-semibold">
                      {prod ? prod.nama_produk : `Produk #${item.id_produk}`}
                    </div>
                    <div className="font-mono-tabular text-[11px]" style={{ color: 'var(--muted)' }}>
                      {item.qty} × {formatRupiah(item.harga_satuan)}
                    </div>
                  </div>
                  <div className="font-mono-tabular font-bold shrink-0">
                    {formatRupiah(item.subtotal)}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="text-xs mb-3 pb-3"
            style={{ borderBottom: '1px dashed var(--border-strong)' }}
          >
            <div className="font-semibold mb-0.5">Keterangan Transaksi</div>
            <div style={{ color: 'var(--muted)' }}>{transaksi.keterangan}</div>
          </div>
        )}

        <div className="flex items-center justify-between text-sm font-extrabold">
          <span>TOTAL ({transaksi.metode_bayar})</span>
          <span className="font-mono-tabular text-base">
            {formatRupiah(transaksi.nominal_total)}
          </span>
        </div>

        <p
          className="text-[11px] text-center mt-4 pt-3"
          style={{
            color: 'var(--muted)',
            borderTop: '1px dashed var(--border)',
          }}
        >
          Terima kasih telah mendukung pangan sehat lokal Palembang.
          <br />
          {DOYAMI_PROFILE.email}
        </p>
      </div>

      <div className="no-print flex flex-wrap items-center justify-end gap-2 mt-5">
        <button
          type="button"
          onClick={onClose}
          className="pt-btn-neutral px-4 py-2 rounded-lg text-xs font-semibold"
        >
          Selesai
        </button>
        <button
          type="button"
          onClick={() => handlePrint(paperMode)}
          className="pt-btn-cta px-4 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5"
        >
          <Printer className="w-3.5 h-3.5" />
          Cetak Nota ({paperMode === 'a5' ? 'A5' : paperMode === 'thermal-58' ? '58mm' : '80mm'})
        </button>
      </div>
    </Modal>
  );
}

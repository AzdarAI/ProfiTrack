import React from 'react';
import type { ProductCategory } from '../types';

export function BrandLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 13h14c0 4-3 7-7 7s-7-3-7-7Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M12 11c0-3.5 2.5-6.5 6-7-0.5 3.5-3 6.5-6 7Z"
        fill="currentColor"
      />
      <path
        d="M12 11c0-2.8-2-5.2-4.8-5.6 0.4 2.8 2.4 5.2 4.8 5.6Z"
        fill="currentColor"
        opacity="0.72"
      />
    </svg>
  );
}

export function CategoryArtSVG({
  kategori,
  className = 'w-24 h-16',
}: {
  kategori: ProductCategory;
  className?: string;
}) {
  if (kategori === 'Mie Kelor') {
    return (
      <svg className={className} viewBox="0 0 92 62" fill="none" aria-hidden="true">
        <path
          d="M18 33h56c0 13-11 22-28 22S18 46 18 33Z"
          fill="var(--highlight)"
          opacity="0.22"
          stroke="var(--highlight)"
          strokeWidth="2"
        />
        <path
          d="M24 31c5-7 13-7 18 0s13 7 18 0 10-4 10 0"
          stroke="var(--accent)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M48 25c0-9 6-14 14-15-1 8-6 14-14 15Z" fill="var(--highlight)" />
        <circle cx="34" cy="23" r="4" fill="var(--text)" opacity="0.88" />
      </svg>
    );
  }
  if (kategori === 'Pempek Krispy & Ikan') {
    return (
      <svg className={className} viewBox="0 0 92 62" fill="none" aria-hidden="true">
        <rect
          x="24"
          y="13"
          width="44"
          height="38"
          rx="8"
          fill="var(--accent)"
          opacity="0.22"
          stroke="var(--accent)"
          strokeWidth="2"
        />
        <path d="M32 38l8-11 7 6 7-8 7 13H32Z" fill="var(--accent)" />
        <path d="M46 19c3-4 8-5 12-4-2 4-6 6-12 4Z" fill="var(--highlight)" />
      </svg>
    );
  }
  if (kategori === 'Wedang Herbal') {
    return (
      <svg className={className} viewBox="0 0 92 62" fill="none" aria-hidden="true">
        <rect
          x="26"
          y="25"
          width="32"
          height="24"
          rx="5"
          fill="var(--accent)"
          opacity="0.25"
          stroke="var(--accent)"
          strokeWidth="2"
        />
        <path d="M58 30h5a5 5 0 0 1 0 10h-5" stroke="var(--accent)" strokeWidth="2" />
        <path
          d="M36 19c0-4 3-4 3-8M46 19c0-4 3-4 3-8"
          stroke="var(--highlight)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path d="M42 42c0-7 5-11 11-12-1 6-5 11-11 12Z" fill="var(--highlight)" />
      </svg>
    );
  }
  if (kategori === 'Keripik & Peyek') {
    return (
      <svg className={className} viewBox="0 0 92 62" fill="none" aria-hidden="true">
        <ellipse
          cx="36"
          cy="36"
          rx="15"
          ry="11"
          transform="rotate(-12 36 36)"
          fill="var(--highlight)"
          opacity="0.3"
          stroke="var(--highlight)"
          strokeWidth="2"
        />
        <ellipse
          cx="55"
          cy="30"
          rx="15"
          ry="11"
          transform="rotate(14 55 30)"
          fill="var(--accent)"
          opacity="0.28"
          stroke="var(--accent)"
          strokeWidth="2"
        />
        <circle cx="34" cy="35" r="2" fill="var(--text)" />
        <circle cx="57" cy="29" r="2" fill="var(--text)" />
      </svg>
    );
  }
  return (
    <svg className={className} viewBox="0 0 92 62" fill="none" aria-hidden="true">
      <path
        d="M26 24h40l-5 27H31L26 24Z"
        fill="var(--highlight)"
        opacity="0.24"
        stroke="var(--highlight)"
        strokeWidth="2"
      />
      <circle cx="38" cy="35" r="5" fill="var(--accent)" />
      <circle cx="52" cy="38" r="4" fill="var(--text)" opacity="0.8" />
      <path d="M47 22c0-7 5-11 11-11-1 6-5 10-11 11Z" fill="var(--highlight)" />
    </svg>
  );
}

export function StatusText({ status }: { status: string }) {
  const isOk = status === 'Terverifikasi' || status === 'Aktif' || status === 'Laba';
  const isWarn =
    status === 'Menunggu Cek' ||
    status === 'Reseller' ||
    status === 'Festival Rempah' ||
    status === 'Keluar';
  const isDanger = status === 'Nonaktif' || status === 'Rugi';

  const cls = isOk
    ? 'pt-status-ok'
    : isWarn
      ? 'pt-status-warn'
      : isDanger
        ? 'pt-status-danger'
        : 'pt-status-info';

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full font-mono-tabular text-[11px] font-bold whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}

export function ToastContainer({
  toasts,
  onDismiss,
}: {
  toasts: { id: number; message: string; tone: 'ok' | 'warn' | 'danger' | 'info' }[];
  onDismiss: (id: number) => void;
}) {
  if (!toasts.length) return null;
  return (
    <div
      className="fixed right-4 bottom-4 z-[400] flex flex-col gap-2 max-w-[340px] w-[calc(100vw-2rem)] no-print"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const toneColor =
          t.tone === 'warn'
            ? 'var(--accent)'
            : t.tone === 'danger'
              ? 'var(--danger-text)'
              : 'var(--highlight)';
        return (
          <div
            key={t.id}
            role="status"
            className="pt-surface pt-anim-toast rounded-lg px-3.5 py-2.5 flex items-start justify-between gap-3 text-sm font-medium"
            style={{ borderLeft: `3px solid ${toneColor}` }}
          >
            <span>{t.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(t.id)}
              className="text-xs opacity-70 hover:opacity-100 shrink-0 px-1"
              aria-label="Tutup notifikasi"
            >
              Tutup
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = 'max-w-2xl',
  children,
  className = '',
}: {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  maxWidth?: string;
  children: React.ReactNode;
  className?: string;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center p-4 pt-anim-fade"
      style={{ backgroundColor: 'var(--backdrop)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`pt-surface pt-anim-modal w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-2xl p-5 ${className}`}
        style={{ borderColor: 'var(--border-strong)' }}
      >
        <div
          className="flex items-start justify-between gap-3 pb-3 mb-4 no-print"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div className="min-w-0">
            <h2 className="text-base font-bold leading-snug">{title}</h2>
            {subtitle && (
              <p className="text-xs mt-0.5 font-mono-tabular" style={{ color: 'var(--muted)' }}>
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="pt-btn-neutral px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 whitespace-nowrap"
          >
            Tutup
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = 'Ya, Hapus',
  danger = true,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <p className="text-sm mb-5 leading-relaxed" style={{ color: 'var(--muted)' }}>
        {description}
      </p>
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="pt-btn-neutral px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className={`${danger ? 'pt-btn-danger' : 'pt-btn-cta'} px-4 py-2 rounded-lg text-xs font-bold whitespace-nowrap`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function ProductImage({
  src,
  alt,
  kategori,
  className = 'w-full h-full object-cover',
}: {
  src?: string;
  alt: string;
  kategori: ProductCategory;
  className?: string;
}) {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <CategoryArtSVG kategori={kategori} className="w-24 h-16" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

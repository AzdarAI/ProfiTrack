import React from 'react';
import type {
  ChannelBreakdown,
  ExpenseBreakdown,
  MonthlyPoint,
  ProductRanking,
} from '../utils/finance';
import { formatRupiah } from '../utils/finance';

export function MonthlyTrendChart({ data }: { data: MonthlyPoint[] }) {
  if (!data.length) {
    return (
      <p className="text-sm py-8 text-center" style={{ color: 'var(--muted)' }}>
        Belum ada data tren bulanan.
      </p>
    );
  }

  const W = 500;
  const H = 215;
  const pL = 58;
  const pR = 44;
  const pT = 18;
  const pB = 34;

  const maxVal =
    Math.max(
      ...data.map((d) => Math.max(d.masuk, d.keluar, Math.abs(d.laba))),
      1000000
    ) * 1.14;
  const minVal = Math.min(0, ...data.map((d) => d.laba));
  const range = Math.max(maxVal - minVal, 1);

  const xPos = (idx: number) =>
    data.length === 1
      ? (pL + W - pR) / 2
      : pL + (idx * (W - pL - pR)) / (data.length - 1);
  const yPos = (val: number) => pT + (H - pT - pB) * (1 - (val - minVal) / range);

  const toPath = (vals: number[]) =>
    vals.map((v, i) => `${i === 0 ? 'M' : 'L'}${xPos(i).toFixed(1)},${yPos(v).toFixed(1)}`).join(' ');

  const ticks = [0, 0.5, 1];

  return (
    <div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full h-auto block"
        role="img"
        aria-label="Grafik tren keuangan bulanan pemasukan, pengeluaran, dan laba usaha"
      >
        {ticks.map((f) => {
          const val = minVal + range * f;
          const yy = yPos(val);
          return (
            <g key={f}>
              <line
                x1={pL}
                y1={yy}
                x2={W - pR}
                y2={yy}
                stroke="var(--border)"
                strokeDasharray="3 3"
              />
              <text
                x={pL - 8}
                y={yy + 3.5}
                textAnchor="end"
                fontSize="10"
                fill="var(--muted)"
                fontFamily="var(--font-mono)"
              >
                {(val / 1000000).toFixed(1)}jt
              </text>
            </g>
          );
        })}

        <path
          d={toPath(data.map((d) => d.masuk))}
          pathLength={1}
          className="pt-anim-line-draw"
          fill="none"
          stroke="var(--chart-in)"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={toPath(data.map((d) => d.keluar))}
          pathLength={1}
          className="pt-anim-line-draw"
          style={{ animationDelay: '120ms' }}
          fill="none"
          stroke="var(--chart-out)"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={toPath(data.map((d) => d.laba))}
          pathLength={1}
          className="pt-anim-line-draw"
          style={{ animationDelay: '240ms' }}
          fill="none"
          stroke="var(--chart-profit)"
          strokeWidth="2"
          strokeDasharray="5 4"
          strokeLinecap="round"
        />

        {data.map((d, i) => (
          <g key={d.key}>
            <circle
              cx={xPos(i)}
              cy={yPos(d.masuk)}
              r="4.5"
              fill="var(--chart-in)"
              className="pt-anim-fade"
              style={{ animationDelay: `${260 + i * 100}ms` }}
            />
            <circle
              cx={xPos(i)}
              cy={yPos(d.keluar)}
              r="4"
              fill="var(--chart-out)"
              className="pt-anim-fade"
              style={{ animationDelay: `${320 + i * 100}ms` }}
            />
            <circle
              cx={xPos(i)}
              cy={yPos(d.laba)}
              r="3.2"
              fill="var(--chart-profit)"
              className="pt-anim-fade"
              style={{ animationDelay: `${380 + i * 100}ms` }}
            />
            <text
              x={xPos(i)}
              y={H - 10}
              textAnchor="middle"
              fontSize="10.5"
              fontWeight="700"
              fill="var(--muted)"
              fontFamily="var(--font-mono)"
            >
              {d.label}
            </text>
          </g>
        ))}
      </svg>

      <div
        className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono-tabular"
        style={{ color: 'var(--muted)' }}
      >
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-[3px] rounded-full" style={{ backgroundColor: 'var(--chart-in)' }} />
          Pemasukan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-[3px] rounded-full" style={{ backgroundColor: 'var(--chart-out)' }} />
          Pengeluaran
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="w-3 h-0 border-t-2 border-dashed"
            style={{ borderColor: 'var(--chart-profit)' }}
          />
          Laba Usaha
        </span>
      </div>
    </div>
  );
}

export function TopProductsChart({ data }: { data: ProductRanking[] }) {
  const top = data.slice(0, 6);
  if (!top.length) {
    return (
      <p className="text-sm py-8 text-center" style={{ color: 'var(--muted)' }}>
        Belum ada rincian produk terjual di periode ini.
      </p>
    );
  }
  const maxQty = Math.max(...top.map((d) => d.qty), 1);
  return (
    <div className="space-y-3">
      {top.map((item, idx) => {
        const widthPct = Math.max(4, Math.round((item.qty / maxQty) * 100));
        const color =
          idx === 0
            ? 'var(--chart-in)'
            : idx === 1
              ? 'var(--chart-out)'
              : 'var(--border-strong)';
        return (
          <div key={item.id_produk}>
            <div className="flex items-center justify-between gap-2 text-xs mb-1">
              <span className="font-semibold truncate">
                {idx + 1}. {item.nama}
              </span>
              <span className="font-mono-tabular shrink-0" style={{ color: 'var(--muted)' }}>
                {item.qty} pcs · {formatRupiah(item.omzet)}
              </span>
            </div>
            <div
              className="h-2.5 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}
            >
              <div
                className="pt-anim-bar-grow h-full rounded-full transition-all duration-500"
                style={{
                  width: `${widthPct}%`,
                  backgroundColor: color,
                  animationDelay: `${idx * 55}ms`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function ChannelChart({ data }: { data: ChannelBreakdown[] }) {
  return (
    <div className="space-y-3">
      {data.map((d, idx) => (
        <div key={d.kanal}>
          <div className="flex items-center justify-between gap-2 text-xs mb-1">
            <span className="font-semibold">{d.kanal}</span>
            <span className="font-mono-tabular shrink-0" style={{ color: 'var(--muted)' }}>
              {formatRupiah(d.total)} ({d.persen}%)
            </span>
          </div>
          <div
            className="h-2.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}
          >
            <div
              className="pt-anim-bar-grow h-full rounded-full transition-all duration-500"
              style={{
                width: `${d.total > 0 ? Math.max(3, d.persen) : 0}%`,
                backgroundColor: idx % 2 === 0 ? 'var(--chart-in)' : 'var(--chart-out)',
                animationDelay: `${idx * 65}ms`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ExpenseCategoryChart({ data }: { data: ExpenseBreakdown[] }) {
  return (
    <div className="space-y-3">
      {data.map((d, idx) => (
        <div key={d.kategori}>
          <div className="flex items-center justify-between gap-2 text-xs mb-1">
            <span className="font-semibold">{d.kategori}</span>
            <span className="font-mono-tabular shrink-0" style={{ color: 'var(--muted)' }}>
              {formatRupiah(d.total)} ({d.persen}%)
            </span>
          </div>
          <div
            className="h-2.5 rounded-full overflow-hidden"
            style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}
          >
            <div
              className="pt-anim-bar-grow h-full rounded-full transition-all duration-500"
              style={{
                width: `${d.total > 0 ? Math.max(3, d.persen) : 0}%`,
                backgroundColor:
                  idx === 0
                    ? 'var(--chart-out)'
                    : idx === 1
                      ? 'var(--chart-in)'
                      : 'var(--chart-alt)',
                animationDelay: `${idx * 55}ms`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

import { useState } from 'react';
import { formatCompactRupiah, formatRupiah } from '../../utils/format';

export interface DonutSlice {
  label: string;
  value: number;
  percentage: number;
}

const DONUT_COLORS = ['#080804', '#e4f468', '#bfcf3f', '#f1f9b3', '#e3e3e3'];

export function CategoryDonutChart({
  slices,
  centerLabel,
  centerValue,
}: {
  slices: DonutSlice[];
  centerLabel: string;
  centerValue: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const total = slices.reduce((acc, s) => acc + s.value, 0);

  const radius = 58;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <div className="relative w-[144px] h-[144px] xl:w-[152px] xl:h-[152px] shrink-0">
        <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90" role="img" aria-label={centerLabel}>
          <circle
            cx="80"
            cy="80"
            r={radius}
            fill="none"
            stroke="#f3f3f2"
            strokeWidth={strokeWidth}
          />
          {total > 0 &&
            slices.map((slice, idx) => {
              const fraction = slice.value / total;
              const dash = Math.max(0, fraction * circumference - 2);
              const offset = -cumulativeOffset * circumference;
              cumulativeOffset += fraction;
              const color = DONUT_COLORS[idx % DONUT_COLORS.length];
              const isHovered = hoveredIdx === idx;
              return (
                <circle
                  key={slice.label}
                  cx="80"
                  cy="80"
                  r={radius}
                  fill="none"
                  stroke={color}
                  strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={offset}
                  strokeLinecap="butt"
                  className="transition-all duration-200 cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  onClick={() => setHoveredIdx(isHovered ? null : idx)}
                />
              );
            })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          <span className="text-[11px] font-medium text-[#a6a6a5] leading-tight">
            {hoveredIdx !== null ? slices[hoveredIdx].label : centerLabel}
          </span>
          <span className="text-sm font-bold text-[#080804] mt-0.5 leading-tight">
            {hoveredIdx !== null ? formatCompactRupiah(slices[hoveredIdx].value) : centerValue}
          </span>
        </div>
      </div>

      <div className="w-full sm:w-auto sm:flex-1 min-w-0 space-y-2">
        {slices.map((slice, idx) => {
          const color = DONUT_COLORS[idx % DONUT_COLORS.length];
          const isHovered = hoveredIdx === idx;
          return (
            <button
              key={slice.label}
              type="button"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              onClick={() => setHoveredIdx(isHovered ? null : idx)}
              className={`w-full flex items-center justify-between gap-2 text-left rounded-lg px-2 py-1 transition-colors cursor-pointer ${
                isHovered ? 'bg-[#f3f3f2]' : ''
              }`}
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0 border border-[#080804]/10"
                  style={{ backgroundColor: color }}
                />
                <span className="text-xs font-medium text-[#080804] truncate">
                  {slice.label}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[11px] text-[#a6a6a5]">{slice.percentage}%</span>
                <span className="text-xs font-semibold text-[#080804] whitespace-nowrap">
                  {formatCompactRupiah(slice.value)}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface DailyPoint {
  date: string;
  label: string;
  value: number;
}

export function OrderSummaryAreaChart({ points }: { points: DailyPoint[] }) {
  const [activeIdx, setActiveIdx] = useState<number>(Math.max(0, points.length - 1));

  const width = 420;
  const height = 168;
  const padX = 18;
  const padTop = 22;
  const padBottom = 26;

  const maxVal = Math.max(...points.map((p) => p.value), 100000);
  const innerW = width - padX * 2;
  const innerH = height - padTop - padBottom;

  const coords = points.map((p, i) => {
    const x = padX + (points.length <= 1 ? innerW / 2 : (i / (points.length - 1)) * innerW);
    const y = padTop + innerH - (p.value / maxVal) * innerH;
    return { ...p, x, y };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + innerH).toFixed(1)} Z`
      : '';

  const activePoint = coords[activeIdx] ?? coords[coords.length - 1];

  return (
    <div className="relative">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-[170px] overflow-visible">
        <defs>
          <linearGradient id="saidtoryAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f1f9b3" stopOpacity="0.9" />
            <stop offset="65%" stopColor="#f7fcd2" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f7fcd2" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Horizontal dashed grid lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = padTop + innerH - ratio * innerH;
          return (
            <line
              key={ratio}
              x1={padX}
              x2={width - padX}
              y1={y}
              y2={y}
              stroke="#e3e3e3"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#saidtoryAreaGrad)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#bfcf3f"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {coords.map((c, idx) => {
          const isActive = idx === activeIdx;
          return (
            <g key={c.date} className="cursor-pointer" onClick={() => setActiveIdx(idx)} onMouseEnter={() => setActiveIdx(idx)}>
              <circle cx={c.x} cy={c.y} r="14" fill="transparent" />
              <circle
                cx={c.x}
                cy={c.y}
                r={isActive ? 5 : 3}
                fill={isActive ? '#080804' : '#bfcf3f'}
                stroke={isActive ? '#e4f468' : '#ffffff'}
                strokeWidth="2"
              />
              <text
                x={c.x}
                y={height - 6}
                textAnchor="middle"
                className="fill-[#a6a6a5] text-[10px] font-medium"
              >
                {c.label}
              </text>
            </g>
          );
        })}
      </svg>

      {activePoint && (
        <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#080804] text-white text-xs">
          <span className="text-[#a6a6a5]">{activePoint.date}:</span>
          <span className="font-semibold text-[#e4f468]">{formatRupiah(activePoint.value)}</span>
        </div>
      )}
    </div>
  );
}

export function PartnerSparkline({
  trend,
}: {
  trend: 'up' | 'down' | 'flat';
}) {
  const stroke = trend === 'up' ? '#8d9e07' : trend === 'down' ? '#fb3b3b' : '#fbb708';
  const points =
    trend === 'up'
      ? '2,18 14,15 26,17 38,10 50,12 62,4'
      : trend === 'down'
        ? '2,5 14,8 26,6 38,13 50,11 62,18'
        : '2,12 14,10 26,13 38,11 50,12 62,11';

  return (
    <svg viewBox="0 0 64 22" className="w-14 h-5 shrink-0" aria-hidden="true">
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}


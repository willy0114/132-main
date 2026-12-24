import { useId, useMemo, useRef, useState } from 'react';
import type { ChartPoint } from '../types/stock';

export interface ChartRangeTab<T extends string> {
  key: T;
  label: string;
}

interface InteractiveTrendChartProps<T extends string> {
  ariaLabel: string;
  rangeGroupAriaLabel: string;
  ranges: ChartRangeTab<T>[];
  activeRange: T;
  onRangeChange: (range: T) => void;
  points: ChartPoint[];
  axisLabels: string[];
  refVal: number;
  isUp: boolean;
  defaultReadoutText: string;
  hoverPrefix: string;
  formatDiffDecimals?: number;
  volumeFormatter?: (vol: number) => string;
}

export function InteractiveTrendChart<T extends string>({
  ariaLabel,
  rangeGroupAriaLabel,
  ranges,
  activeRange,
  onRangeChange,
  points,
  axisLabels,
  refVal,
  isUp,
  defaultReadoutText,
  hoverPrefix,
  volumeFormatter = (v) => String(v),
}: InteractiveTrendChartProps<T>) {
  const gradId = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const strokeHex = isUp ? '#991B1B' : '#14532D';

  const { coords, prevY, linePath, areaPath, volumeBars } = useMemo(() => {
    const vals = points.map((p) => p.v);
    vals.push(refVal);
    const minV = Math.min(...vals);
    const maxV = Math.max(...vals);
    const pad = Math.max((maxV - minV) * 0.14, 0.5);
    const yMin = minV - pad;
    const yMax = maxV + pad;
    const mapY = (val: number) => 126 - ((val - yMin) / (yMax - yMin)) * 106;

    const mapped = points.map((p, i) => ({
      x: points.length === 1 ? 320 : (i / (points.length - 1)) * 640,
      y: mapY(p.v),
      t: p.t,
      v: p.v,
      vol: p.vol,
    }));

    const lineD = mapped
      .map((c, i) => `${i === 0 ? 'M ' : ' L '}${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join('');

    const maxVol = Math.max(...points.map((p) => p.vol), 1);
    const barW = Math.max(8, Math.min(22, 420 / Math.max(points.length, 1)));
    const bars = mapped.map((c) => {
      const h = Math.max(4, (c.vol / maxVol) * 24);
      return {
        x: Math.max(0, Math.min(640 - barW, c.x - barW / 2)),
        y: 166 - h,
        width: barW,
        height: h,
      };
    });

    return {
      coords: mapped,
      prevY: mapY(refVal),
      linePath: lineD,
      areaPath: `${lineD} L 640 136 L 0 136 Z`,
      volumeBars: bars,
    };
  }, [points, refVal]);

  const hovered = hoverIdx !== null ? coords[hoverIdx] ?? null : null;

  const handlePointer = (clientX: number) => {
    if (!svgRef.current || coords.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) * 640;
    let nearestIdx = 0;
    let minDist = Infinity;
    coords.forEach((c, idx) => {
      const d = Math.abs(c.x - relX);
      if (d < minDist) {
        minDist = d;
        nearestIdx = idx;
      }
    });
    setHoverIdx(nearestIdx);
  };

  let readoutText = defaultReadoutText;
  let tooltipText = '';
  if (hovered) {
    const diff = hovered.v - refVal;
    const pct = (diff / refVal) * 100;
    const sign = diff >= 0 ? '+' : '';
    const valStr = hovered.v.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    tooltipText = `${hovered.t}  ${valStr} (${sign}${pct.toFixed(2)}%)`;
    readoutText = `${hovered.t} · ${hoverPrefix} ${valStr} (${sign}${diff.toFixed(2)} / ${sign}${pct.toFixed(2)}%) · 量 ${volumeFormatter(hovered.vol)}`;
  }

  const lastCoord = coords[coords.length - 1];

  return (
    <div className="lg:col-span-2 bg-light-surface-container-low rounded-md p-gutter-md border border-light-outline-variant/40 flex flex-col justify-between gap-gutter-sm">
      <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-xs" role="group" aria-label={rangeGroupAriaLabel}>
          {ranges.map((r) => {
            const active = r.key === activeRange;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => {
                  setHoverIdx(null);
                  onRangeChange(r.key);
                }}
                className={
                  active
                    ? 'px-3 py-1 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap'
                    : 'px-3 py-1 rounded-full bg-light-surface-container-lowest text-light-on-surface-variant hover:bg-light-surface-container font-label text-label-sm transition-colors duration-state-change cursor-pointer whitespace-nowrap'
                }
              >
                {r.label}
              </button>
            );
          })}
        </div>
        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
          {readoutText}
        </span>
      </div>

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox="0 0 640 170"
          className="w-full h-44 cursor-crosshair select-none touch-none"
          role="img"
          aria-label={ariaLabel}
          onPointerMove={(e) => handlePointer(e.clientX)}
          onPointerDown={(e) => handlePointer(e.clientX)}
          onPointerLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={strokeHex} stopOpacity="0.22" />
              <stop offset="100%" stopColor={strokeHex} stopOpacity="0" />
            </linearGradient>
          </defs>

          <line x1="0" y1="28" x2="640" y2="28" stroke="#94A3B8" strokeWidth="1" strokeOpacity="0.45" />
          <line x1="0" y1="70" x2="640" y2="70" stroke="#94A3B8" strokeWidth="1" strokeOpacity="0.45" />

          <line
            x1="0"
            y1={prevY.toFixed(1)}
            x2="640"
            y2={prevY.toFixed(1)}
            stroke="#475569"
            strokeWidth="1.2"
            strokeDasharray="4 4"
          />

          <g>
            {volumeBars.map((bar, idx) => (
              <rect
                key={idx}
                x={bar.x.toFixed(1)}
                y={bar.y.toFixed(1)}
                width={bar.width.toFixed(1)}
                height={bar.height.toFixed(1)}
                rx="1.5"
                fill={strokeHex}
                fillOpacity="0.28"
              />
            ))}
          </g>

          <path d={areaPath} fill={`url(#${gradId})`} />
          <path
            d={linePath}
            fill="none"
            stroke={strokeHex}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {lastCoord && (
            <circle cx={lastCoord.x.toFixed(1)} cy={lastCoord.y.toFixed(1)} r="4" fill={strokeHex} />
          )}

          {hovered && (
            <>
              <line
                x1={hovered.x.toFixed(1)}
                y1="0"
                x2={hovered.x.toFixed(1)}
                y2="165"
                stroke="#0F2942"
                strokeWidth="1.2"
                strokeDasharray="3 3"
              />
              <line
                x1="0"
                y1={hovered.y.toFixed(1)}
                x2="640"
                y2={hovered.y.toFixed(1)}
                stroke="#0F2942"
                strokeWidth="1"
                strokeDasharray="3 3"
                strokeOpacity="0.5"
              />
              <circle
                cx={hovered.x.toFixed(1)}
                cy={hovered.y.toFixed(1)}
                r="5.5"
                fill={strokeHex}
                stroke="#FFFFFF"
                strokeWidth="2"
              />
            </>
          )}
        </svg>

        {hovered && (
          <div className="pointer-events-none absolute top-2 left-2 px-3 py-1.5 rounded bg-light-primary text-light-on-primary shadow-md font-mono text-mono-sm tabular-nums flex items-center gap-gutter-sm">
            {tooltipText}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
        {axisLabels.map((lbl, idx) => (
          <span key={idx}>{lbl}</span>
        ))}
      </div>
    </div>
  );
}

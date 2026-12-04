import type { SalesDay } from "@/lib/sales";
import { formatPrice } from "./PriceTag";

const WIDTH = 720;
const HEIGHT = 240;
const PAD = { top: 12, right: 8, bottom: 28, left: 52 };
const BAR_COLOR = "#65a30d";

function niceMax(value: number) {
    if (value <= 0) return 10;
    const step = 10 ** Math.floor(Math.log10(value));
    return Math.ceil(value / step) * step;
}

function barPath(x: number, y: number, width: number, height: number) {
    const r = Math.min(4, width / 2, height);
    return `M${x},${y + height} V${y + r} Q${x},${y} ${x + r},${y} H${x + width - r} Q${x + width},${y} ${x + width},${y + r} V${y + height} Z`;
}

export default function SalesChart({ days }: { days: SalesDay[] }) {
    const plotWidth = WIDTH - PAD.left - PAD.right;
    const plotHeight = HEIGHT - PAD.top - PAD.bottom;
    const max = niceMax(Math.max(...days.map((day) => day.revenue)));
    const slot = plotWidth / days.length;
    const barWidth = slot - 2; // 2px gap between bars
    const y = (value: number) => PAD.top + plotHeight - (value / max) * plotHeight;
    const ticks = [0, max / 2, max];

    return (
        <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label="Daily sales revenue for the last 30 days">
            {ticks.map((tick) => (
                <g key={tick}>
                    <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(tick)} y2={y(tick)} stroke="#3f3f46" strokeWidth={1} />
                    <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" fontSize={11} fill="#a1a1aa">
                        ${tick}
                    </text>
                </g>
            ))}

            {days.map((day, index) => {
                const x = PAD.left + index * slot + 1;
                const height = PAD.top + plotHeight - y(day.revenue);
                return (
                    <g key={day.date}>
                        <rect x={x - 1} y={PAD.top} width={slot} height={plotHeight} fill="transparent">
                            <title>{`${day.label}: ${formatPrice(day.revenue)} (${day.units} ${day.units === 1 ? "copy" : "copies"})`}</title>
                        </rect>
                        {day.revenue > 0 && <path d={barPath(x, y(day.revenue), barWidth, height)} fill={BAR_COLOR} pointerEvents="none" />}
                        {index % 5 === 0 && (
                            <text x={x + barWidth / 2} y={HEIGHT - 8} textAnchor="middle" fontSize={11} fill="#a1a1aa">
                                {day.label}
                            </text>
                        )}
                    </g>
                );
            })}
        </svg>
    );
}

import { useId } from "react";

export type TrendSeries = { key: string; label: string; color: string; dashed?: boolean };

/**
 * A small dependency-free line chart. Series are told apart by legend label and
 * line style as well as colour. A screen-reader table follows the drawing.
 */
export default function TrendChart<T extends { date: string }>({
  title,
  data,
  series,
  format = (n) => n.toLocaleString("en-NG"),
}: {
  title: string;
  data: T[];
  series: TrendSeries[];
  format?: (n: number) => string;
}) {
  const id = useId();
  const W = 600;
  const H = 180;
  const pad = { l: 8, r: 8, t: 10, b: 20 };

  const value = (row: T, key: string) => Number((row as Record<string, unknown>)[key] ?? 0);
  const max = Math.max(1, ...data.flatMap((row) => series.map((s) => value(row, s.key))));
  const x = (i: number) => pad.l + (data.length <= 1 ? 0 : (i / (data.length - 1)) * (W - pad.l - pad.r));
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);

  const label = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

  return (
    <figure className="rounded-2xl border border-neutral-100 bg-white p-5">
      <figcaption className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-neutral-900">{title}</span>
        <span className="flex flex-wrap gap-3 text-xs text-neutral-600">
          {series.map((s) => (
            <span key={s.key} className="inline-flex items-center gap-1.5">
              <svg width="18" height="6" aria-hidden="true">
                <line x1="0" y1="3" x2="18" y2="3" stroke={s.color} strokeWidth="2" strokeDasharray={s.dashed ? "4 3" : undefined} />
              </svg>
              {s.label}
            </span>
          ))}
        </span>
      </figcaption>

      {data.length === 0 ? (
        <p className="py-12 text-center text-sm text-neutral-500">No data for this period.</p>
      ) : (
        <>
          <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 h-44 w-full" role="img" aria-labelledby={id}>
            <title id={id}>{`${title}, ${label(data[0].date)} to ${label(data[data.length - 1].date)}. Highest value ${format(max)}.`}</title>
            {[0, 0.5, 1].map((t) => (
              <line key={t} x1={pad.l} x2={W - pad.r} y1={y(max * t)} y2={y(max * t)} stroke="#eef0f4" />
            ))}
            {series.map((s) => (
              <polyline
                key={s.key}
                fill="none"
                stroke={s.color}
                strokeWidth="2"
                strokeLinejoin="round"
                strokeDasharray={s.dashed ? "5 4" : undefined}
                points={data.map((row, i) => `${x(i)},${y(value(row, s.key))}`).join(" ")}
              />
            ))}
            <text x={pad.l} y={H - 4} fontSize="10" fill="#737373">{label(data[0].date)}</text>
            <text x={W - pad.r} y={H - 4} fontSize="10" fill="#737373" textAnchor="end">{label(data[data.length - 1].date)}</text>
          </svg>

          <table className="sr-only">
            <caption>{title}</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                {series.map((s) => (<th key={s.key} scope="col">{s.label}</th>))}
              </tr>
            </thead>
            <tbody>
              {data.map((row) => (
                <tr key={row.date}>
                  <th scope="row">{label(row.date)}</th>
                  {series.map((s) => (<td key={s.key}>{format(value(row, s.key))}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </figure>
  );
}

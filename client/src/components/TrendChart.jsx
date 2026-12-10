import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import dayjs from 'dayjs';

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lift">
      <p className="font-semibold text-ink-muted">{dayjs(p.date).format('ddd, D MMM')}</p>
      <p className="mt-0.5 text-sm font-bold text-ink">{p.count} registration{p.count === 1 ? '' : 's'}</p>
    </div>
  );
}

/** Registrations-over-time area chart (bonus feature). */
export function TrendChart({ data, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
        <defs>
          <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2F6BFF" stopOpacity={0.28} />
            <stop offset="100%" stopColor="#2F6BFF" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="#EEF1F6" />
        <XAxis dataKey="date" tickFormatter={(d) => dayjs(d).format('D MMM')} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} minTickGap={24} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#B9CCFF', strokeDasharray: 4 }} />
        <Area type="monotone" dataKey="count" stroke="#2F6BFF" strokeWidth={2.5} fill="url(#trendFill)" animationDuration={1200} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

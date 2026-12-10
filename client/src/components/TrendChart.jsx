import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import dayjs from 'dayjs';

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-lg bg-white px-3 py-2 text-xs shadow-input">
      <p className="font-medium text-ink-muted">{dayjs(p.date).format('ddd, D MMM')}</p>
      <p className="mt-0.5 text-sm font-bold text-ink">{p.count} registration{p.count === 1 ? '' : 's'}</p>
    </div>
  );
}

/** Registrations-per-day bar chart (bonus feature). Solid neutral bars; today is highlighted in the accent colour. */
export function TrendChart({ data, height = 240 }) {
  const last = data.length - 1;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }} barCategoryGap="22%">
        <CartesianGrid vertical={false} stroke="#f0f0f0" />
        <XAxis dataKey="date" tickFormatter={(d) => dayjs(d).format('D MMM')} tick={{ fontSize: 11, fill: '#a3a3a3' }} axisLine={false} tickLine={false} minTickGap={24} />
        <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#a3a3a3' }} axisLine={false} tickLine={false} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f5f5f5' }} />
        <Bar dataKey="count" radius={[4, 4, 0, 0]} animationDuration={700}>
          {data.map((d, i) => (
            <Cell key={d.date} fill={i === last ? '#2563EB' : '#171717'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

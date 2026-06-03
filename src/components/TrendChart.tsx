import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import type { Aggregate } from '../lib/calc';
import { monthLabel } from '../lib/format';

export default function TrendChart({ agg }: { agg: Aggregate }) {
  const data = agg.months.map((m, i) => ({
    m: monthLabel(m),
    'Doanh thu': +(agg.rev[i] / 1e6).toFixed(2),
    'Lợi nhuận gộp': +(agg.gp[i] / 1e6).toFixed(2),
  }));
  return (
    <ResponsiveContainer width="100%" height={248}>
      <AreaChart data={data} margin={{ top: 6, right: 8, left: -10, bottom: 0 }}>
        <CartesianGrid stroke="#eef2ef" vertical={false} />
        <XAxis dataKey="m" tick={{ fontSize: 11, fill: '#5e6e64' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: '#5e6e64' }} axisLine={false} tickLine={false} tickFormatter={(v) => v + 'M'} />
        <Tooltip formatter={(v: number) => v.toFixed(2) + 'M ₫'} />
        <Area type="monotone" dataKey="Doanh thu" stroke="#1b5e3f" strokeWidth={2.4} fill="rgba(27,94,63,.10)" dot={false} />
        <Area type="monotone" dataKey="Lợi nhuận gộp" stroke="#c8962a" strokeWidth={2.4} fill="rgba(200,150,42,.08)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

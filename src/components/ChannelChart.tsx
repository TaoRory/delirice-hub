import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
} from 'recharts';
import type { Aggregate } from '../lib/calc';
import { monthLabel } from '../lib/format';

const PALETTE: Record<string, string> = {
  Shopee: '#1b5e3f',
  'TikTok Shop': '#2f9266',
  Website: '#c8962a',
  'Zalo OA': '#7fb89a',
};

export default function ChannelChart({ agg }: { agg: Aggregate }) {
  const data = agg.months.map((m) => {
    const row: Record<string, number | string> = { m: monthLabel(m) };
    agg.channels.forEach((c) => (row[c] = agg.channelUnits[c][m] || 0));
    return row;
  });
  return (
    <ResponsiveContainer width="100%" height={248}>
      <BarChart data={data} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
        <CartesianGrid stroke="#eef2ef" vertical={false} />
        <XAxis dataKey="m" tick={{ fontSize: 11, fill: '#5e6e64' }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 11, fill: '#5e6e64' }} axisLine={false} tickLine={false} />
        <Tooltip />
        {agg.channels.map((c) => (
          <Bar key={c} dataKey={c} stackId="a" fill={PALETTE[c]} radius={[2, 2, 0, 0]} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}

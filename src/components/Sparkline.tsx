import { useId } from 'react';

interface Props {
  data: number[];
  color: string;
  width?: number;
  height?: number;
}

export default function Sparkline({ data, color, width = 88, height = 30 }: Props) {
  const uid = useId();
  if (!data.length) return null;
  const mn = Math.min(...data);
  const mx = Math.max(...data);
  const pad = 3;
  const rng = mx - mn || 1;
  const pts = data.map((v, i) => [
    pad + i * ((width - 2 * pad) / (data.length - 1 || 1)),
    height - pad - ((v - mn) / rng) * (height - 2 * pad),
  ]);
  const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const last = pts[pts.length - 1];
  const area = `${line} L${last[0].toFixed(1)} ${height} L${pts[0][0].toFixed(1)} ${height} Z`;
  const id = 'sg-' + uid.replace(/:/g, '');

  return (
    <svg className="spark" viewBox={`0 0 ${width} ${height}`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.22" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last[0].toFixed(1)} cy={last[1].toFixed(1)} r="2.2" fill={color} />
    </svg>
  );
}

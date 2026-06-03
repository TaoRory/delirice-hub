import Sparkline from './Sparkline';
import { deltaPct } from '../lib/calc';

interface Props {
  label: string;
  value?: string;
  cur?: string;
  series?: number[];
  color?: string;
  gold?: boolean;
  locked?: boolean;
}

export default function KpiCard({ label, value, cur, series, color, gold, locked }: Props) {
  if (locked) {
    return (
      <div className="kpi locked">
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span className="kpi-lbl">{label}</span>
          <span className="locked-tag">Chờ GA4</span>
        </div>
        <div className="kpi-val">—</div>
        <div className="kpi-foot">
          <span className="delta-cap">Cần dữ liệu traffic (Tab 3)</span>
        </div>
      </div>
    );
  }
  const d = deltaPct(series || []);
  return (
    <div className={'kpi' + (gold ? ' gold' : '')}>
      <span className="kpi-lbl">{label}</span>
      <div className="kpi-val">
        {value}
        {cur && <span className="cur">{cur}</span>}
      </div>
      <div className="kpi-foot">
        <span>
          <span className={'delta ' + (d.up ? 'up' : 'down')}>
            {d.up ? '▲' : '▼'} {Math.abs(d.v).toFixed(1)}%
          </span>
          <br />
          <span className="delta-cap">so với tháng trước</span>
        </span>
        <Sparkline data={series || []} color={color || '#1b5e3f'} />
      </div>
    </div>
  );
}

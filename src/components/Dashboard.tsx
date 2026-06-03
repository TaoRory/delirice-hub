import { useMemo } from 'react';
import type { OrderRow } from '../types';
import { aggregate } from '../lib/calc';
import { compact, fmtVN } from '../lib/format';
import KpiCard from './KpiCard';
import TrendChart from './TrendChart';
import ChannelChart from './ChannelChart';

const PALETTE: Record<string, string> = {
  Shopee: '#1b5e3f',
  'TikTok Shop': '#2f9266',
  Website: '#c8962a',
  'Zalo OA': '#7fb89a',
};

export default function Dashboard({ rows }: { rows: OrderRow[] }) {
  const agg = useMemo(() => aggregate(rows), [rows]);
  const hasData = agg.months.length > 0;

  return (
    <div>
      <div className="dhead">
        <div>
          <h2>E-Commerce Performance</h2>
          <div className="s">Tab 1: Tổng quan — cập nhật trực tiếp từ dữ liệu nhập</div>
        </div>
        <span className="daterange">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth={2} stroke="#22754e">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <span>{hasData ? `${agg.months[0]} → ${agg.months[agg.months.length - 1]}` : 'chưa có dữ liệu'}</span>
        </span>
      </div>

      <div className="note">
        <span style={{ fontSize: 15 }}>ⓘ</span>
        <div>
          <b>Tỉ lệ chuyển đổi</b> tạm khoá vì cần dữ liệu traffic từ GA4 — sẽ mở khi web/Zalo OA gắn
          Analytics (Tab 3). Các chỉ số khác tính từ <b>{agg.nDone} dòng đơn đã hoàn thành</b>.
        </div>
      </div>

      <div className="secttl">Chỉ số tổng quan</div>
      {!hasData ? (
        <div className="empty">Chưa có đơn "Hoàn thành" nào — nhập liệu hoặc Import Excel để xem dashboard.</div>
      ) : (
        <>
          <div className="kpis">
            <KpiCard label="Tổng doanh thu" value={compact(agg.totRev)} cur="₫" series={agg.rev} color="#1b5e3f" />
            <KpiCard label="Lợi nhuận gộp" value={compact(agg.totGp)} cur="₫" series={agg.gp} color="#c8962a" gold />
            <KpiCard label="Số đơn hàng" value={fmtVN(agg.totOrders)} series={agg.orders} color="#1b5e3f" />
            <KpiCard label="Biên lợi nhuận gộp" value={agg.avgMargin.toFixed(1) + '%'} series={agg.margin} color="#c8962a" gold />
            <KpiCard label="AOV (giá trị TB/đơn)" value={fmtVN(agg.aovTotal)} cur="₫" series={agg.aov} color="#1b5e3f" />
            <KpiCard label="Tỉ lệ chuyển đổi" locked />
          </div>

          <div className="secttl">Doanh thu &amp; sản lượng theo thời gian</div>
          <div className="charts">
            <div className="panel">
              <h3>Doanh thu &amp; lợi nhuận gộp theo tháng</h3>
              <div className="psub">Chỉ tính đơn đã hoàn thành · đơn vị: triệu ₫</div>
              <div className="legend">
                <span className="lg"><span className="dot2" style={{ background: '#1b5e3f' }} />Doanh thu</span>
                <span className="lg"><span className="dot2" style={{ background: '#c8962a' }} />Lợi nhuận gộp</span>
              </div>
              <TrendChart agg={agg} />
            </div>
            <div className="panel">
              <h3>Sản lượng bán theo kênh</h3>
              <div className="psub">Số đơn vị sản phẩm bán ra · theo tháng</div>
              <div className="legend">
                {agg.channels.map((c) => (
                  <span className="lg" key={c}>
                    <span className="dot2" style={{ background: PALETTE[c] }} />
                    {c}
                  </span>
                ))}
              </div>
              <ChannelChart agg={agg} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}

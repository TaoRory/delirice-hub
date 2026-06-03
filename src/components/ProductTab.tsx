import { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import type { OrderRow } from '../types';
import { calcProductStats, calcBasketPairs } from '../lib/basket';
import { compact, fmtVN } from '../lib/format';

export default function ProductTab({ rows }: { rows: OrderRow[] }) {
  const stats = useMemo(() => calcProductStats(rows), [rows]);
  const pairs = useMemo(() => calcBasketPairs(rows), [rows]);
  const totalRev = useMemo(() => stats.reduce((s, p) => s + p.revenue, 0), [stats]);
  const hasData = stats.some((s) => s.revenue > 0);

  const chartData = stats
    .filter((s) => s.revenue > 0)
    .slice(0, 8)
    .map((s) => ({ label: s.sku, rev: +(s.revenue / 1e6).toFixed(2) }));

  return (
    <div>
      <div className="dhead">
        <div>
          <h2>Sản phẩm</h2>
          <div className="s">Tab 2 · Hiệu suất SKU &amp; phân tích giỏ hàng · chỉ tính đơn Hoàn thành</div>
        </div>
        {hasData && (
          <span className="daterange">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth={2} stroke="#22754e">
              <rect x="2" y="7" width="20" height="14" rx="2" />
              <path d="M16 3v4M8 3v4M2 11h20" />
            </svg>
            {stats.filter((s) => s.revenue > 0).length} SKU có doanh thu · {stats.length} SKU tổng
          </span>
        )}
      </div>

      {!hasData ? (
        <div className="empty">Chưa có đơn "Hoàn thành" nào — nhập liệu hoặc Import Excel để xem phân tích.</div>
      ) : (
        <>
          <div className="secttl">Hiệu suất từng sản phẩm</div>
          <div className="charts">
            {/* LEFT: bảng thống kê sản phẩm */}
            <div className="panel" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ overflowY: 'auto', maxHeight: 460 }}>
                <table className="prod-tbl">
                  <thead>
                    <tr>
                      <th style={{ width: 32, textAlign: 'center' }}>#</th>
                      <th>SKU</th>
                      <th>Tên sản phẩm</th>
                      <th>Loại</th>
                      <th className="r">SL bán</th>
                      <th className="r">Doanh thu</th>
                      <th style={{ width: 130 }}>% Tổng DT</th>
                      <th className="r">Biên LN</th>
                      <th className="r" title="% đơn Hoàn trả / (Hoàn thành + Hoàn trả)">T.lệ HT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.map((s, idx) => {
                      const pct = totalRev ? (s.revenue / totalRev) * 100 : 0;
                      return (
                        <tr key={s.sku}>
                          <td className="rank">{idx + 1}</td>
                          <td><code className="sku-code">{s.sku}</code></td>
                          <td className="prod-name">{s.name}</td>
                          <td>
                            <span className={'chip ' + (s.type === 'Chính' ? 'chip-main' : 'chip-add')}>
                              {s.type}
                            </span>
                          </td>
                          <td className="r">{fmtVN(s.units)}</td>
                          <td className="r prod-rev">{compact(s.revenue)}</td>
                          <td>
                            <div className="pct-wrap">
                              <div className="pct-bar" style={{ width: `${pct}%` }} />
                              <span className="pct-label">{pct.toFixed(1)}%</span>
                            </div>
                          </td>
                          <td className="r">
                            <span className={s.margin >= 30 ? 'val-pos' : s.margin < 15 ? 'val-neg' : ''}>
                              {s.margin.toFixed(1)}%
                            </span>
                          </td>
                          <td className="r">
                            <span className={s.returnRate > 15 ? 'val-neg' : s.returnRate === 0 ? 'val-pos' : ''}>
                              {s.returnRate.toFixed(1)}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* RIGHT: biểu đồ doanh thu top 8 SKU */}
            <div className="panel">
              <h3>Top 8 SKU · Doanh thu</h3>
              <div className="psub">Đơn vị: triệu ₫ · chỉ đơn Hoàn thành</div>
              <ResponsiveContainer width="100%" height={Math.max(chartData.length * 38 + 16, 160)}>
                <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 14, left: 4, bottom: 4 }}>
                  <XAxis
                    type="number"
                    tick={{ fontSize: 10, fill: '#5e6e64' }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => v + 'M'}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    tick={{ fontSize: 10.5, fill: '#1b5e3f', fontFamily: 'monospace' }}
                    axisLine={false}
                    tickLine={false}
                    width={96}
                  />
                  <Tooltip formatter={(v: number) => [v.toFixed(2) + 'M ₫', 'Doanh thu']} />
                  <Bar dataKey="rev" fill="#1b5e3f" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* BASKET ANALYSIS */}
          <div className="secttl">Phân tích giỏ hàng</div>
          {pairs.length > 0 ? (
            <div className="panel">
              <h3>Các cặp sản phẩm thường mua cùng nhau</h3>
              <div className="psub">
                Tính từ đơn Hoàn thành có ≥ 2 SKU · sắp xếp theo Lift giảm dần ·{' '}
                <b>Lift &gt; 1</b> = mua cùng nhau nhiều hơn ngẫu nhiên
              </div>
              <table className="basket-tbl">
                <thead>
                  <tr>
                    <th>Sản phẩm A</th>
                    <th>Sản phẩm B</th>
                    <th className="r" title="% đơn hàng chứa cả A lẫn B">Support ↑</th>
                    <th className="r" title="Khi khách mua A, xác suất cũng mua B">Confidence</th>
                    <th className="r" title="Lift > 1: A và B có liên hệ thực sự, càng cao càng mạnh">Lift ↑</th>
                  </tr>
                </thead>
                <tbody>
                  {pairs.map((p, i) => (
                    <tr key={i}>
                      <td>
                        <span className="basket-name">{p.nameA}</span>
                        <br />
                        <span className="sku-dim">{p.skuA}</span>
                      </td>
                      <td>
                        <span className="basket-name">{p.nameB}</span>
                        <br />
                        <span className="sku-dim">{p.skuB}</span>
                      </td>
                      <td className="r">{p.support.toFixed(1)}%</td>
                      <td className="r">{p.confidence.toFixed(1)}%</td>
                      <td className="r">
                        <span className={'lift-badge' + (p.lift >= 3 ? ' lift-high' : p.lift >= 1.5 ? ' lift-med' : '')}>
                          {p.lift.toFixed(2)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="note">
              <span style={{ fontSize: 15 }}>ⓘ</span>
              <div>
                Chưa đủ dữ liệu giỏ hàng — cần ít nhất 2 đơn Hoàn thành có từ <b>2 SKU khác nhau</b> trong cùng 1 đơn.
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

import { useMemo, useState } from 'react';
import type { OrderRow } from '../types';
import { FIELDS } from '../data/fields';
import { calcRow } from '../lib/calc';
import { fmtVN } from '../lib/format';

interface Props {
  rows: OrderRow[];
  onChange: (index: number, key: keyof OrderRow, value: string) => void;
  onAdd: () => void;
  onDelete: (index: number) => void;
  onClear: () => void;
}

export default function DataTable({ rows, onChange, onAdd, onDelete, onClear }: Props) {
  const [q, setQ] = useState('');

  const visible = useMemo(() => {
    const query = q.toLowerCase().trim();
    return rows
      .map((o, i) => ({ o, i }))
      .filter(({ o }) => {
        if (!query) return true;
        return (o.order_id + ' ' + o.customer_id + ' ' + o.product_name + ' ' + o.sku)
          .toLowerCase()
          .includes(query);
      });
  }, [rows, q]);

  const nOrders = new Set(rows.map((o) => o.order_id)).size;
  const nCust = new Set(rows.map((o) => o.customer_id)).size;

  return (
    <div>
      <div className="entry-toolbar">
        <button className="btn primary" onClick={onAdd}>+ Thêm dòng</button>
        <div className="search">
          <svg viewBox="0 0 24 24" fill="none" strokeWidth={2} stroke="#5e6e64">
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input placeholder="Tìm mã đơn / khách / sản phẩm..." value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <span className="count">{rows.length} dòng · {nOrders} đơn · {nCust} khách</span>
        <button className="btn danger" style={{ marginLeft: 'auto' }} onClick={onClear}>Xóa hết</button>
      </div>

      <div className="tbl-shell">
        <table>
          <thead>
            <tr>
              <th></th>
              {FIELDS.map((f) => (<th key={f.key}>{f.label}</th>))}
              <th className="calc">Doanh thu</th>
              <th className="calc">Giá vốn</th>
              <th className="calc">LN gộp</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(({ o, i }) => {
              const c = calcRow(o);
              return (
                <tr key={i}>
                  <td>
                    <button className="del" title="Xóa" onClick={() => onDelete(i)}>×</button>
                  </td>
                  {FIELDS.map((f) => (
                    <td className={f.cls} key={f.key}>
                      {f.type === 'select' ? (
                        <select value={o[f.key]} onChange={(e) => onChange(i, f.key, e.target.value)}>
                          <option value="" />
                          {f.options!.map((op) => (<option key={op} value={op}>{op}</option>))}
                        </select>
                      ) : (
                        <input
                          className={f.type === 'number' ? 'num' : ''}
                          type={f.type === 'date' ? 'date' : f.type === 'number' ? 'number' : 'text'}
                          value={o[f.key]}
                          onChange={(e) => onChange(i, f.key, e.target.value)}
                        />
                      )}
                    </td>
                  ))}
                  <td className="calc">{fmtVN(c.rev)}</td>
                  <td className="calc">{fmtVN(c.cogs)}</td>
                  <td className="calc">{fmtVN(c.gp)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

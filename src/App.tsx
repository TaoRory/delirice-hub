import { useCallback, useEffect, useRef, useState } from 'react';
import type { OrderRow, View } from './types';
import { dataSource } from './data/DataSource';
import { seedOrders } from './data/seed';
import { emptyRow } from './data/fields';
import { exportExcel, importExcel, downloadTemplate } from './lib/excel';
import TopBar from './components/TopBar';
import DataTable from './components/DataTable';
import Dashboard from './components/Dashboard';
import ProductTab from './components/ProductTab';
import Toast from './components/Toast';

const persistent = (() => {
  try {
    localStorage.setItem('__t', '1');
    localStorage.removeItem('__t');
    return true;
  } catch {
    return false;
  }
})();

export default function App() {
  const [rows, setRows] = useState<OrderRow[]>([]);
  const [view, setView] = useState<View>('entry');
  const [toast, setToast] = useState('');
  const toastT = useRef<number>();
  const ready = useRef(false);

  // nạp dữ liệu lần đầu (localStorage -> nếu trống thì seed)
  useEffect(() => {
    (async () => {
      const loaded = await dataSource.load();
      setRows(loaded.length ? loaded : seedOrders());
      ready.current = true;
    })();
  }, []);

  // tự lưu mỗi khi rows đổi
  useEffect(() => {
    if (ready.current) dataSource.save(rows);
  }, [rows]);

  const showToast = useCallback((m: string) => {
    setToast(m);
    window.clearTimeout(toastT.current);
    toastT.current = window.setTimeout(() => setToast(''), 2400);
  }, []);

  const onChange = (index: number, key: keyof OrderRow, value: string) =>
    setRows((prev) => prev.map((o, i) => (i === index ? { ...o, [key]: value } : o)));

  const onAdd = () =>
    setRows((prev) => {
      const r = emptyRow();
      r.order_id = 'DH' + new Date().toISOString().slice(2, 4) + '-' + (1000 + prev.length);
      return [r, ...prev];
    });

  const onDelete = (index: number) => setRows((prev) => prev.filter((_, i) => i !== index));

  const onClear = () => {
    if (confirm('Xóa toàn bộ dữ liệu đang nhập? (nên Export trước)')) setRows([]);
  };

  const onImport = async (file: File) => {
    try {
      const data = await importExcel(file);
      if (!data.length) return showToast('Không đọc được dòng nào — kiểm tra template');
      setRows((prev) => {
        // Merge by order_id+sku: dòng mới ghi đè dòng cũ cùng key, dòng hoàn toàn mới được thêm vào
        const map = new Map(prev.map((o) => [o.order_id + '\x00' + o.sku, o]));
        for (const o of data) map.set(o.order_id + '\x00' + o.sku, o);
        return Array.from(map.values());
      });
      showToast('Đã import ' + data.length + ' dòng (giữ nguyên dữ liệu cũ)');
    } catch (e) {
      showToast('Lỗi đọc file: ' + (e as Error).message);
    }
  };

  const onExport = () => {
    exportExcel(rows);
    showToast('Đã export ' + rows.length + ' dòng ra Excel');
  };

  const onTemplate = () => {
    downloadTemplate();
    showToast('Đã tải template trống');
  };

  return (
    <>
      <TopBar
        view={view}
        onView={setView}
        onImport={onImport}
        onExport={onExport}
        onTemplate={onTemplate}
        persistent={persistent}
      />
      <div className="wrap">
        {view === 'entry' ? (
          <DataTable rows={rows} onChange={onChange} onAdd={onAdd} onDelete={onDelete} onClear={onClear} />
        ) : view === 'dash' ? (
          <Dashboard rows={rows} />
        ) : (
          <ProductTab rows={rows} />
        )}
      </div>
      <Toast msg={toast} />
    </>
  );
}

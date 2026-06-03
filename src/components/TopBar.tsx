import { useRef } from 'react';
import type { View } from '../types';

interface Props {
  view: View;
  onView: (v: View) => void;
  onImport: (file: File) => void;
  onExport: () => void;
  onTemplate: () => void;
  persistent: boolean;
}

export default function TopBar({ view, onView, onImport, onExport, onTemplate, persistent }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  return (
    <div className="topbar">
      <div className="brand">
        <div className="logo">D</div>
        <div>
          <h1>E-Commerce Hub</h1>
          <div className="s">Tomax Holding · Deli Rice</div>
        </div>
      </div>

      <div className="tabs">
        <button className={'tab' + (view === 'entry' ? ' active' : '')} onClick={() => onView('entry')}>Nhập liệu</button>
        <button className={'tab' + (view === 'dash' ? ' active' : '')} onClick={() => onView('dash')}>Tổng quan</button>
        <button className={'tab' + (view === 'products' ? ' active' : '')} onClick={() => onView('products')}>Sản phẩm</button>
      </div>

      <span className={'save-pill' + (persistent ? '' : ' warn')}>
        <span className="dot" />
        {persistent ? 'Tự lưu' : 'Lưu tạm — nhớ Export'}
      </span>

      <button className="btn" onClick={onTemplate}>⬇ Template</button>
      <button className="btn" onClick={() => fileRef.current?.click()}>Import Excel</button>
      <button className="btn primary" onClick={onExport}>Export Excel</button>
      <input
        ref={fileRef}
        type="file"
        accept=".xlsx,.xls"
        hidden
        onChange={(e) => {
          if (e.target.files?.[0]) onImport(e.target.files[0]);
          e.target.value = '';
        }}
      />
    </div>
  );
}

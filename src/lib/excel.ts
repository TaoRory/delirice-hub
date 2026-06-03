import * as XLSX from 'xlsx';
import type { OrderRow } from '../types';
import { FIELDS, FIELD_KEYS, emptyRow } from '../data/fields';
import { calcRow } from './calc';

const LABELS = FIELDS.map((f) => f.label);

/** Xuất dữ liệu hiện tại ra Excel (cùng format template: 2 dòng header + cột tính). */
export function exportExcel(rows: OrderRow[]): void {
  const head1 = [...LABELS, 'Doanh thu dòng', 'Giá vốn dòng', 'LN gộp dòng'];
  const head2 = [...FIELD_KEYS, 'line_revenue', 'line_cogs', 'line_gross_profit'];
  const body = rows.map((o) => {
    const c = calcRow(o);
    return [...FIELD_KEYS.map((k) => o[k] ?? ''), c.rev, c.cogs, c.gp];
  });
  writeBook([head1, head2, ...body], 'DeliRice_DonHang.xlsx');
}

/** Tải file template TRỐNG (đúng cấu trúc để import lại không lỗi). */
export function downloadTemplate(): void {
  const head1 = [...LABELS];
  const head2 = [...FIELD_KEYS];
  const example = FIELD_KEYS.map((k) => (emptyRow() as unknown as Record<string, string>)[k]);
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet([head1, head2, example]);
  XLSX.utils.book_append_sheet(wb, ws, 'DonHang');

  const guide = [
    ['Cột', 'Trường', 'Bắt buộc', 'Ghi chú'],
    ['Mã đơn', 'order_id', 'Bắt buộc', '1 đơn nhiều SP dùng chung 1 mã'],
    ['Ngày đặt', 'order_date', 'Bắt buộc', 'Định dạng YYYY-MM-DD'],
    ['Mã KH', 'customer_id', 'BẮT BUỘC', 'Thiếu thì không phân tích khách hàng được'],
    ['Kênh', 'channel', 'Bắt buộc', 'Shopee / TikTok Shop / Website / Zalo OA'],
    ['Giá vốn', 'unit_cost', 'BẮT BUỘC', 'Thiếu thì không tính được lợi nhuận'],
    ['Trạng thái', 'order_status', 'Bắt buộc', 'Hoàn thành / Đã hủy / Hoàn trả'],
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(guide), 'HuongDan');
  XLSX.writeFile(wb, 'DeliRice_Template.xlsx');
}

/** Đọc file Excel -> mảng OrderRow. Tự nhận diện header 2 dòng hoặc 1 dòng. */
export function importExcel(file: File): Promise<OrderRow[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const wb = XLSX.read(e.target!.result, { type: 'array', cellDates: false });
        const sheet = wb.Sheets['DonHang'] || wb.Sheets[wb.SheetNames[0]];
        const aoa = XLSX.utils.sheet_to_json<string[]>(sheet, {
          header: 1, defval: '', raw: false,
        });

        // tìm dòng chứa field key 'order_id'
        let keyRow = -1;
        for (let r = 0; r < Math.min(3, aoa.length); r++) {
          if ((aoa[r] || []).map((x) => String(x).trim()).includes('order_id')) {
            keyRow = r;
            break;
          }
        }
        const colMap: Record<string, number> = {};
        let dataStart: number;
        if (keyRow >= 0) {
          const hdr = aoa[keyRow].map((x) => String(x).trim());
          FIELD_KEYS.forEach((k) => (colMap[k] = hdr.indexOf(k)));
          dataStart = keyRow + 1;
        } else {
          FIELD_KEYS.forEach((k, i) => (colMap[k] = i));
          dataStart = 1;
        }

        const out: OrderRow[] = [];
        for (let r = dataStart; r < aoa.length; r++) {
          const row = aoa[r];
          if (!row || !String(row[colMap.order_id] ?? '').trim()) continue;
          const o = {} as Record<string, string>;
          FIELD_KEYS.forEach((k) => {
            o[k] = colMap[k] >= 0 ? String(row[colMap[k]] ?? '') : '';
          });
          out.push(o as unknown as OrderRow);
        }
        resolve(out);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(new Error('Không đọc được file'));
    reader.readAsArrayBuffer(file);
  });
}

function writeBook(aoa: (string | number)[][], filename: string): void {
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  XLSX.utils.book_append_sheet(wb, ws, 'DonHang');
  XLSX.writeFile(wb, filename);
}

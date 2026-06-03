import type { OrderRow } from '../types';

export type FieldType = 'text' | 'date' | 'number' | 'select';

export interface FieldDef {
  key: keyof OrderRow;
  label: string; // nhãn tiếng Việt (dòng header 1 của Excel)
  type: FieldType;
  cls: string; // class chiều rộng cột
  options?: string[];
}

/**
 * NGUỒN SỰ THẬT DUY NHẤT cho cấu trúc dữ liệu.
 * Thêm / bớt / đổi cột chỉ cần sửa ở đây — bảng nhập liệu,
 * template Excel, import và export đều đọc từ mảng này.
 */
export const FIELDS: FieldDef[] = [
  { key: 'order_id', label: 'Mã đơn', type: 'text', cls: 'w-id' },
  { key: 'order_date', label: 'Ngày đặt', type: 'date', cls: 'w-date' },
  { key: 'customer_id', label: 'Mã KH', type: 'text', cls: 'w-cust' },
  { key: 'channel', label: 'Kênh', type: 'select', cls: 'w-sel', options: ['Shopee', 'TikTok Shop', 'Website', 'Zalo OA'] },
  { key: 'sku', label: 'SKU', type: 'text', cls: 'w-sku' },
  { key: 'product_name', label: 'Tên sản phẩm', type: 'text', cls: 'w-name' },
  { key: 'product_type', label: 'Loại', type: 'select', cls: 'w-sel', options: ['Chính', 'Kèm'] },
  { key: 'quantity', label: 'SL', type: 'number', cls: 'w-num' },
  { key: 'unit_price', label: 'Đơn giá', type: 'number', cls: 'w-num' },
  { key: 'unit_cost', label: 'Giá vốn', type: 'number', cls: 'w-num' },
  { key: 'discount', label: 'Giảm giá', type: 'number', cls: 'w-num' },
  { key: 'order_status', label: 'Trạng thái', type: 'select', cls: 'w-sel', options: ['Hoàn thành', 'Đã hủy', 'Hoàn trả'] },
  { key: 'cancel_return_date', label: 'Ngày hủy/hoàn', type: 'date', cls: 'w-date' },
];

export const FIELD_KEYS = FIELDS.map((f) => f.key);

export const COMPUTED = [
  { key: 'line_revenue', label: 'Doanh thu dòng' },
  { key: 'line_cogs', label: 'Giá vốn dòng' },
  { key: 'line_gross_profit', label: 'LN gộp dòng' },
] as const;

export function emptyRow(): OrderRow {
  const today = new Date().toISOString().slice(0, 10);
  return {
    order_id: '',
    order_date: today,
    customer_id: '',
    channel: 'Shopee',
    sku: '',
    product_name: '',
    product_type: 'Chính',
    quantity: '1',
    unit_price: '0',
    unit_cost: '0',
    discount: '0',
    order_status: 'Hoàn thành',
    cancel_return_date: '',
  };
}

import type { OrderRow } from '../types';

/**
 * Lớp trừu tượng cho NGUỒN DỮ LIỆU.
 * Hiện tại lưu ở localStorage (chạy 100% phía trình duyệt).
 *
 * KHI MUỐN GẮN BACKEND / API SAU NÀY:
 *   chỉ cần viết một class mới implement DataSource (ví dụ SupabaseDataSource
 *   hoặc ApiDataSource gọi tới n8n / Shopee API), rồi đổi dòng `dataSource = ...`
 *   ở cuối file. Toàn bộ phần còn lại của app KHÔNG phải sửa.
 */
export interface DataSource {
  load(): Promise<OrderRow[]>;
  save(rows: OrderRow[]): Promise<void>;
}

const STORAGE_KEY = 'delirice:orders';

export class LocalStorageDataSource implements DataSource {
  async load(): Promise<OrderRow[]> {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as OrderRow[]) : [];
    } catch {
      return [];
    }
  }
  async save(rows: OrderRow[]): Promise<void> {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
    } catch {
      /* hết dung lượng / chế độ riêng tư — bỏ qua, Export Excel để giữ data */
    }
  }
}

/*
// VÍ DỤ backend tương lai (Supabase) — bỏ comment & cài @supabase/supabase-js:
//
// import { createClient } from '@supabase/supabase-js';
// const supabase = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY);
// export class SupabaseDataSource implements DataSource {
//   async load() {
//     const { data } = await supabase.from('orders').select('*');
//     return (data ?? []) as OrderRow[];
//   }
//   async save(rows: OrderRow[]) {
//     await supabase.from('orders').upsert(rows);
//   }
// }
*/

// Đổi 1 dòng dưới đây khi chuyển sang backend:
export const dataSource: DataSource = new LocalStorageDataSource();

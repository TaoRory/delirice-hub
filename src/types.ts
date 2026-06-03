/** Một dòng = 1 sản phẩm (SKU) trong 1 đơn hàng. */
export interface OrderRow {
  order_id: string;
  order_date: string; // YYYY-MM-DD
  customer_id: string;
  channel: string; // Shopee | TikTok Shop | Website | Zalo OA
  sku: string;
  product_name: string;
  product_type: string; // Chính | Kèm
  quantity: string;
  unit_price: string;
  unit_cost: string;
  discount: string;
  order_status: string; // Hoàn thành | Đã hủy | Hoàn trả
  cancel_return_date: string;
}

export type View = 'entry' | 'dash' | 'products';

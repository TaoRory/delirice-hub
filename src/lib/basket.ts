import type { OrderRow } from '../types';
import { num } from './format';

export interface ProductStat {
  sku: string;
  name: string;
  type: string;
  units: number;
  revenue: number;
  gp: number;
  margin: number;      // %
  returnRate: number;  // % đơn Hoàn trả / (Hoàn thành + Hoàn trả)
  orderCount: number;  // số đơn Hoàn thành chứa SKU này
}

export interface BasketPair {
  skuA: string; nameA: string;
  skuB: string; nameB: string;
  support: number;     // % đơn chứa cả A lẫn B
  confidence: number;  // % đơn có A mà cũng có B
  lift: number;        // confidence / P(B) — > 1 nghĩa là mối liên hệ thực sự
}

export function calcProductStats(rows: OrderRow[]): ProductStat[] {
  const map: Record<string, {
    name: string; type: string;
    units: number; revenue: number; cogs: number;
    doneOrders: Set<string>; returnOrders: Set<string>;
  }> = {};

  for (const o of rows) {
    if (!o.sku) continue;
    if (!map[o.sku]) {
      map[o.sku] = {
        name: o.product_name, type: o.product_type,
        units: 0, revenue: 0, cogs: 0,
        doneOrders: new Set(), returnOrders: new Set(),
      };
    }
    const s = map[o.sku];
    if (o.order_status === 'Hoàn thành') {
      const qty = num(o.quantity);
      s.units += qty;
      s.revenue += qty * num(o.unit_price) - num(o.discount);
      s.cogs += qty * num(o.unit_cost);
      s.doneOrders.add(o.order_id);
    } else if (o.order_status === 'Hoàn trả') {
      s.returnOrders.add(o.order_id);
    }
  }

  return Object.entries(map)
    .map(([sku, s]) => {
      const gp = s.revenue - s.cogs;
      const total = s.doneOrders.size + s.returnOrders.size;
      return {
        sku, name: s.name, type: s.type,
        units: s.units, revenue: s.revenue, gp,
        margin: s.revenue ? (gp / s.revenue) * 100 : 0,
        returnRate: total ? (s.returnOrders.size / total) * 100 : 0,
        orderCount: s.doneOrders.size,
      };
    })
    .sort((a, b) => b.revenue - a.revenue);
}

export function calcBasketPairs(rows: OrderRow[]): BasketPair[] {
  // Gom SKU theo order_id, chỉ đơn Hoàn thành
  const orderSkus: Record<string, Set<string>> = {};
  const skuNames: Record<string, string> = {};

  for (const o of rows) {
    if (o.order_status !== 'Hoàn thành' || !o.sku) continue;
    if (!orderSkus[o.order_id]) orderSkus[o.order_id] = new Set();
    orderSkus[o.order_id].add(o.sku);
    skuNames[o.sku] = o.product_name;
  }

  const allOrders = Object.values(orderSkus);
  const N = allOrders.length;
  if (N < 2) return [];

  // Đếm số đơn chứa mỗi SKU
  const skuCount: Record<string, number> = {};
  for (const set of allOrders) {
    for (const sku of set) skuCount[sku] = (skuCount[sku] || 0) + 1;
  }

  // Đếm số đơn chứa từng cặp (A, B) — chỉ đơn có >= 2 SKU
  const pairCount: Record<string, number> = {};
  for (const set of allOrders) {
    if (set.size < 2) continue;
    const arr = Array.from(set).sort();
    for (let i = 0; i < arr.length; i++) {
      for (let j = i + 1; j < arr.length; j++) {
        const key = arr[i] + '\x00' + arr[j];
        pairCount[key] = (pairCount[key] || 0) + 1;
      }
    }
  }

  return Object.entries(pairCount)
    .map(([key, count]) => {
      const [skuA, skuB] = key.split('\x00');
      const confAB = count / (skuCount[skuA] || 1);
      return {
        skuA, nameA: skuNames[skuA] || skuA,
        skuB, nameB: skuNames[skuB] || skuB,
        support: (count / N) * 100,
        confidence: confAB * 100,
        lift: confAB / ((skuCount[skuB] || 1) / N),
      };
    })
    .sort((a, b) => b.lift - a.lift)
    .slice(0, 20);
}

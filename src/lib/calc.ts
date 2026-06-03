import type { OrderRow } from '../types';
import { num } from './format';

export interface LineCalc {
  rev: number;
  cogs: number;
  gp: number;
}

export function calcRow(o: OrderRow): LineCalc {
  const rev = num(o.quantity) * num(o.unit_price) - num(o.discount);
  const cogs = num(o.quantity) * num(o.unit_cost);
  return { rev, cogs, gp: rev - cogs };
}

export interface Aggregate {
  months: string[];
  rev: number[];
  gp: number[];
  units: number[];
  orders: number[];
  aov: number[];
  margin: number[];
  channels: string[];
  channelUnits: Record<string, Record<string, number>>;
  totRev: number;
  totGp: number;
  totOrders: number;
  totUnits: number;
  avgMargin: number;
  aovTotal: number;
  nDone: number;
}

const CHANNELS = ['Shopee', 'TikTok Shop', 'Website', 'Zalo OA'];

/** Gom dữ liệu theo tháng — chỉ tính đơn "Hoàn thành". */
export function aggregate(rows: OrderRow[]): Aggregate {
  const done = rows.filter(
    (o) => String(o.order_status).trim() === 'Hoàn thành' && o.order_date
  );
  type M = { rev: number; gp: number; units: number; orders: Set<string> };
  const byMonth: Record<string, M> = {};
  const channelUnits: Record<string, Record<string, number>> = {};
  CHANNELS.forEach((c) => (channelUnits[c] = {}));

  for (const o of done) {
    const m = String(o.order_date).slice(0, 7);
    if (!/^\d{4}-\d{2}$/.test(m)) continue;
    const c = calcRow(o);
    if (!byMonth[m]) byMonth[m] = { rev: 0, gp: 0, units: 0, orders: new Set() };
    byMonth[m].rev += c.rev;
    byMonth[m].gp += c.gp;
    byMonth[m].units += num(o.quantity);
    byMonth[m].orders.add(o.order_id);
    if (CHANNELS.includes(o.channel)) {
      channelUnits[o.channel][m] = (channelUnits[o.channel][m] || 0) + num(o.quantity);
    }
  }

  const months = Object.keys(byMonth).sort();
  const rev = months.map((m) => byMonth[m].rev);
  const gp = months.map((m) => byMonth[m].gp);
  const units = months.map((m) => byMonth[m].units);
  const orders = months.map((m) => byMonth[m].orders.size);
  const aov = months.map((_, i) => (orders[i] ? rev[i] / orders[i] : 0));
  const margin = months.map((_, i) => (rev[i] ? (gp[i] / rev[i]) * 100 : 0));
  const totRev = rev.reduce((a, b) => a + b, 0);
  const totGp = gp.reduce((a, b) => a + b, 0);
  const totOrders = orders.reduce((a, b) => a + b, 0);
  const totUnits = units.reduce((a, b) => a + b, 0);

  return {
    months, rev, gp, units, orders, aov, margin,
    channels: CHANNELS, channelUnits,
    totRev, totGp, totOrders, totUnits,
    avgMargin: totRev ? (totGp / totRev) * 100 : 0,
    aovTotal: totOrders ? totRev / totOrders : 0,
    nDone: done.length,
  };
}

export function deltaPct(arr: number[]): { v: number; up: boolean } {
  if (arr.length < 2) return { v: 0, up: true };
  const a = arr[arr.length - 2];
  const b = arr[arr.length - 1];
  const d = a ? ((b - a) / a) * 100 : 0;
  return { v: d, up: d >= 0 };
}

# Deli Rice · E-Commerce Hub

Web app nhập liệu đơn hàng + dashboard hiệu suất bán hàng cho **Tomax Holding (Deli Rice)**.
Stack: **Vite + React + TypeScript**. Biểu đồ dùng **Recharts**, đọc/ghi Excel dùng **SheetJS (xlsx)**.

## Chạy thử

```bash
npm install
npm run dev      # mở http://localhost:5173
```

Build production:

```bash
npm run build    # ra thư mục dist/
npm run preview
```

## Dữ liệu được lưu ở đâu?

Hiện tại lưu trong **localStorage của trình duyệt** (key `delirice:orders`) — chạy hoàn toàn
phía client, không cần server. Lần đầu mở app trống sẽ tự nạp 200 dòng dữ liệu mẫu (`src/data/seed.ts`).
Dùng **Export Excel** để sao lưu / chia sẻ; dùng **⬇ Template** để tải file mẫu trống đúng cấu trúc trước khi nhập.

> localStorage chỉ nằm trên 1 trình duyệt/máy. Muốn nhiều người dùng chung & lưu vĩnh viễn
> thì gắn backend (xem phần dưới).

## Cấu trúc thư mục

```
src/
  main.tsx                Điểm khởi động React
  App.tsx                 State trung tâm + điều phối (load/save/import/export)
  types.ts                Kiểu dữ liệu OrderRow
  data/
    fields.ts             ★ NGUỒN SỰ THẬT: định nghĩa cột (bảng, template, import/export đều đọc đây)
    seed.ts               200 dòng dữ liệu mẫu
    DataSource.ts         ★ LỚP LƯU TRỮ: đổi localStorage <-> backend tại đây
  lib/
    calc.ts               Tính tiền từng dòng + gom dữ liệu theo tháng (aggregate)
    excel.ts              import / export / downloadTemplate
    format.ts             Định dạng số kiểu Việt Nam, nhãn tháng
  components/
    TopBar.tsx            Thanh trên: tab + nút Template/Import/Export
    DataTable.tsx         Bảng nhập liệu giống Excel
    Dashboard.tsx         Tab 1 — KPI + biểu đồ
    KpiCard.tsx           Thẻ KPI + sparkline
    Sparkline.tsx         Mini-line SVG
    TrendChart.tsx        Biểu đồ doanh thu & lợi nhuận gộp
    ChannelChart.tsx      Biểu đồ cột chồng theo kênh
    Toast.tsx             Thông báo nhỏ
  styles/global.css       Toàn bộ CSS + biến màu (theme xanh lá / vàng gạo)
```

## Hai chỗ quan trọng khi mở rộng

1. **Thêm / bớt cột dữ liệu** → sửa duy nhất `src/data/fields.ts`.
   Bảng nhập liệu, template Excel, import và export đều tự cập nhật theo.

2. **Gắn backend / kéo data tự động** → sửa duy nhất `src/data/DataSource.ts`.
   Viết một class mới implement interface `DataSource` (ví dụ `SupabaseDataSource`
   hoặc `ApiDataSource` gọi n8n / Shopee API), rồi đổi dòng `export const dataSource = ...`.
   Phần còn lại của app không phải sửa.

   > Lưu ý: gọi API sàn (Shopee/TikTok) phải đặt ở **backend** (Supabase Edge Function / n8n / server),
   > không gọi trực tiếp từ trình duyệt vì vướng CORS và lộ API key.

## Lộ trình các tab tiếp theo

- **Tab 2 — Sản phẩm**: tỉ trọng SP, phân tích giỏ hàng (Support/Confidence/Lift), tỉ lệ hoàn đơn.
  Phần Lift/Confidence nên tính trong `lib/` rồi hiển thị.
- **Tab 3 — Traffic & CVR**: cần GA4 → mở khoá thẻ "Tỉ lệ chuyển đổi".
- **Tab 4 — Khách hàng**: cohort retention, khoảng cách lần mua, Sankey dịch chuyển sản phẩm.

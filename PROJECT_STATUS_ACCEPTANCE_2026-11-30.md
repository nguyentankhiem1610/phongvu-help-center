# Trạng thái nghiệm thu mã nguồn

**Ngày cập nhật:** 09/12/2026
**Phạm vi:** kiểm tra mã nguồn cục bộ trong repository; chưa áp dụng thay đổi lên Supabase.

## Kết quả kiểm tra

| Lệnh | Kết quả |
|---|---|
| `npm install` | Thành công; dependencies đã ở trạng thái up to date. |
| `npm test` | Đạt: 22 test, 22 pass, 0 fail; gồm 4 file test. |
| `npm run build` | Thành công; Vite chuyển đổi 2.157 modules. Chunk JavaScript lớn nhất là 673,50 kB sau minify (189,27 kB gzip), vượt ngưỡng cảnh báo 500 kB. |
| `npx oxlint` | Exit code 0; 0 errors, 19 warnings trên mã nguồn. |

## Cập nhật trong lần này

- Các trang đăng nhập, đăng ký và đặt lại mật khẩu chuyển lỗi Supabase Auth phổ biến sang thông báo tiếng Việt.
- RPC lưu báo giá được cập nhật trong `supabase/12_quote_validation_and_messages.sql`. Schema hiện có `repair_order_details.component_id`; báo giá gắn ID linh kiện hoạt động sẽ lấy đơn giá từ `public.components`. Các dòng nhập thủ công không gắn linh kiện vẫn dùng đơn giá được gửi lên. Thông báo timeline hiển thị tổng tiền không có phần thập phân.
- Trình sửa báo giá chặn tên trống, số lượng ngoài 1–100, đơn giá trống hoặc âm. Tra cứu lịch hẹn xóa kết quả cũ khi dữ liệu mới không hợp lệ.
- Trục số biểu đồ báo cáo được chuyển sang bên trái các cột.
- README và hướng dẫn Supabase đã liệt kê đủ SQL bước 01–12.

## Giới hạn và việc còn lại

- Bộ test chạy cục bộ; chưa xác minh RPC, RLS và dữ liệu trên Supabase. Nhóm cần chạy bước 12 trên staging/dev sau các bước 01–11, rồi kiểm tra báo giá, đơn giá linh kiện lưu trong chi tiết và thông báo timeline.
- Dòng nhập tay không có `component_id` vẫn cho phép KTV gửi đơn giá tự nhập, theo luồng hiện có.
- Build vẫn có cảnh báo chunk JavaScript lớn hơn 500 kB; Oxlint còn 19 cảnh báo và không có lỗi.

# Supabase Backend Setup

## Thứ tự chạy SQL trên Supabase SQL Editor

Mở **SQL Editor** trong Supabase Dashboard, copy nội dung từng file và chạy **theo đúng thứ tự**:

| Bước | File | Mô tả | Khi nào chạy |
|------|------|-------|--------------|
| 1 | `01_schema.sql` | Tạo tất cả bảng dữ liệu | Lần đầu setup |
| 2 | `02_roles_and_policies.sql` | Triggers, functions, grants, RLS policies | Ngay sau bước 1 |
| 3 | `03_storage.sql` | Tạo bucket ảnh linh kiện | Ngay sau bước 2 |
| 4 | `04_seed.sql` | Dữ liệu mẫu (dịch vụ, laptop, linh kiện, booking) | Ngay sau bước 3 |
| 5 | `05_bootstrap_admin.sql` | Nâng tài khoản đầu tiên thành Admin | Sau khi đăng ký tài khoản trên app |
| 6 | `06_seed_customers.sql` | *(Tùy chọn)* Tạo dữ liệu demo cho KTV + khách hàng | Sau khi đăng ký đủ 6 tài khoản mẫu |
| 7 | `07_admin_create_repair_order.sql` | RPC tiếp nhận lịch hẹn, giao KTV và ghi lịch sử | Sau bước 2; chạy một lần trên dự án hiện có |
| 8 | `08_technician_quotes_and_progress.sql` | RPC cập nhật tiến độ, lưu báo giá và duyệt báo giá | Sau bước 2; chạy một lần trên dự án hiện có |
| 9 | `09_catalog_image_storage.sql` | Bucket lưu ảnh laptop hiển thị trên trang chủ | Sau bước 2; chạy một lần trên dự án hiện có |
| 10 | `10_booking_phone_lookup.sql` | RPC tra cứu lịch hẹn theo số điện thoại có kiểm tra quyền | Sau bước 2; chạy một lần trên dự án hiện có |
| 11 | `11_booking_future_schedule.sql` | Trigger chặn khách đặt lịch ở thời điểm quá khứ | Sau bước 2; chạy một lần trên dự án hiện có |
| 12 | `12_quote_validation_and_messages.sql` | Kiểm tra hạng mục báo giá, tra giá linh kiện từ danh mục và định dạng thông báo tiền | Sau bước 8; chạy một lần trên dự án hiện có |
| 13 | `13_seed_more_catalog.sql` | Bổ sung dịch vụ sửa chữa và 14 linh kiện/vật tư vào danh mục | Sau bước 4; chạy một lần trên dự án hiện có |
| 14 | `14_customer_reject_quote_and_pickup.sql` | Cho phép khách từ chối báo giá kèm lịch hẹn lấy máy và KTV xác nhận trả máy | Sau bước 8 & 12; chạy một lần trên dự án hiện có |

## Hướng dẫn chi tiết

### Bước 1–4: Setup cơ bản
Chạy lần lượt 4 file đầu tiên. Tất cả đều an toàn khi chạy lại (idempotent).

### Bước 5: Tạo Admin đầu tiên
1. Đăng ký tài khoản trên app (ví dụ: `admin@gmail.com`)
2. Mở `05_bootstrap_admin.sql`, **đổi email** ở dòng `WHERE lower(email) = lower('admin@gmail.com')` thành email bạn đã đăng ký
3. Chạy script → tài khoản được nâng thành `admin`
4. **Sign out** rồi sign in lại trên app để role mới được load

### Bước 6: Dữ liệu demo (tùy chọn)
Cần đăng ký trước 6 tài khoản trên app:
- 2 kỹ thuật viên: `technical1@gmail.com`, `techinal2@gmail.com`
- 4 khách hàng: `quocbao@gmail.com`, `minhanh@gmail.com`, `thuha@gmail.com`, `giahan@gmail.com`

Sau đó chạy `06_seed_customers.sql` để tạo booking và phiếu sửa chữa mẫu.

### Bước 7: Bật luồng tiếp nhận và phân công
Chạy `07_admin_create_repair_order.sql` sau khi đã tạo schema và chính sách RLS. Trên trang **Quản lý lịch hẹn**, quản trị viên chọn một kỹ thuật viên đang hoạt động rồi bấm **Tiếp nhận & giao việc**. Database sẽ tạo phiếu sửa chữa, gắn khách hàng và kỹ thuật viên, chuyển lịch sang `in_progress`, đồng thời ghi sự kiện để khách hàng có thể xem lịch sử.

Nếu dự án đã cài các SQL bước 1–6, chỉ cần chạy file bước 7 để bổ sung RPC; không cần chạy lại seed.

### Bước 8: Bật báo giá và cập nhật tiến độ
Chạy `08_technician_quotes_and_progress.sql`. KTV mở công việc để bắt đầu kiểm tra, lập báo giá và cập nhật hoàn tất/bàn giao. Khách hàng xem báo giá trong trang tra cứu lịch hẹn và duyệt trước khi trạng thái chuyển sang đang sửa chữa. Các cập nhật này ghi lịch sử trong cùng transaction; client không được sửa trực tiếp dòng báo giá hay trạng thái phiếu.

Nếu đã chạy file bước 7, chỉ cần chạy file bước 8. Nếu chưa, chạy lần lượt bước 7 rồi bước 8. Chạy lại file bước 8 được; các quyền cập nhật trực tiếp bị thu hồi để buộc thao tác qua RPC có kiểm tra vai trò.

### Bước 9: Bật quản lý ảnh laptop trang chủ
Chạy `09_catalog_image_storage.sql` sau bước 2. Admin mở mục **Ảnh laptop** để thêm mẫu laptop hoặc cập nhật ảnh cho mẫu đã có. Có thể upload JPEG/PNG/WebP tối đa 5 MB hoặc nhập URL ảnh; ảnh upload lưu tại bucket `catalog-images` và URL được lưu vào `popular_laptops.image_url`.

Nếu dự án đã cài các SQL cơ sở, chỉ cần chạy bước 9 một lần để bật upload ảnh; trường `image_url` và `image_source_url` đã có trong schema hiện tại.

### Bước 10: Tra cứu lịch hẹn bằng số điện thoại
Chạy `10_booking_phone_lookup.sql`. Trang **Tra cứu tiến độ** nhận mã lịch hẹn hoặc số điện thoại; nếu số điện thoại khớp nhiều lịch thì người dùng chọn lịch cần xem. RPC chỉ trả các lịch mà role hiện tại được phép xem (khách xem lịch của mình, KTV xem lịch đã được giao, admin xem tất cả).

### Bước 11: Chặn tạo lịch hẹn ở thời điểm quá khứ
Chạy `11_booking_future_schedule.sql`. Tạo trigger `BEFORE INSERT` trên `public.bookings` để từ chối yêu cầu đặt lịch mới từ khách hàng có `scheduled_at <= now()`, bảo đảm thống nhất giữa giao diện và máy chủ mà không ảnh hưởng dữ liệu mẫu lịch sử hay thao tác cập nhật trạng thái đơn cũ.

### Bước 12: Kiểm tra báo giá và định dạng thông báo
Chạy `12_quote_validation_and_messages.sql` sau bước 8. RPC từ chối tên hạng mục trống, số lượng không hợp lệ và đơn giá âm. Với dòng báo giá có `component_id` hợp lệ, máy chủ lấy đơn giá hiện tại từ `public.components`; dòng nhập thủ công không gắn linh kiện vẫn dùng đơn giá được gửi lên. Thông báo timeline hiển thị tổng tiền theo định dạng Việt Nam, không có phần thập phân. Script chỉ thay RPC lưu báo giá và có thể chạy lại.

### Bước 13: Bổ sung thêm dịch vụ và linh kiện vào danh mục
Chạy `13_seed_more_catalog.sql` để thêm 4 dịch vụ sửa chữa (thay pin, màn hình, bàn phím, sửa mainboard) và 14 linh kiện/vật tư thuộc đủ 4 danh mục (`Lưu trữ`, `Bộ nhớ`, `Linh kiện`, `Bảo dưỡng`) kèm đơn giá, tồn kho và bảo hành. Script dùng `ON CONFLICT (code) DO UPDATE` nên an toàn khi chạy lại trên dự án hiện có.

### Bước 14: Khách từ chối sửa chữa và hẹn lịch lấy lại máy
Chạy `14_customer_reject_quote_and_pickup.sql`. Bổ sung cột `pickup_scheduled_at`, trạng thái `rejected` cho `repair_orders`, hàm RPC `customer_reject_repair_quote` và cập nhật `technician_update_repair_status` để KTV có thể bấm xác nhận trả máy (`rejected` → `delivered`).

## Lưu ý quan trọng

- **Không dùng `sb_secret_...`** trong frontend. Chỉ dùng `sb_publishable_...`
- Tài khoản mới đăng ký luôn có role = `customer`. Admin đầu tiên phải bootstrap qua SQL Editor
- Sau khi có admin, việc đổi role được thực hiện qua giao diện app (Tài khoản & phân quyền)
- Nếu đã có admin, **không chạy lại** `05_bootstrap_admin.sql`


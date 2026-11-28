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

## Lưu ý quan trọng

- **Không dùng `sb_secret_...`** trong frontend. Chỉ dùng `sb_publishable_...`
- Tài khoản mới đăng ký luôn có role = `customer`. Admin đầu tiên phải bootstrap qua SQL Editor
- Sau khi có admin, việc đổi role được thực hiện qua giao diện app (Tài khoản & phân quyền)
- Nếu đã có admin, **không chạy lại** `05_bootstrap_admin.sql`


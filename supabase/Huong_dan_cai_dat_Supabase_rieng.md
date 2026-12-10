# HƯỚNG DẪN CÀI ĐẶT DỰ ÁN VỚI PROJECT SUPABASE & API KEY RIÊNG

**Dự án:** Hệ thống Đặt lịch Sửa chữa và Quản lý Dịch vụ Bảo trì Laptop – Phong Vũ Help Center  
**Đối tượng áp dụng:** Người tiếp nhận, Giảng viên hoặc nhà phát triển muốn dựng mới hoàn toàn hệ thống trên **tài khoản Supabase và khóa API riêng của mình** (không dùng chung CSDL demo của Nhóm 05).

---

## 1. YÊU CẦU MÔI TRƯỜNG

- **Node.js:** Phiên bản `^20.19.0` hoặc `>= 22.12.0` (kiểm tra bằng `node -v`)
- **npm:** Phiên bản `>= 10`
- **Git**
- Một tài khoản miễn phí trên **[Supabase](https://supabase.com)**

### Tải mã nguồn và cài đặt thư viện

```bash
git clone https://github.com/nguyentankhiem1610/phongvu-help-center
cd phongvu-help-center
npm ci
```

---

## 2. TẠO PROJECT SUPABASE MỚI & LẤY KHÓA API RIÊNG

1. Đăng nhập vào **[Supabase Dashboard](https://supabase.com/dashboard)** → nhấn **New project**.
2. Điền tên project (ví dụ: `phongvu-help-center`), đặt mật khẩu Database, chọn khu vực gần nhất (**Southeast Asia – Singapore**) rồi nhấn **Create new project** và chờ khoảng 1–2 phút để khởi tạo xong.
3. Lấy thông tin kết nối:
   - Vào **Project Settings** (biểu tượng bánh răng góc trái dưới) → chọn mục **Data API** / **API Keys**.
   - Sao chép **Project URL** (dạng `https://xxxxxxxxxxxx.supabase.co`).
   - Tại tab **API Keys**, sao chép **Publishable key** (có tiền tố `sb_publishable_...`).

> ⚠️ **Cảnh báo quan trọng:**  
> Chỉ sử dụng **Publishable key (`sb_publishable_...`)** cho ứng dụng Frontend.  
> Tuyệt đối **KHÔNG** dùng **Secret key (`sb_secret_...`)** — trình duyệt sẽ chặn ngay với lỗi `Forbidden use of secret API key in browser` để bảo vệ cơ sở dữ liệu.

4. Tại thư mục gốc của dự án trên máy tính, sao chép file mẫu `.env.example` thành `.env.local`:

```bash
cp .env.example .env.local
```

5. Mở `.env.local` và dán 2 thông số của bạn vào:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

---

## 3. CẤU HÌNH AUTHENTICATION TRÊN SUPABASE DASHBOARD

Để đăng ký tài khoản thử nghiệm nhanh và sử dụng được chức năng **Quên mật khẩu**:

1. **Tắt xác nhận email khi chạy thử nghiệm (Khuyên dùng cho môi trường dev/demo):**
   - Trên Supabase Dashboard, vào **Authentication → Providers → Email**.
   - Tắt công tắc **Confirm email** → nhấn **Save**.  
   *(Nhờ bước này, bạn có thể đăng ký các email mẫu như `admin@gmail.com` và đăng nhập ngay lập tức mà không cần mở hộp thư xác nhận).*

2. **Khai báo đường dẫn đặt lại mật khẩu:**
   - Vào **Authentication → URL Configuration**.
   - Đặt **Site URL:** `http://localhost:5173`
   - Tại mục **Redirect URLs**, nhấn **Add URL** và thêm:
     - `http://localhost:5173/reset-password`
     - *(Nếu bạn deploy lên Vercel riêng, thêm cả `https://<ten-app-cua-ban>.vercel.app/reset-password`)*.

---

## 4. CHẠY CÁC SCRIPT SQL KHỞI TẠO CƠ SỞ DỮ LIỆU (Đợt 1)

Mở **SQL Editor → New query** trên Supabase Dashboard. Copy toàn bộ nội dung từng file trong thư mục `supabase/` của dự án và bấm **Run** **theo đúng thứ tự dưới đây**:

> 💡 **Lưu ý thứ tự:** Tạm thời **BỎ QUA Bước `05` và `06`** ở đợt này (vì 2 file đó yêu cầu bạn đã đăng ký tài khoản trên giao diện web trước).

| Thứ tự chạy | Tệp SQL trong thư mục `supabase/` | Tác dụng |
| :---: | :--- | :--- |
| **1** | `01_schema.sql` | Tạo toàn bộ 10 bảng dữ liệu và ràng buộc toàn vẹn. |
| **2** | `02_roles_and_policies.sql` | Tạo trigger tự động sinh hồ sơ `public.users` khi đăng ký Auth, hàm phân quyền và chính sách bảo mật RLS. |
| **3** | `03_storage.sql` | Tạo kho ảnh linh kiện (`component-images`, tối đa 5 MB). |
| **4** | `04_seed.sql` | Nạp sẵn 8 dịch vụ sửa chữa, 5 dòng laptop, 7 lỗi thường gặp, 19 linh kiện/vật tư và 4 lịch hẹn mẫu cơ bản. |
| **5** | `07_admin_create_repair_order.sql` | Cài đặt hàm RPC tiếp nhận lịch hẹn và phân công KTV. |
| **6** | `08_technician_quotes_and_progress.sql` | Cài đặt hàm RPC lập báo giá, duyệt báo giá và cập nhật tiến độ. |
| **7** | `09_catalog_image_storage.sql` | Tạo kho ảnh danh mục laptop trang chủ (`catalog-images`). |
| **8** | `10_booking_phone_lookup.sql` | Cài đặt hàm RPC tra cứu lịch hẹn bằng số điện thoại. |
| **9** | `11_booking_future_schedule.sql` | Cài đặt trigger chặn khách hàng đặt lịch hẹn ở thời điểm quá khứ. |
| **10** | `12_quote_validation_and_messages.sql` | Cập nhật RPC kiểm tra chặt dữ liệu báo giá và định dạng tiền VNĐ. |
| **11** | `13_seed_more_catalog.sql` | Đồng bộ danh mục dịch vụ & linh kiện bổ sung (an toàn khi chạy lại). |
| **12** | `14_customer_reject_quote_and_pickup.sql` | Bổ sung trạng thái & RPC khách hàng từ chối báo giá và hẹn lịch lấy lại máy. |

---

## 5. KHỞI CHẠY WEB & TỰ TẠO TÀI KHOẢN (ĐẶT MẬT KHẨU RIÊNG)

Vì Supabase Auth quản lý mật khẩu mã hóa riêng, **mật khẩu đăng nhập sẽ do chính bạn tự đặt** khi tạo tài khoản trên ứng dụng.

Khởi chạy ứng dụng tại Terminal:

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`. Lúc này Trang chủ (`/`) và Danh mục dịch vụ (`/services`) đã hiển thị đầy đủ dữ liệu. Tiếp theo, bạn chọn **1 trong 2 cách** dưới đây để tạo tài khoản cho 3 vai trò:

### Cách A — Khởi tạo nhanh gọn (Khuyên dùng, chỉ mất ~2 phút)

1. **Tạo tài khoản Admin:**
   - Truy cập `http://localhost:5173/register`.
   - Đăng ký tài khoản với email `admin@gmail.com` (hoặc email bất kỳ của bạn), nhập SĐT hợp lệ (ví dụ `0901234567`) và **tự đặt mật khẩu** (tối thiểu 8 ký tự).
   - Mở lại **Supabase SQL Editor**, copy nội dung file `supabase/05_bootstrap_admin.sql` *(nếu bạn dùng email khác `admin@gmail.com`, hãy sửa đúng email đó ở trong script)* rồi bấm **Run**.
   - Quay lại web, **Đăng xuất** rồi **Đăng nhập lại** tài khoản vừa nâng quyền → bạn sẽ vào thẳng không gian **Quản trị viên (`/admin`)**.

2. **Tạo tài khoản Kỹ thuật viên & Khách hàng ngay trên Web:**
   - Mở trình duyệt ẩn danh (hoặc đăng xuất), vào `/register` đăng ký thêm:
     - 01 tài khoản cho Kỹ thuật viên (ví dụ: `ktv1@gmail.com`)
     - 01 tài khoản cho Khách hàng (ví dụ: `khach1@gmail.com`)
   - Đăng nhập lại tài khoản **Admin** → vào menu **Tài khoản & phân quyền (`/admin/technicians`)** → chuyển vai trò của `ktv1@gmail.com` từ *Khách hàng* sang **Kỹ thuật viên**.
   - Hoàn tất! Bạn đã có đủ 3 tài khoản (Admin, KTV, Khách hàng) với mật khẩu do chính bạn đặt để chạy trọn vẹn mọi luồng nghiệp vụ.

---

### Cách B — Nạp đầy đủ bộ 7 tài khoản mẫu kèm đơn hàng giao sẵn (`06_seed_customers.sql`)

Nếu bạn muốn có sẵn các đơn hàng mẫu `PV-CUS-QUOC-01`, `PV-CUS-MINH-01`... giống hệt kịch bản demo trong báo cáo:

1. Hoàn thành bước tạo `admin@gmail.com` và chạy `05_bootstrap_admin.sql` như ở **Cách A**.
2. Vào trang `/register` đăng ký lần lượt đủ **6 email mẫu** dưới đây (với mật khẩu tùy bạn đặt, ví dụ đặt chung một mật khẩu 8 ký tự cho dễ nhớ):
   - 2 Kỹ thuật viên: `technical1@gmail.com`, `techinal2@gmail.com`
   - 4 Khách hàng: `quocbao@gmail.com`, `minhanh@gmail.com`, `thuha@gmail.com`, `giahan@gmail.com`
3. Mở **Supabase SQL Editor**, copy nội dung file `supabase/06_seed_customers.sql` và bấm **Run**.
   - Script sẽ tự động chuyển `technical1@gmail.com` và `techinal2@gmail.com` thành **Kỹ thuật viên**, tạo 4 lịch hẹn gắn với 4 khách hàng và phân công sẵn 2 phiếu sửa chữa mẫu.

---

## 6. KIỂM TRA HỆ THỐNG & TRIỂN KHAI LÊN VERCEL RIÊNG (TÙY CHỌN)

- **Chạy kiểm thử tự động:**
  ```bash
  npm test        # Kiểm tra 24/24 test case hợp đồng & quy trình
  npm run build   # Kiểm tra build production ra thư mục dist/
  ```
- **Nếu muốn deploy lên tài khoản Vercel riêng:**
  1. Push repository lên GitHub của bạn và Import vào Vercel (Framework Preset: **Vite**).
  2. Trong phần **Environment Variables** của Vercel, thêm 2 biến `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY` giống trong `.env.local`.
  3. File `vercel.json` đã được cấu hình sẵn trong dự án nên các đường dẫn SPA (`/admin/bookings`, `/tracking`...) sẽ hoạt động ngay khi bấm F5.

---

## 7. XỬ LÝ NHANH CÁC LỖI THƯỜNG GẶP KHI DỰNG MỚI

| Thông báo lỗi gặp phải | Nguyên nhân | Cách khắc phục |
| :--- | :--- | :--- |
| `Forbidden use of secret API key in browser` | Dán nhầm khóa `sb_secret_...` vào `.env.local`. | Đổi sang khóa `sb_publishable_...` trong **Project Settings → API Keys**, lưu `.env.local` và chạy lại `npm run dev`. |
| `Không tìm thấy hồ sơ admin@gmail.com trong public.users` | Chạy `05_bootstrap_admin.sql` trước khi đăng ký tài khoản hoặc chưa chạy `02_roles_and_policies.sql`. | Chạy `02_roles_and_policies.sql` trước → lên web `/register` đăng ký `admin@gmail.com` → chạy lại `05_bootstrap_admin.sql`. |
| Đăng ký xong không đăng nhập được (`Email not confirmed`) | Chưa tắt **Confirm email** trên Supabase mới. | Vào **Authentication → Providers → Email** tắt **Confirm email**, sau đó đăng ký tài khoản mới. |
| Lỗi thiếu hàm RPC khi tiếp nhận / lập báo giá / từ chối báo giá | Chưa chạy đủ các file SQL từ `07` đến `14`. | Mở **SQL Editor** chạy bổ sung các file `07`, `08`, `10`, `11`, `12`, `14` (tất cả đều an toàn khi chạy lại). |

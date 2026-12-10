# Phong Vũ Help Center

Hệ thống quản lý dịch vụ hỗ trợ kỹ thuật & sửa chữa laptop cho Phong Vũ — xây dựng bằng **React 19 + Vite + Supabase + Tailwind CSS**.

---

## Mục lục

- [Tổng quan hệ thống](#tổng-quan-hệ-thống)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Chức năng theo vai trò](#chức-năng-theo-vai-trò)
- [Luồng trạng thái đơn hàng](#luồng-trạng-thái-đơn-hàng)
- [Hướng dẫn cài đặt](#hướng-dẫn-cài-đặt)
- [Thiết lập Supabase](#thiết-lập-supabase)
- [Tài khoản mẫu](#tài-khoản-mẫu)
- [Các lệnh thường dùng](#các-lệnh-thường-dùng)
- [Khắc phục lỗi thường gặp](#khắc-phục-lỗi-thường-gặp)

---

## Tổng quan hệ thống

Phong Vũ Help Center là ứng dụng web cho phép:

- **Khách hàng** đặt lịch sửa chữa, theo dõi tiến độ, xem báo giá
- **Kỹ thuật viên** nhận việc, cập nhật trạng thái, lập báo giá linh kiện
- **Quản trị viên** quản lý toàn bộ: đơn hàng, kỹ thuật viên, linh kiện, báo cáo

Hệ thống phân quyền bằng **Row Level Security (RLS)** trên Supabase — mỗi role chỉ thấy dữ liệu được phép.

---

## Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Frontend | React 19, React Router v7 |
| Build tool | Vite 8 |
| CSS | Tailwind CSS 4 |
| Backend / Database | Supabase (PostgreSQL + Auth + Storage) |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Linting | Oxlint |

---

## Cấu trúc thư mục

```
phongvu-help-center/
├── public/                     # Tài nguyên tĩnh (logo, fonts, icons)
├── src/
│   ├── app/                    # App.jsx, router.jsx, providers
│   ├── components/
│   │   ├── common/             # Button, Input, Modal, Loading, StatusBadge, EmptyState
│   │   ├── layout/             # PublicLayout, DashboardLayout, Sidebar, Header, Footer
│   │   └── business/           # BookingForm, ProgressTracker, QuoteTable, QuoteEditor
│   ├── features/
│   │   ├── home/               # Trang chủ, 404
│   │   ├── auth/               # Đăng nhập, Đăng ký + authService
│   │   ├── services/           # Trang dịch vụ
│   │   ├── booking/            # Đặt lịch + bookingService
│   │   ├── tracking/           # Tra cứu đơn hàng
│   │   ├── customer/           # Dashboard + Đơn hàng của tôi
│   │   ├── technician/         # Dashboard + Công việc được giao
│   │   └── admin/              # Dashboard, Đơn hàng, KTV, Linh kiện, Báo cáo
│   ├── context/                # AuthContext
│   ├── hooks/                  # useAuth, useDebounce
│   ├── services/               # api.js, supabase.js, notificationService
│   ├── utils/                  # formatCurrency, formatDate, validators
│   ├── constants/              # routes, roles, statuses
│   ├── styles/                 # CSS variables, global, components, responsive
│   └── main.jsx
├── supabase/                   # SQL scripts (xem mục Thiết lập Supabase)
├── .env.example                # Template biến môi trường
├── .gitignore
├── index.html
├── package.json
└── vite.config.js
```

---

## Chức năng theo vai trò

### 🌐 Trang công khai (không cần đăng nhập)

| Trang | URL | Mô tả |
|---|---|---|
| Trang chủ | `/` | Giới thiệu dịch vụ, CTA đặt lịch |
| Dịch vụ | `/services` | Danh sách dịch vụ sửa chữa & bảo dưỡng (hỗ trợ tìm kiếm qua `?q=`) |
| Đặt lịch | `/booking` | Form đặt lịch hỗ trợ kỹ thuật (yêu cầu đăng nhập khách hàng) |
| Tra cứu | `/tracking` | Tra cứu tiến độ bằng mã lịch hẹn hoặc số điện thoại |
| Đăng nhập | `/login` | Đăng nhập, ghi nhớ phiên và yêu cầu đặt lại mật khẩu |
| Đăng ký | `/register` | Tạo tài khoản mới (mặc định role = customer) |
| Đặt lại mật khẩu | `/reset-password` | Cập nhật mật khẩu mới từ liên kết email Supabase |

### 👤 Khách hàng (`/customer`)

| Trang | URL | Mô tả |
|---|---|---|
| Dashboard | `/customer` | Tổng quan đơn hàng, thông báo |
| Đơn hàng của tôi | `/customer/bookings` | Danh sách đơn, xem chi tiết, hủy đơn |

### 🔧 Kỹ thuật viên (`/technician`)

| Trang | URL | Mô tả |
|---|---|---|
| Dashboard | `/technician` | Tổng quan công việc được giao |
| Công việc | `/technician/jobs` | Danh sách phiếu sửa chữa, cập nhật trạng thái |

### ⚙️ Quản trị viên (`/admin`)

| Trang | URL | Mô tả |
|---|---|---|
| Dashboard | `/admin` | Thống kê tổng quan hệ thống |
| Quản lý đơn hàng | `/admin/bookings` | Duyệt, phân công, cập nhật tất cả đơn |
| Quản lý KTV | `/admin/technicians` | Danh sách tài khoản, phân quyền admin/KTV/khách |
| Quản lý linh kiện | `/admin/parts` | Danh mục linh kiện, giá, tồn kho tham khảo, upload ảnh |
| Ảnh laptop | `/admin/laptops` | Quản lý danh mục laptop phổ biến và ảnh hiển thị trang chủ |
| Báo cáo | `/admin/reports` | Thống kê lịch hẹn, tỷ lệ hoàn tất và báo giá |

---

## Luồng trạng thái đơn hàng

```
Khách đặt lịch        Admin duyệt         KTV nhận việc        KTV báo giá
   pending ──────────► confirmed ─────────► in_progress ───────► quoted
                                                                   │
                     Khách hủy đơn                      Khách đồng ý báo giá
                     ◄──── cancelled                           │
                                                               ▼
                                           KTV hoàn thành    approved
                                               │
                                               ▼
                                           completed
```

| Trạng thái | Nhãn tiếng Việt | Ai thực hiện |
|---|---|---|
| `pending` | Chờ xử lý | Khách tạo đơn |
| `confirmed` | Đã xác nhận | Admin duyệt |
| `in_progress` | Đang xử lý | KTV nhận việc |
| `quoted` | Đã báo giá | KTV lập báo giá |
| `approved` | Đã duyệt | Khách đồng ý |
| `completed` | Hoàn thành | KTV hoàn thành |
| `cancelled` | Đã hủy | Khách hoặc Admin hủy |

---

## Hướng dẫn cài đặt

### Yêu cầu hệ thống

- **Node.js** `^20.19.0` hoặc `>= 22.12.0` (theo yêu cầu của Vite 8)
- **npm** ≥ 10
- **Git**
- Tài khoản **Supabase** (miễn phí tại [supabase.com](https://supabase.com))

### Bước 1 — Clone & cài dependencies

```bash
git clone https://github.com/nguyentankhiem1610/phongvu-help-center
cd phongvu-help-center
npm ci    # Hoặc dùng `npm install` nếu cập nhật thêm package mới
```

> 💡 Lockfile `package-lock.json` được quản lý trong repository để bảo đảm phiên bản thư viện đồng nhất giữa các thành viên.

### Bước 2 — Cấu hình biến môi trường

```bash
cp .env.example .env.local
```

Mở `.env.local` và điền thông tin Supabase:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

> ⚠️ **Lấy key ở đâu?**  
> Supabase Dashboard → **Project Settings** → **API Keys** → copy **Publishable key** (dạng `sb_publishable_...`).  
> **KHÔNG dùng** `sb_secret_...` cho frontend!

### Bước 3 — Thiết lập database Supabase

Xem mục [Thiết lập Supabase](#thiết-lập-supabase) bên dưới.

### Bước 4 — Chạy ứng dụng

```bash
npm run dev
```

Mở trình duyệt tại `http://localhost:5173`

---

## Thiết lập Supabase

Mở **SQL Editor** trong Supabase Dashboard, chạy các file SQL **theo đúng thứ tự**:

| Bước | File | Mô tả |
|------|------|-------|
| 1 | `supabase/01_schema.sql` | Tạo 10 bảng dữ liệu |
| 2 | `supabase/02_roles_and_policies.sql` | Triggers, functions, grants, RLS |
| 3 | `supabase/03_storage.sql` | Bucket ảnh linh kiện |
| 4 | `supabase/04_seed.sql` | Dữ liệu mẫu (dịch vụ, laptop, linh kiện, booking) |
| 5 | `supabase/05_bootstrap_admin.sql` | Nâng tài khoản đầu tiên thành Admin |
| 6 | `supabase/06_seed_customers.sql` | *(Tùy chọn)* Dữ liệu demo cho KTV + khách |
| 7 | `supabase/07_admin_create_repair_order.sql` | RPC tiếp nhận lịch hẹn & tạo phiếu sửa chữa |
| 8 | `supabase/08_technician_quotes_and_progress.sql` | RPC lập/duyệt báo giá & cập nhật tiến độ |
| 9 | `supabase/09_catalog_image_storage.sql` | Bucket ảnh laptop hiển thị trên trang chủ |
| 10 | `supabase/10_booking_phone_lookup.sql` | RPC tra cứu lịch hẹn bằng số điện thoại |
| 11 | `supabase/11_booking_future_schedule.sql` | Trigger chặn khách đặt lịch ở thời điểm quá khứ |
| 12 | `supabase/12_quote_validation_and_messages.sql` | Kiểm tra báo giá & định dạng thông báo VNĐ |
| 13 | `supabase/13_seed_more_catalog.sql` | Bổ sung dịch vụ sửa chữa & 14 linh kiện/vật tư |
| 14 | `supabase/14_customer_reject_quote_and_pickup.sql` | RPC khách từ chối báo giá & hẹn lịch lấy lại máy |
| 12 | `supabase/12_quote_validation_and_messages.sql` | Kiểm tra báo giá, lấy giá linh kiện từ danh mục và định dạng thông báo |

### Tạo Admin đầu tiên

1. Chạy bước 1–4 trên SQL Editor
2. Vào ứng dụng, **đăng ký** tài khoản (ví dụ: `admin@gmail.com`)
3. Mở `05_bootstrap_admin.sql`, đổi email thành email bạn vừa đăng ký
4. Chạy script trên SQL Editor
5. **Sign out** rồi sign in lại để role mới được load

> 💡 Sau khi có admin, việc phân quyền cho các tài khoản khác thực hiện qua giao diện app tại trang **Quản lý KTV**.

### Cấu hình Authentication

Tại Supabase Dashboard → **Authentication** → **Providers** → **Email**:

- **Confirm email**: Tắt nếu đang phát triển (dev), bật khi triển khai (production)
- **Secure email change**: Nên bật

---

## Tài khoản mẫu

Nếu đã chạy `06_seed_customers.sql`, hệ thống có các tài khoản sau:

| Email | Role | Ghi chú |
|---|---|---|
| `admin@gmail.com` | Admin | Tài khoản quản trị |
| `technical1@gmail.com` | Technician | Kỹ thuật viên 1 |
| `techinal2@gmail.com` | Technician | Kỹ thuật viên 2 |
| `quocbao@gmail.com` | Customer | Có booking mẫu |
| `minhanh@gmail.com` | Customer | Có booking mẫu |
| `thuha@gmail.com` | Customer | Có booking mẫu |
| `giahan@gmail.com` | Customer | Có booking mẫu |

> ⚠️ Tất cả tài khoản cần được **đăng ký trước trên ứng dụng** (qua trang `/register`), rồi mới chạy SQL seed.

---

## Các lệnh thường dùng

| Lệnh | Mô tả |
|---|---|
| `npm run dev` | Chạy dev server (mặc định port 5173) |
| `npm run build` | Build production vào thư mục `dist/` |
| `npm run preview` | Preview bản build production |
| `npm run lint` | Kiểm tra code với Oxlint |
| `npm test` | Chạy 22 unit tests và kiểm tra hợp đồng |

---

## Khắc phục lỗi thường gặp

### ❌ Supabase API key không dùng được trong trình duyệt

**Nguyên nhân:** Đang dùng sai loại Supabase key trong `.env.local`. Khóa `sb_secret_...` chỉ dành cho backend.

**Cách sửa:** Dùng khóa publishable `sb_publishable_...`:
```env
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_your_key_here
```

---

### ❌ "Thiếu cấu hình Supabase" / Trang trắng khi mở app

**Nguyên nhân:** Chưa tạo file `.env.local` hoặc biến môi trường trống.

**Cách sửa:**
1. Copy `.env.example` → `.env.local`
2. Điền đầy đủ `VITE_SUPABASE_URL` và `VITE_SUPABASE_PUBLISHABLE_KEY`
3. Restart dev server (`Ctrl+C` → `npm run dev`)

---

### ❌ Đăng ký thành công nhưng không đăng nhập được

**Nguyên nhân:** Email Confirmation đang bật trên Supabase.

**Cách sửa (cho dev):**
1. Supabase Dashboard → **Authentication** → **Providers** → **Email**
2. Tắt **"Confirm email"**
3. Thử đăng ký lại

---

### ❌ Đăng nhập được nhưng không vào Dashboard

**Nguyên nhân:** Trigger tạo profile chưa được cài, hoặc chưa chạy `02_roles_and_policies.sql`.

**Cách sửa:**
1. Chạy `02_roles_and_policies.sql` trên SQL Editor
2. Kiểm tra bảng `public.users` có record tương ứng không
3. Sign out → Sign in lại

---

### ❌ "Không tìm thấy hồ sơ" khi chạy bootstrap admin

**Nguyên nhân:** Chưa đăng ký tài khoản trên app, hoặc chưa chạy `02_roles_and_policies.sql` (trigger tạo profile).

**Cách sửa:**
1. Chạy `02_roles_and_policies.sql` trước
2. Đăng ký tài khoản trên app tại `/register`
3. Kiểm tra `public.users` đã có record → chạy lại `05_bootstrap_admin.sql`

---

### ❌ `git commit` báo lỗi "index.lock: Permission denied"

**Nguyên nhân:** Tiến trình git khác đang chạy (thường là VS Code Source Control).

**Cách sửa:**
```bash
# Xóa file lock
del .git\index.lock       # Windows
rm .git/index.lock        # macOS/Linux

# Commit lại
git add .
git commit -m "your message"
```

---

### ❌ `npm run dev` báo port 5173 đã được sử dụng

**Cách sửa:**
```bash
# Chạy trên port khác
npx vite --port 3000

# Hoặc tắt tiến trình đang chiếm port (Windows)
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

---

### ❌ Tailwind CSS không hoạt động / style không hiển thị

**Cách sửa:**
1. Kiểm tra `@tailwindcss/vite` trong `devDependencies` của `package.json`
2. Chạy lại `npm install`
3. Restart dev server

---

## Liên hệ

Nếu gặp vấn đề không có trong danh sách trên, kiểm tra:
1. **Console trình duyệt** (F12 → Console) để xem lỗi JavaScript
2. **Supabase Dashboard → Logs** để xem lỗi database/auth
3. **Network tab** (F12 → Network) để xem API response

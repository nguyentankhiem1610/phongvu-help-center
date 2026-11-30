# Quy trình thực hiện demo toàn ứng dụng

**Dự án:** Phong Vũ Help Center  
**Thời lượng gợi ý:** 12–15 phút  
**Đối tượng:** giảng viên/người nghiệm thu và thành viên nhóm  
**Phiên bản:** 1.0 · **Ngày:** 30/11/2026

## 1. Mục tiêu demo

Trình bày ứng dụng theo một kịch bản liền mạch: khách đặt lịch → quản trị tiếp nhận và giao KTV → KTV kiểm tra, lập báo giá → khách duyệt → KTV hoàn tất và bàn giao → khách tra cứu lịch sử. Phần cuối giới thiệu nhanh các chức năng quản trị còn lại.

## 2. Chuẩn bị trước buổi demo

### Môi trường

- Ưu tiên staging/demo Supabase. Phiên Supabase đã kiểm tra trước đó là nhánh `main` gắn nhãn **PRODUCTION**; không tạo lịch, phiếu hoặc báo giá thử trên nhánh đó.
- Kiểm tra `VITE_SUPABASE_URL` trỏ đúng môi trường demo trước khi chạy app. Không đưa service-role/secret key vào frontend hoặc slide.
- Khởi động ứng dụng: `npm run dev`, mở `http://localhost:5173` hoặc URL demo đã thống nhất.
- Đảm bảo migration/schema cần cho luồng đã cài trên môi trường demo, đặc biệt RPC bước 07, 08, 10 và bucket ảnh bước 09. Thứ tự đầy đủ ở [`supabase/README.md`](supabase/README.md).
- Chuẩn bị kết nối Internet ổn định, trình duyệt zoom 90–100%, đóng tab/thông báo cá nhân và thử đăng nhập trước giờ trình bày.

### Tài khoản và dữ liệu

Chuẩn bị sẵn, kiểm tra đăng nhập rồi đăng xuất trước demo:

- `CUS-A`: khách hàng có thể tạo lịch và tra cứu.
- `ADMIN`: quản trị viên.
- `KTV-A`: kỹ thuật viên đang hoạt động, được phân công trong kịch bản.

Trên staging, bảo đảm có dịch vụ đang hoạt động và ít nhất một linh kiện còn hàng để chọn trong báo giá. Nếu muốn trình diễn tra cứu điện thoại có nhiều kết quả, tạo trước hai lịch thử cùng số của `CUS-A`; nếu không, dùng mã lịch là đường demo chính. Ghi mã lịch và phiếu ra thẻ nhắc riêng cho người trình bày, không đưa mật khẩu lên tài liệu/slide.

Chuẩn bị một lịch `pending` chưa có phiếu nếu muốn bắt đầu từ đầu. Nếu thời lượng gấp hoặc luồng tạo lịch gặp sự cố, dùng một lịch thử `pending` đã chuẩn bị trên staging. Không chạy lại seed/bootstrap tùy tiện để “sửa nhanh”.

## 3. Kịch bản trình bày 12–15 phút

| Thời gian | Vai trò/màn hình | Thao tác trình diễn | Lời dẫn / điểm cần nhấn |
|---|---|---|---|
| 0:00–1:00 | Trang chủ `/` | Giới thiệu trang chủ, dịch vụ và hình laptop; mở `/services` | “Đây là cổng tiếp nhận dịch vụ laptop; khách có thể xem dịch vụ và đặt lịch.” |
| 1:00–3:00 | Khách hàng `/booking` | Đăng nhập `CUS-A`; tạo lịch với dịch vụ, thiết bị, thời gian và mô tả ngắn; ghi lại mã lịch | “Thông tin lịch được lưu theo tài khoản khách hàng và có mã để tra cứu.” |
| 3:00–5:00 | Admin `/admin/bookings` | Đăng xuất khách; đăng nhập `ADMIN`; tìm lịch mới, xác nhận nếu cần, chọn `KTV-A`, bấm **Tiếp nhận & giao việc**; mở/làm mới danh sách để chỉ phiếu đã tạo và người phụ trách | “Quản trị chọn KTV đang hoạt động; tiếp nhận tạo phiếu sửa chữa và ghi sự kiện tiếp nhận.” |
| 5:00–8:00 | KTV `/technician/jobs` | Đăng xuất admin; đăng nhập `KTV-A`; mở phiếu vừa giao; bấm **Bắt đầu kiểm tra**; trong báo giá chọn dịch vụ/linh kiện từ danh mục, chỉnh số lượng nếu cần và bấm **Lưu và gửi báo giá** | “KTV chỉ thao tác trên công việc được giao; đơn giá danh mục giúp nhập nhanh, tổng báo giá được tính từ các dòng.” |
| 8:00–9:30 | Khách `/tracking` | Đăng xuất KTV; đăng nhập `CUS-A`; tra cứu bằng mã lịch. Nếu đã chuẩn bị nhiều lịch cùng số thì nhập số điện thoại, chọn đúng lịch; xem báo giá và bấm **Đồng ý báo giá & cho phép sửa chữa** | “Khách xem chi tiết trước khi duyệt; thao tác duyệt chuyển phiếu sang trạng thái sửa chữa và được ghi lịch sử.” |
| 9:30–11:00 | KTV `/technician/jobs` | Đăng nhập lại `KTV-A`; mở phiếu đang sửa, đánh dấu **Đã sửa xong**, sau đó **Xác nhận đã bàn giao** | “Các bước tiến độ đi theo thứ tự; hệ thống ghi lịch sử cùng cập nhật.” |
| 11:00–13:30 | Khách và Admin | Khách tra cứu lại để xem trạng thái/lịch sử cuối. Sau đó đăng nhập Admin, giới thiệu nhanh `/admin`, `/admin/technicians`, `/admin/parts`, `/admin/laptops`, `/admin/reports` | “Khách tra cứu được tiến độ và báo giá; admin có khu vực quản lý tài khoản, danh mục, ảnh và báo cáo.” |
| 13:30–15:00 | Tổng kết | Tóm tắt luồng, nêu môi trường demo, mời hỏi đáp | “Đây là bản demo học phần; số liệu trong buổi demo là dữ liệu thử trên staging.” |

### Lưu ý khi thao tác

- Chờ thông báo lưu thành công rồi mới chuyển vai trò. Nếu kết quả chưa hiện, bấm làm mới một lần và kiểm tra đúng tài khoản/mã.
- Mã lịch là cách tra cứu ít nhập liệu nhất. Dùng tra cứu điện thoại như phần mở rộng để trình bày chuẩn hóa số và chọn giữa nhiều lịch.
- Báo giá chỉ lập khi phiếu đang ở bước kiểm tra; khách chỉ duyệt khi báo giá đã gửi. Nếu nút không xuất hiện, kiểm tra lại trạng thái phiếu thay vì sửa trực tiếp trong database.
- Trước khi demo chức năng ảnh, chỉ dùng ảnh minh họa được phép chia sẻ. Thao tác upload sẽ ghi lên Storage; chỉ thực hiện trên staging.

## 4. Phiên bản demo nhanh 6–8 phút

Nếu thời gian bị rút ngắn, bỏ phần giới thiệu dài và các màn quản lý phụ, giữ chuỗi bắt buộc:

1. Admin tiếp nhận lịch `pending` và giao cho KTV-A.
2. KTV-A bắt đầu kiểm tra, chọn một hạng mục và gửi báo giá.
3. Khách duyệt báo giá bằng mã lịch.
4. KTV đánh dấu sửa xong và bàn giao.
5. Khách tra cứu lại để xem trạng thái và lịch sử.

Dùng lịch thử đã chuẩn bị sẵn để không mất thời gian nhập form. Không bỏ bước đổi vai trò vì mục tiêu demo là chứng minh quyền và trải nghiệm của từng nhóm người dùng.

## 5. Kế hoạch dự phòng

| Tình huống | Cách xử lý trong buổi demo |
|---|---|
| Không đăng nhập được | Dùng tài khoản dự phòng cùng role đã kiểm tra trước. Không reset mật khẩu trên sân khấu. |
| Danh sách lịch/phiếu chưa cập nhật | Bấm làm mới một lần; xác minh đúng staging, user và trạng thái. Chuyển sang dữ liệu dự phòng nếu cần. |
| RPC báo chưa tồn tại | Dừng luồng ghi; chuyển sang bộ ảnh/ghi hình dự phòng và ghi nhận migration cần cài trên staging. Không chạy SQL tùy tiện trong buổi demo. |
| Mất mạng hoặc Supabase lỗi | Chuyển sang ảnh/ghi hình đã chuẩn bị từ cùng bản staging; nói rõ đó là phương án dự phòng, không giả lập là thao tác trực tiếp. |
| Thiếu dữ liệu/lỗi hiển thị trên màn phụ | Bỏ phần phụ, quay lại chuỗi nghiệp vụ chính; không sửa/xóa dữ liệu production để tiếp tục. |
| Báo giá hoặc trạng thái không như dự kiến | Dừng thao tác tiếp theo, ghi lại mã lịch/phiếu và lỗi; dùng ca dự phòng đã chuẩn bị. Không cập nhật trực tiếp bảng DB để che lỗi. |

## 6. Checklist người trình bày

### Trước demo

- [ ] Xác nhận URL và Supabase branch là môi trường demo/staging.
- [ ] Các migration cần thiết đã được xác minh; tài khoản ba vai trò đăng nhập được.
- [ ] Có lịch pending, KTV hoạt động, dịch vụ và linh kiện còn hàng.
- [ ] Đã thử trước toàn bộ chuỗi và ghi mã lịch/phiếu.
- [ ] Đã chuẩn bị phương án dự phòng, không chứa mật khẩu/token.

### Sau demo

- [ ] Đăng xuất các tài khoản dùng trên máy trình chiếu.
- [ ] Ghi nhận câu hỏi, lỗi phát sinh và bước tái hiện.
- [ ] Chỉ dọn dữ liệu demo do nhóm tạo trên staging; giữ lại nếu cần làm bằng chứng nghiệm thu.
- [ ] Không ghi nhận kết quả staging là kết quả production hoặc nghiệm thu chính thức của cửa hàng.

## 7. Tài liệu liên quan

- [`README.md`](README.md) — vai trò, màn hình và cách chạy ứng dụng.
- [`supabase/README.md`](supabase/README.md) — migration, tài khoản mẫu và seed.
- [`PROJECT_STATUS_ACCEPTANCE_2026-11-30.md`](PROJECT_STATUS_ACCEPTANCE_2026-11-30.md) — trạng thái tích hợp hiện tại; chưa có bộ thông tin đăng nhập kiểm thử và nhánh Supabase đã kiểm tra mang nhãn production.

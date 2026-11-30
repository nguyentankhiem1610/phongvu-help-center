# Cập nhật tiến độ, chi phí và nghiệm thu

**Dự án:** Phong Vu Help Center  
**Ngày chốt hồ sơ:** 30/11/2026  
**Phạm vi cập nhật:** Luồng lịch hẹn → phiếu sửa chữa → phân công kỹ thuật viên → tiến độ/lịch sử → báo giá và duyệt báo giá.

## 1. Tiến độ phạm vi này

| Hạng mục | Kết quả hiện tại | Bằng chứng / trạng thái nghiệm thu |
|---|---|---|
| Tiếp nhận lịch và tạo phiếu | Admin chọn KTV đang hoạt động; RPC tạo phiếu, gắn lịch/khách/KTV, chuyển lịch sang `in_progress` và ghi sự kiện lịch sử trong transaction | Đã có mã nguồn và test hợp đồng cục bộ; chưa chạy trên Supabase của dự án |
| Phân công công việc | Phiếu được giao cho KTV ngay trong thao tác tiếp nhận | Đã có mã nguồn; chờ xác minh bằng tài khoản admin/KTV trên môi trường tích hợp |
| KTV cập nhật tiến độ | Hỗ trợ bắt đầu kiểm tra, chuyển sang sửa sau khi khách duyệt báo giá, hoàn tất sửa và xác nhận bàn giao; RPC kiểm tra vai trò, người được giao và trạng thái hợp lệ | Đã có mã nguồn và test chuyển trạng thái; chưa xác minh RLS/RPC trên DB thật |
| Lịch sử trạng thái | Các thay đổi trạng thái do RPC thực hiện ghi sự kiện đồng bộ với thay đổi dữ liệu | Có kiểm tra hợp đồng SQL; chờ đối chiếu lịch sử sau khi chạy trên Supabase |
| Báo giá | KTV lập/lưu chi tiết báo giá; khách tra cứu và duyệt; duyệt báo giá chuyển phiếu sang trạng thái sửa chữa | Đã nối giao diện với RPC và kiểm tra hợp đồng; chưa xác minh ghi/đọc dữ liệu trên DB thật |

**Kết luận phạm vi:** Hoàn thành triển khai ở mã nguồn. Chưa coi là nghiệm thu tích hợp/sản phẩm cho đến khi áp dụng migration và chạy luồng với các vai trò thật trên Supabase.

## 2. Kết quả kiểm tra cốt lõi

Đã chạy tại workspace ngày 30/11/2026:

| Kiểm tra | Kết quả |
|---|---|
| `npm test` | Đạt: 8 test, 0 lỗi. Bao gồm quyền/điều kiện của RPC, khớp tên RPC frontend–SQL, chặn sửa trực tiếp và vòng đời tiếp nhận → kiểm tra → báo giá → duyệt → sửa → hoàn tất → bàn giao. |
| `npm run build` | Đạt. Vite build thành công; có cảnh báo bundle JavaScript chính lớn hơn 500 kB sau minify. |
| `npm run lint` | Exit code 0; còn các cảnh báo lint hiện hữu về biến/tham số chưa dùng, tính thuần khi render và cập nhật state trong effect. |
| `git diff --check` | Đạt; chỉ có thông báo chuyển kiểu xuống dòng CRLF từ Git trên một số tệp. |
| Tích hợp Supabase | Chưa chạy. Môi trường hiện tại không có bộ công cụ/credential kiểm thử DB theo vai trò; không gửi dữ liệu thử lên dự án Supabase có thể là production. |

> Các test hiện tại là test hợp đồng tĩnh và test quy tắc chuyển trạng thái chạy cục bộ. Chúng không thay thế kiểm thử transaction, RLS và giao diện trên Supabase thật.

## 3. Hồ sơ tiến độ tổng thể

Tài liệu WBS hiện có là ảnh chụp ngày **09/11/2026**, ghi nhận **28/77 công việc (36%)**, các mốc M1–M3 hoàn tất và M4 đang thực hiện tại thời điểm đó. Đây là số liệu lịch sử, không đủ căn cứ để báo phần trăm hoàn thành tổng thể tại ngày 30/11/2026. Cập nhật này chỉ xác nhận phần luồng sửa chữa nêu trên đã được triển khai và kiểm tra tĩnh ở mã nguồn.

**Trạng thái cập nhật:** tiến độ WBS tổng thể tại ngày chốt — **chưa xác minh**; cần đối chiếu trạng thái đầu việc và ngày hoàn tất thực tế với ClickUp/WBS hiện hành.

## 4. Hồ sơ chi phí

Theo kế hoạch chi phí hiện có, ngân sách cơ sở là **130.372.000 VND**, gồm **118.520.000 VND chi phí trực tiếp** và **11.852.000 VND dự phòng rủi ro**. Trong chi phí trực tiếp, tài liệu ghi nhận **81.520.000 VND chi phí lao động quy đổi** (132 ngày công) và **37.000.000 VND chi phí trực tiếp khác**.

Tài liệu chi phí có ghi nhận tại tuần 5 chưa có khoản tiền mặt đã thanh toán, nhưng đây là ảnh chụp cũ, không phải số liệu thực tế tại ngày 30/11. Hồ sơ hiện được cung cấp không có timesheet cập nhật, hóa đơn/chi thanh toán, cam kết mua sắm hoặc chi phí phát sinh từ sau thời điểm đó. Vì vậy:

- Chi phí thực tế lũy kế (AC), giá trị đạt được (EV), chênh lệch chi phí (CV) và chỉ số hiệu quả chi phí (CPI): **chưa xác minh**.
- Không suy diễn chi phí thực tế hiện tại bằng 0 và không tính EVM từ số liệu WBS cũ.
- Cần bổ sung ngày công thực tế theo thành viên, khoản đã chi, khoản đã cam kết và dự báo phần còn lại để chốt hồ sơ chi phí.

## 5. Tiêu chí nghiệm thu và việc còn lại

| Tiêu chí | Trạng thái |
|---|---|
| Admin tiếp nhận một lịch hợp lệ, chọn KTV đang hoạt động và tạo đúng một phiếu được giao | Có mã nguồn; test hợp đồng đạt; nghiệm thu DB/UI đang chờ |
| KTV được giao mới có thể cập nhật tiến độ; lịch sử phản ánh đúng người và trạng thái | Có kiểm tra logic/RPC trong mã nguồn; nghiệm thu DB theo vai trò đang chờ |
| KTV lập báo giá; dữ liệu và tổng tiền được lưu/tra cứu; khách đúng chủ lịch mới duyệt được | Có mã nguồn; test hợp đồng đạt; nghiệm thu DB/UI đang chờ |
| Luồng duyệt → sửa → hoàn tất → bàn giao đúng thứ tự và lưu lịch sử | Test chuyển trạng thái cục bộ đạt; nghiệm thu tích hợp đang chờ |
| Hồ sơ tiến độ tổng thể và chi phí khớp với dữ liệu dự án thực tế | Chưa nghiệm thu do thiếu bản WBS/ClickUp cập nhật và chứng từ/timesheet hiện hành |

### Bước để đóng nghiệm thu

1. Trên Supabase project mục tiêu, chạy `supabase/07_admin_create_repair_order.sql`, sau đó `supabase/08_technician_quotes_and_progress.sql` (các schema/policy cơ sở phải có trước).
2. Dùng dữ liệu thử và tài khoản admin, KTV được phân công, khách hàng; chạy toàn bộ luồng và xác nhận phiếu, báo giá, tổng tiền, quyền truy cập và lịch sử trong DB/UI.
3. Ghi kết quả pass/fail, ảnh/chứng cứ, lỗi còn lại và người nghiệm thu vào hồ sơ này; thay nhãn “đang chờ” bằng kết quả thực tế.
4. Đối chiếu WBS/ClickUp hiện hành và bổ sung timesheet, thanh toán, cam kết chi để cập nhật tiến độ và các chỉ số chi phí.

**Tài liệu liên quan:** [`supabase/README.md`](supabase/README.md), [`supabase/07_admin_create_repair_order.sql`](supabase/07_admin_create_repair_order.sql), [`supabase/08_technician_quotes_and_progress.sql`](supabase/08_technician_quotes_and_progress.sql).

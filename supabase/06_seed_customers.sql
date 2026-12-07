-- ============================================================================
-- BƯỚC 6 (TÙY CHỌN): SEED CUSTOMERS & TECHNICIANS
-- ============================================================================
-- Chạy SAU khi đã có:
--   ✅ 01-04 đã chạy xong
--   ✅ 05_bootstrap_admin.sql đã nâng admin
--   ✅ Đã đăng ký 6 tài khoản Auth trên app:
--      - technical1@gmail.com, techinal2@gmail.com  (kỹ thuật viên)
--      - quocbao@gmail.com, minhanh@gmail.com,
--        thuha@gmail.com, giahan@gmail.com           (khách hàng)
--
-- Script sẽ: Nâng 2 tài khoản thành technician + tạo booking & repair order mẫu.
-- An toàn khi chạy lại. Lỗi nếu thiếu tài khoản.
-- ============================================================================

DO $$
DECLARE
  technician_count integer;
  customer_count   integer;
BEGIN
  -- Kiểm tra 2 kỹ thuật viên
  SELECT count(*) INTO technician_count
  FROM public.users
  WHERE lower(email) IN ('technical1@gmail.com', 'techinal2@gmail.com')
    AND is_active;
  IF technician_count <> 2 THEN
    RAISE EXCEPTION 'Cần đúng 2 hồ sơ kỹ thuật viên đang hoạt động: '
                     'technical1@gmail.com và techinal2@gmail.com. '
                     'Hãy đăng ký 2 tài khoản này trên app trước.';
  END IF;

  -- Kiểm tra 4 khách hàng
  SELECT count(*) INTO customer_count
  FROM public.users
  WHERE lower(email) IN ('quocbao@gmail.com', 'minhanh@gmail.com',
                          'thuha@gmail.com', 'giahan@gmail.com')
    AND role = 'customer' AND is_active;
  IF customer_count <> 4 THEN
    RAISE EXCEPTION 'Cần đủ 4 hồ sơ customer đang hoạt động: '
                     'quocbao, minhanh, thuha, giahan @gmail.com. '
                     'Hãy đăng ký các tài khoản này trên app trước.';
  END IF;

  -- Nâng 2 tài khoản thành technician
  UPDATE public.users
  SET role = 'technician', updated_at = now()
  WHERE lower(email) IN ('technical1@gmail.com', 'techinal2@gmail.com')
    AND is_active;
END;
$$;

-- -------------------------------------------------------------------------
-- Tạo booking mẫu cho 4 khách hàng (gắn customer_id thật)
-- -------------------------------------------------------------------------
INSERT INTO public.bookings (
  code, customer_id, customer_name, email, phone_number, service_id,
  device_model, common_issue_tags, issue_description, scheduled_at,
  service_location, status
)
SELECT sample.code, customer.id, customer.full_name, customer.email,
       customer.phone_number, service.id, sample.device_model,
       sample.common_issue_tags, sample.issue_description,
       now() + sample.schedule_offset, 'store', sample.status
FROM (VALUES
  ('PV-CUS-QUOC-01',   'quocbao@gmail.com',  'DEMO-UPGRADE', 'Dell Inspiron 15',
   ARRAY['Máy chạy chậm, thường xuyên bị treo']::text[],
   'Khách cần nâng cấp SSD và kiểm tra hiệu năng.', interval '2 days', 'in_progress'),

  ('PV-CUS-MINH-01',   'minhanh@gmail.com',  'DEMO-DIAG',    'ASUS Vivobook 15',
   ARRAY['Máy nóng, quạt kêu to']::text[],
   'Máy nóng khi chạy ứng dụng đồ họa.', interval '1 day', 'in_progress'),

  ('PV-CUS-THUHA-01',  'thuha@gmail.com',    'DEMO-CLEAN',   'Lenovo IdeaPad Slim 5',
   ARRAY['Máy nóng, quạt kêu to']::text[],
   'Khách muốn vệ sinh và kiểm tra hệ thống tản nhiệt.', interval '3 days', 'pending'),

  ('PV-CUS-GIAHAN-01', 'giahan@gmail.com',   'DEMO-SOFTWARE','HP Pavilion 14',
   ARRAY['Máy chạy chậm, thường xuyên bị treo']::text[],
   'Cần cài đặt lại hệ điều hành và driver.', interval '4 days', 'pending')
) AS sample(code, customer_email, service_code, device_model, common_issue_tags,
            issue_description, schedule_offset, status)
JOIN public.users    AS customer ON lower(customer.email) = sample.customer_email
JOIN public.services AS service  ON service.code = sample.service_code
ON CONFLICT (code) DO UPDATE SET
  customer_id = EXCLUDED.customer_id,
  customer_name = EXCLUDED.customer_name,
  email = EXCLUDED.email,
  phone_number = EXCLUDED.phone_number,
  service_id = EXCLUDED.service_id,
  device_model = EXCLUDED.device_model,
  common_issue_tags = EXCLUDED.common_issue_tags,
  issue_description = EXCLUDED.issue_description,
  scheduled_at = EXCLUDED.scheduled_at,
  service_location = EXCLUDED.service_location,
  status = EXCLUDED.status,
  updated_at = now();

-- -------------------------------------------------------------------------
-- Tạo phiếu sửa chữa mẫu (gắn technician)
-- -------------------------------------------------------------------------
INSERT INTO public.repair_orders (
  booking_id, customer_id, technician_id, received_by, device_info,
  initial_condition, status
)
SELECT booking.id, booking.customer_id, technician.id, admin_user.id,
       booking.device_model, booking.issue_description, sample.repair_status
FROM (VALUES
  ('PV-CUS-QUOC-01', 'technical1@gmail.com', 'received'),
  ('PV-CUS-MINH-01', 'techinal2@gmail.com',  'diagnosing')
) AS sample(booking_code, technician_email, repair_status)
JOIN public.bookings AS booking    ON booking.code = sample.booking_code
JOIN public.users    AS technician ON lower(technician.email) = sample.technician_email
JOIN public.users    AS admin_user ON lower(admin_user.email) = 'admin@gmail.com'
ON CONFLICT (booking_id) DO UPDATE SET
  customer_id = EXCLUDED.customer_id,
  technician_id = EXCLUDED.technician_id,
  received_by = EXCLUDED.received_by,
  device_info = EXCLUDED.device_info,
  initial_condition = EXCLUDED.initial_condition,
  status = EXCLUDED.status,
  updated_at = now();

-- -------------------------------------------------------------------------
-- Kiểm tra kết quả
-- -------------------------------------------------------------------------
SELECT full_name, email, role
FROM public.users
WHERE lower(email) IN (
  'technical1@gmail.com', 'techinal2@gmail.com',
  'quocbao@gmail.com', 'minhanh@gmail.com', 'thuha@gmail.com', 'giahan@gmail.com'
)
ORDER BY role, email;

SELECT code, customer_name, status
FROM public.bookings
WHERE code IN ('PV-CUS-QUOC-01', 'PV-CUS-MINH-01', 'PV-CUS-THUHA-01', 'PV-CUS-GIAHAN-01')
ORDER BY code;

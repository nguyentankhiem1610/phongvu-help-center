-- ============================================================================
-- BƯỚC 4: SEED DATA — Dữ liệu mẫu cho catalog
-- ============================================================================
-- Chạy SAU 01_schema.sql, 02_roles_and_policies.sql, 03_storage.sql.
-- An toàn khi chạy lại (dùng ON CONFLICT).
-- ============================================================================

-- -------------------------------------------------------------------------
-- 4.1  Dịch vụ mẫu
-- -------------------------------------------------------------------------
INSERT INTO public.services (code, name, description, base_price, is_active)
VALUES
  ('DEMO-CLEAN',    'Vệ sinh & bảo dưỡng',    'Vệ sinh quạt, khe tản nhiệt và kiểm tra hệ thống làm mát.',  250000, true),
  ('DEMO-DIAG',     'Kiểm tra & sửa chữa',    'Kiểm tra lỗi phần cứng và tư vấn phương án sửa chữa.',       150000, true),
  ('DEMO-UPGRADE',  'Nâng cấp RAM & SSD',      'Tư vấn và lắp đặt RAM, SSD tương thích với thiết bị.',       200000, true),
  ('DEMO-SOFTWARE', 'Cài đặt phần mềm',        'Cài đặt hệ điều hành, trình điều khiển và phần mềm cơ bản.', 180000, true)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  is_active = EXCLUDED.is_active,
  updated_at = now();

-- -------------------------------------------------------------------------
-- 4.2  Laptop phổ biến
-- -------------------------------------------------------------------------
INSERT INTO public.popular_laptops (brand, model_name, image_url, is_active)
VALUES
  ('ASUS',   'Vivobook 15',     NULL, true),
  ('Dell',   'Inspiron 15',     NULL, true),
  ('Lenovo', 'IdeaPad Slim 5',  NULL, true),
  ('HP',     'Pavilion 14',     NULL, true),
  ('Apple',  'MacBook Air 13',  NULL, true)
ON CONFLICT (brand, model_name) DO UPDATE SET is_active = EXCLUDED.is_active;

-- -------------------------------------------------------------------------
-- 4.3  Lỗi thường gặp
-- -------------------------------------------------------------------------
INSERT INTO public.common_issues (title, category, is_active)
VALUES
  ('Máy nóng, quạt kêu to',                'Tản nhiệt',  true),
  ('Máy chạy chậm, thường xuyên bị treo',  'Hiệu năng',  true),
  ('Không lên nguồn',                       'Nguồn',       true),
  ('Pin sụt nhanh hoặc không sạc được',     'Pin và sạc',  true),
  ('Màn hình bị sọc hoặc nhấp nháy',       'Màn hình',    true),
  ('Bàn phím có phím không hoạt động',      'Bàn phím',    true),
  ('Không kết nối được Wi-Fi',              'Mạng',        true)
ON CONFLICT (title) DO UPDATE SET
  category = EXCLUDED.category,
  is_active = EXCLUDED.is_active;

-- -------------------------------------------------------------------------
-- 4.4  Linh kiện / vật tư mẫu
-- -------------------------------------------------------------------------
INSERT INTO public.components (code, name, category, unit_price, stock_quantity, warranty_months, description, is_active)
VALUES
  ('DEMO-SSD-500', 'SSD NVMe 500GB',         'Lưu trữ',    990000,  8, 36, 'Linh kiện mẫu; cần xác nhận tương thích trước khi lắp.', true),
  ('DEMO-SSD-1TB', 'SSD NVMe 1TB',           'Lưu trữ',   1590000,  5, 36, 'Linh kiện mẫu; cần xác nhận tương thích trước khi lắp.', true),
  ('DEMO-RAM-8',   'RAM DDR4 8GB 3200MHz',   'Bộ nhớ',      490000,  3, 12, 'Linh kiện mẫu; cần xác nhận tương thích trước khi lắp.', true),
  ('DEMO-RAM-16',  'RAM DDR4 16GB 3200MHz',  'Bộ nhớ',      890000,  0, 12, 'Linh kiện mẫu; mẫu hết hàng để demo trạng thái kho.',   true),
  ('DEMO-PASTE',   'Keo tản nhiệt',          'Bảo dưỡng',   120000, 14,  0, 'Vật tư bảo dưỡng mẫu.',                                 true)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  unit_price = EXCLUDED.unit_price,
  stock_quantity = EXCLUDED.stock_quantity,
  warranty_months = EXCLUDED.warranty_months,
  description = EXCLUDED.description,
  is_active = EXCLUDED.is_active,
  updated_at = now();

-- -------------------------------------------------------------------------
-- 4.5  Đơn hàng mẫu (bookings) — không gắn customer_id
-- -------------------------------------------------------------------------
INSERT INTO public.bookings (
  code, customer_id, customer_name, email, phone_number, service_id,
  device_model, common_issue_tags, issue_description, scheduled_at,
  service_location, service_address, status
)
SELECT sample.code, NULL, sample.customer_name, sample.email, sample.phone_number, service.id,
       sample.device_model, sample.common_issue_tags, sample.issue_description,
       now() + sample.schedule_offset, sample.service_location, sample.service_address, sample.status
FROM (VALUES
  ('PV-DEMO-001', 'Nguyễn Minh Anh', 'minhanh@gmail.com',  '0901234567', 'DEMO-DIAG',
   'ASUS Vivobook 15',     ARRAY['Máy nóng, quạt kêu to']::text[],
   'Máy nóng nhanh khi mở nhiều ứng dụng.',
   interval '2 days', 'store', NULL, 'pending'),

  ('PV-DEMO-002', 'Trần Gia Hân', 'giahan@gmail.com',  '0912345678', 'DEMO-CLEAN',
   'Apple MacBook Air 13', ARRAY['Máy nóng, quạt kêu to']::text[],
   'Muốn vệ sinh và kiểm tra quạt.',
   interval '3 days', 'home', '132E Cách Mạng Tháng Tám, Quận 3, TP. Hồ Chí Minh', 'confirmed'),

  ('PV-DEMO-003', 'Lê Quốc Bảo', 'quocbao@gmail.com',  '0934567890', 'DEMO-UPGRADE',
   'Dell Inspiron 15',     ARRAY['Máy chạy chậm, thường xuyên bị treo']::text[],
   'Cần tư vấn nâng cấp SSD.',
   interval '1 day', 'store', NULL, 'in_progress'),

  ('PV-DEMO-004', 'Phạm Thu Hà', 'thuha@gmail.com', '0987654321', 'DEMO-SOFTWARE',
   'Lenovo IdeaPad Slim 5', ARRAY['Máy chạy chậm, thường xuyên bị treo']::text[],
   'Cần cài lại hệ điều hành và phần mềm văn phòng.',
   interval '-2 days', 'store', NULL, 'completed')
) AS sample(code, customer_name, email, phone_number, service_code, device_model,
            common_issue_tags, issue_description, schedule_offset, service_location, service_address, status)
JOIN public.services AS service ON service.code = sample.service_code
ON CONFLICT (code) DO UPDATE SET
  customer_name = EXCLUDED.customer_name,
  email = EXCLUDED.email,
  phone_number = EXCLUDED.phone_number,
  service_id = EXCLUDED.service_id,
  device_model = EXCLUDED.device_model,
  common_issue_tags = EXCLUDED.common_issue_tags,
  issue_description = EXCLUDED.issue_description,
  scheduled_at = EXCLUDED.scheduled_at,
  service_location = EXCLUDED.service_location,
  service_address = EXCLUDED.service_address,
  status = EXCLUDED.status,
  updated_at = now();

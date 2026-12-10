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
  ('DEMO-CLEAN',    'Vệ sinh & bảo dưỡng',             'Vệ sinh quạt, khe tản nhiệt và kiểm tra hệ thống làm mát.',                 250000, true),
  ('DEMO-DIAG',     'Kiểm tra & sửa chữa',             'Kiểm tra lỗi phần cứng và tư vấn phương án sửa chữa.',                      150000, true),
  ('DEMO-UPGRADE',  'Nâng cấp RAM & SSD',              'Tư vấn và lắp đặt RAM, SSD tương thích với thiết bị.',                      200000, true),
  ('DEMO-SOFTWARE', 'Cài đặt phần mềm',                'Cài đặt hệ điều hành, trình điều khiển và phần mềm cơ bản.',                180000, true),
  ('SRV-BATTERY',   'Thay pin laptop',                 'Kiểm tra độ chai pin, thay pin mới an toàn và cân chỉnh nguồn sạc.',        350000, true),
  ('SRV-SCREEN',    'Thay màn hình & cáp hiển thị',    'Xử lý sọc màn hình, điểm chết, thay tấm nền Full HD/IPS tương thích.',       400000, true),
  ('SRV-KEYBOARD',  'Thay bàn phím & touchpad',        'Khắc phục liệt phím, kẹt phím hoặc loạn chuột cảm ứng theo đúng dòng máy.',  280000, true),
  ('SRV-MAINBOARD', 'Sửa chữa mainboard & mạch nguồn', 'Đo đạc nguồn, xử lý lỗi không lên nguồn, chập IC hoặc thay cổng sạc.',       500000, true)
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
  ('DEMO-SSD-500',    'SSD NVMe 500GB',                         'Lưu trữ',   990000,  8, 36, 'Linh kiện mẫu; cần xác nhận tương thích trước khi lắp.', true),
  ('DEMO-SSD-1TB',    'SSD NVMe 1TB',                           'Lưu trữ',  1590000,  5, 36, 'Linh kiện mẫu; cần xác nhận tương thích trước khi lắp.', true),
  ('PV-SSD-256',      'SSD NVMe PCIe Gen3 256GB',               'Lưu trữ',   690000, 12, 36, 'Ổ cứng SSD M.2 NVMe phù hợp nâng cấp máy văn phòng.', true),
  ('PV-SSD-GEN4-1TB', 'SSD NVMe PCIe Gen4 1TB',                 'Lưu trữ',  2190000,  4, 36, 'Ổ cứng tốc độ cao cho laptop đồ họa và gaming.', true),
  ('DEMO-RAM-8',      'RAM DDR4 8GB 3200MHz',                   'Bộ nhớ',    490000,  3, 12, 'Linh kiện mẫu; cần xác nhận tương thích trước khi lắp.', true),
  ('DEMO-RAM-16',     'RAM DDR4 16GB 3200MHz',                  'Bộ nhớ',    890000,  0, 12, 'Linh kiện mẫu; mẫu hết hàng để demo trạng thái kho.', true),
  ('PV-RAM-DDR5-8',   'RAM DDR5 8GB 4800MHz Laptop',            'Bộ nhớ',    750000,  5, 36, 'Thanh RAM DDR5 nâng cấp cho các dòng laptop đời mới.', true),
  ('PV-RAM-DDR5-16',  'RAM DDR5 16GB 5600MHz Laptop',           'Bộ nhớ',   1390000,  6, 36, 'Thanh RAM DDR5 dung lượng lớn cho đa nhiệm nặng.', true),
  ('PV-BAT-3CELL',    'Pin Laptop 3-Cell Li-ion (42Wh)',        'Linh kiện', 890000,  6, 12, 'Pin thay thế tương thích nhiều dòng ASUS, Dell, HP, Lenovo.', true),
  ('PV-BAT-MAC',      'Pin MacBook Air / Pro (OEM)',            'Linh kiện',1650000,  3, 12, 'Pin thay thế cho MacBook; cần đối chiếu đúng mã máy.', true),
  ('PV-KB-STD',       'Bàn phím laptop tiêu chuẩn (LED)',       'Linh kiện', 650000,  7, 12, 'Cụm bàn phím thay thế có đèn nền, bảo hành 12 tháng.', true),
  ('PV-LCD-156-FHD',  'Màn hình 15.6" FHD IPS 144Hz',           'Linh kiện',1950000,  4, 12, 'Tấm nền Full HD IPS chống chói, tần số quét cao.', true),
  ('PV-ADAPTER-65W',  'Sạc Adapter Laptop 65W USB Type-C',      'Linh kiện', 550000, 10, 12, 'Bộ sạc chuẩn Power Delivery 65W an toàn ổn định.', true),
  ('PV-FAN-COOL',     'Quạt tản nhiệt laptop (OEM)',            'Linh kiện', 380000,  9,  6, 'Quạt làm mát CPU/GPU thay thế khi quạt kêu to hoặc kẹt trục.', true),
  ('PV-WIFI-AX',      'Card Wi-Fi 6 AX201 / AX210 M.2',         'Linh kiện', 420000,  5, 12, 'Module mạng không dây Wi-Fi 6 + Bluetooth 5.2.', true),
  ('DEMO-PASTE',      'Keo tản nhiệt',                          'Bảo dưỡng', 120000, 14,  0, 'Vật tư bảo dưỡng mẫu.', true),
  ('PV-PAD-THERMAL',  'Miếng dán tản nhiệt Thermal Pad 1.5mm',  'Bảo dưỡng',  95000, 18,  0, 'Vật tư truyền nhiệt cho VRM, SSD NVMe và chip nhớ.', true),
  ('PV-PASTE-PTM',    'Miếng dẫn nhiệt Phase Change PTM7950',   'Bảo dưỡng', 220000, 10,  0, 'Vật liệu tản nhiệt hiệu suất cao cho laptop gaming/đồ họa.', true),
  ('PV-CLEAN-KIT',    'Bộ vật tư vệ sinh & dung dịch làm sạch', 'Bảo dưỡng',  80000, 20,  0, 'Cồn kỹ thuật, chổi chống tĩnh điện và khăn microfiber.', true)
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
   interval '1 day', 'store', NULL, 'confirmed'),

  ('PV-DEMO-004', 'Phạm Thu Hà', 'thuha@gmail.com', '0987654321', 'DEMO-SOFTWARE',
   'Lenovo IdeaPad Slim 5', ARRAY['Máy chạy chậm, thường xuyên bị treo']::text[],
   'Cần cài lại hệ điều hành và phần mềm văn phòng.',
   interval '4 days', 'store', NULL, 'pending')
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

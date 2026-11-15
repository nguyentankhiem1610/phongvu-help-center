-- Sample data for local/demo use. Safe to run more than once.
-- Run schema.sql and roles_and_policies.sql first.

INSERT INTO public.services (code, name, description, base_price, is_active)
VALUES
  ('DEMO-CLEAN', 'Vệ sinh & bảo dưỡng', 'Vệ sinh quạt, khe tản nhiệt và kiểm tra hệ thống làm mát.', 250000, true),
  ('DEMO-DIAG', 'Kiểm tra & sửa chữa', 'Kiểm tra lỗi phần cứng và tư vấn phương án sửa chữa.', 150000, true),
  ('DEMO-UPGRADE', 'Nâng cấp RAM & SSD', 'Tư vấn và lắp đặt RAM, SSD tương thích với thiết bị.', 200000, true),
  ('DEMO-SOFTWARE', 'Cài đặt phần mềm', 'Cài đặt hệ điều hành, trình điều khiển và phần mềm cơ bản.', 180000, true)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  is_active = EXCLUDED.is_active,
  updated_at = now();

INSERT INTO public.popular_laptops (brand, model_name, image_url, is_active)
VALUES
  ('ASUS', 'Vivobook 15', NULL, true),
  ('Dell', 'Inspiron 15', NULL, true),
  ('Lenovo', 'IdeaPad Slim 5', NULL, true),
  ('HP', 'Pavilion 14', NULL, true),
  ('Apple', 'MacBook Air 13', NULL, true)
ON CONFLICT (brand, model_name) DO UPDATE SET is_active = EXCLUDED.is_active;

INSERT INTO public.common_issues (title, category, is_active)
VALUES
  ('Máy nóng, quạt kêu to', 'Tản nhiệt', true),
  ('Máy chạy chậm, thường xuyên bị treo', 'Hiệu năng', true),
  ('Không lên nguồn', 'Nguồn', true),
  ('Pin sụt nhanh hoặc không sạc được', 'Pin và sạc', true),
  ('Màn hình bị sọc hoặc nhấp nháy', 'Màn hình', true),
  ('Bàn phím có phím không hoạt động', 'Bàn phím', true),
  ('Không kết nối được Wi-Fi', 'Mạng', true)
ON CONFLICT (title) DO UPDATE SET
  category = EXCLUDED.category,
  is_active = EXCLUDED.is_active;

INSERT INTO public.components (code, name, category, unit_price, stock_quantity, warranty_months, description, is_active)
VALUES
  ('DEMO-SSD-500', 'SSD NVMe 500GB', 'Lưu trữ', 990000, 8, 36, 'Linh kiện mẫu; cần xác nhận tương thích trước khi lắp.', true),
  ('DEMO-SSD-1TB', 'SSD NVMe 1TB', 'Lưu trữ', 1590000, 5, 36, 'Linh kiện mẫu; cần xác nhận tương thích trước khi lắp.', true),
  ('DEMO-RAM-8', 'RAM DDR4 8GB 3200MHz', 'Bộ nhớ', 490000, 3, 12, 'Linh kiện mẫu; cần xác nhận tương thích trước khi lắp.', true),
  ('DEMO-RAM-16', 'RAM DDR4 16GB 3200MHz', 'Bộ nhớ', 890000, 0, 12, 'Linh kiện mẫu; mẫu hết hàng để demo trạng thái kho.', true),
  ('DEMO-PASTE', 'Keo tản nhiệt', 'Bảo dưỡng', 120000, 14, 0, 'Vật tư bảo dưỡng mẫu.', true)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  unit_price = EXCLUDED.unit_price,
  stock_quantity = EXCLUDED.stock_quantity,
  warranty_months = EXCLUDED.warranty_months,
  description = EXCLUDED.description,
  is_active = EXCLUDED.is_active,
  updated_at = now();

-- Customer-linked bookings and repair assignments are seeded separately by
-- seed_existing_customers.sql after the existing Supabase profiles are checked.

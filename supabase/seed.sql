-- Sample data for local/demo use. Safe to run more than once.
-- Run schema.sql and roles_and_policies.sql first. Existing projects must also
-- Run the catalog image migrations once before applying this seed.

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

INSERT INTO public.popular_laptops (brand, model_name, image_url, image_source_url, is_active)
VALUES
  ('ASUS', 'Vivobook 15', 'https://commons.wikimedia.org/wiki/Special:FilePath/Asus%20Zenbook%20UX32V-8997.jpg?width=900', 'https://commons.wikimedia.org/wiki/File:Asus_Zenbook_UX32V-8997.jpg', true),
  ('Dell', 'Inspiron 15', 'https://commons.wikimedia.org/wiki/Special:FilePath/Laptop%20PC.jpg?width=900', 'https://commons.wikimedia.org/wiki/File:Laptop_PC.jpg', true),
  ('Lenovo', 'IdeaPad Slim 5', 'https://commons.wikimedia.org/wiki/Special:FilePath/Lenovo%20G500s%20laptop-2903.jpg?width=900', 'https://commons.wikimedia.org/wiki/File:Lenovo_G500s_laptop-2903.jpg', true),
  ('HP', 'Pavilion 14', 'https://commons.wikimedia.org/wiki/Special:FilePath/HP%20Pavilion%2015%20cs3095nr.jpg?width=900', 'https://commons.wikimedia.org/wiki/File:HP_Pavilion_15_cs3095nr.jpg', true),
  ('Apple', 'MacBook Air 13', 'https://commons.wikimedia.org/wiki/Special:FilePath/Macbook.jpg?width=900', 'https://commons.wikimedia.org/wiki/File:Macbook.jpg', true)
ON CONFLICT (brand, model_name) DO UPDATE SET
  image_url = EXCLUDED.image_url,
  image_source_url = EXCLUDED.image_source_url,
  is_active = EXCLUDED.is_active;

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

INSERT INTO public.components (code, name, category, unit_price, stock_quantity, warranty_months, description, image_url, image_source_url, is_active)
VALUES
  ('DEMO-SSD-500', 'SSD SATA 500GB (ảnh tham khảo)', 'Lưu trữ', 990000, 8, 36, 'Ảnh minh họa SSD SATA; kiểm tra chuẩn và kích thước trước khi thay.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Sf-ssd.jpg?width=900', 'https://commons.wikimedia.org/wiki/File:Sf-ssd.jpg', true),
  ('DEMO-SSD-1TB', 'SSD NVMe 1TB (ảnh tham khảo)', 'Lưu trữ', 1590000, 5, 36, 'Ảnh minh họa SSD; kiểm tra chuẩn giao tiếp và kích thước tương thích.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Sf-ssd.jpg?width=900', 'https://commons.wikimedia.org/wiki/File:Sf-ssd.jpg', true),
  ('DEMO-RAM-8', 'RAM laptop 8GB (ảnh tham khảo)', 'Bộ nhớ', 490000, 3, 12, 'Ảnh minh họa RAM laptop; cần xác nhận thế hệ và tốc độ hỗ trợ.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Samsung-1GB-DDR2-Laptop-RAM.jpg?width=900', 'https://commons.wikimedia.org/wiki/File:Samsung-1GB-DDR2-Laptop-RAM.jpg', true),
  ('DEMO-RAM-16', 'RAM laptop 16GB (ảnh tham khảo)', 'Bộ nhớ', 890000, 0, 12, 'Ảnh minh họa RAM laptop; cần xác nhận thế hệ và tốc độ hỗ trợ.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Samsung-1GB-DDR2-Laptop-RAM.jpg?width=900', 'https://commons.wikimedia.org/wiki/File:Samsung-1GB-DDR2-Laptop-RAM.jpg', true),
  ('DEMO-PASTE', 'Keo tản nhiệt (ảnh tham khảo)', 'Bảo dưỡng', 120000, 14, 0, 'Ảnh minh họa keo tản nhiệt dùng khi vệ sinh và bảo dưỡng.', 'https://commons.wikimedia.org/wiki/Special:FilePath/Hutixi%20HT-GY260%20thermal%20paste.jpg?width=900', 'https://commons.wikimedia.org/wiki/File:Hutixi_HT-GY260_thermal_paste.jpg', true)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  unit_price = EXCLUDED.unit_price,
  stock_quantity = EXCLUDED.stock_quantity,
  warranty_months = EXCLUDED.warranty_months,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  image_source_url = EXCLUDED.image_source_url,
  is_active = EXCLUDED.is_active,
  updated_at = now();

-- Customer-linked bookings and repair assignments are seeded separately by
-- seed_existing_customers.sql after the existing Supabase profiles are checked.

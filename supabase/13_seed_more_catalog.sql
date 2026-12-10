-- ============================================================================
-- BƯỚC 13: BỔ SUNG DANH MỤC DỊCH VỤ SỬA CHỮA VÀ LINH KIỆN / VẬT TƯ
-- ============================================================================
-- Chạy sau 01_schema.sql và 04_seed.sql (an toàn khi chạy lại nhiều lần).
-- Dùng ON CONFLICT (code) DO UPDATE nên không ảnh hưởng lịch hẹn hay phiếu cũ.
-- ============================================================================

-- -------------------------------------------------------------------------
-- 13.1  Bổ sung dịch vụ sửa chữa theo nhóm lỗi phổ biến
-- -------------------------------------------------------------------------
INSERT INTO public.services (code, name, description, base_price, is_active)
VALUES
  ('SRV-BATTERY',   'Thay pin laptop',               'Kiểm tra độ chai pin, thay pin mới an toàn và cân chỉnh nguồn sạc.',          350000, true),
  ('SRV-SCREEN',    'Thay màn hình & cáp hiển thị',  'Xử lý sọc màn hình, điểm chết, thay tấm nền Full HD/IPS tương thích.',         400000, true),
  ('SRV-KEYBOARD',  'Thay bàn phím & touchpad',      'Khắc phục liệt phím, kẹt phím hoặc loạn chuột cảm ứng theo đúng dòng máy.',    280000, true),
  ('SRV-MAINBOARD', 'Sửa chữa mainboard & mạch nguồn', 'Đo đạc nguồn, xử lý lỗi không lên nguồn, chập IC hoặc thay cổng sạc.',       500000, true)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  base_price = EXCLUDED.base_price,
  is_active = EXCLUDED.is_active,
  updated_at = now();

-- -------------------------------------------------------------------------
-- 13.2  Bổ sung linh kiện / vật tư cho 4 danh mục (Lưu trữ, Bộ nhớ, Linh kiện, Bảo dưỡng)
-- -------------------------------------------------------------------------
INSERT INTO public.components (code, name, category, unit_price, stock_quantity, warranty_months, description, is_active)
VALUES
  -- Lưu trữ
  ('PV-SSD-256',      'SSD NVMe PCIe Gen3 256GB',               'Lưu trữ',   690000,  12, 36, 'Ổ cứng SSD M.2 NVMe phù hợp nâng cấp máy văn phòng.', true),
  ('PV-SSD-GEN4-1TB', 'SSD NVMe PCIe Gen4 1TB',                 'Lưu trữ',  2190000,   4, 36, 'Ổ cứng tốc độ cao cho laptop đồ họa và gaming.', true),

  -- Bộ nhớ
  ('PV-RAM-DDR5-8',   'RAM DDR5 8GB 4800MHz Laptop',            'Bộ nhớ',    750000,   5, 36, 'Thanh RAM DDR5 nâng cấp cho các dòng laptop đời mới.', true),
  ('PV-RAM-DDR5-16',  'RAM DDR5 16GB 5600MHz Laptop',           'Bộ nhớ',   1390000,   6, 36, 'Thanh RAM DDR5 dung lượng lớn cho đa nhiệm nặng.', true),

  -- Linh kiện
  ('PV-BAT-3CELL',    'Pin Laptop 3-Cell Li-ion (42Wh)',        'Linh kiện',  890000,   6, 12, 'Pin thay thế tương thích nhiều dòng ASUS, Dell, HP, Lenovo.', true),
  ('PV-BAT-MAC',      'Pin MacBook Air / Pro (OEM)',            'Linh kiện', 1650000,   3, 12, 'Pin thay thế cho MacBook; cần đối chiếu đúng mã máy.', true),
  ('PV-KB-STD',       'Bàn phím laptop tiêu chuẩn (LED)',       'Linh kiện',  650000,   7, 12, 'Cụm bàn phím thay thế có đèn nền, bảo hành 12 tháng.', true),
  ('PV-LCD-156-FHD',  'Màn hình 15.6" FHD IPS 144Hz',           'Linh kiện', 1950000,   4, 12, 'Tấm nền Full HD IPS chống chói, tần số quét cao.', true),
  ('PV-ADAPTER-65W',  'Sạc Adapter Laptop 65W USB Type-C',      'Linh kiện',  550000,  10, 12, 'Bộ sạc chuẩn Power Delivery 65W an toàn ổn định.', true),
  ('PV-FAN-COOL',     'Quạt tản nhiệt laptop (OEM)',            'Linh kiện',  380000,   9,  6, 'Quạt làm mát CPU/GPU thay thế khi quạt kêu to hoặc kẹt trục.', true),
  ('PV-WIFI-AX',      'Card Wi-Fi 6 AX201 / AX210 M.2',         'Linh kiện',  420000,   5, 12, 'Module mạng không dây Wi-Fi 6 + Bluetooth 5.2.', true),

  -- Bảo dưỡng
  ('PV-PAD-THERMAL',  'Miếng dán tản nhiệt Thermal Pad 1.5mm',  'Bảo dưỡng',   95000,  18,  0, 'Vật tư truyền nhiệt cho VRM, SSD NVMe và chip nhớ.', true),
  ('PV-PASTE-PTM',    'Miếng dẫn nhiệt Phase Change PTM7950',   'Bảo dưỡng',  220000,  10,  0, 'Vật liệu tản nhiệt hiệu suất cao cho laptop gaming/đồ họa.', true),
  ('PV-CLEAN-KIT',    'Bộ vật tư vệ sinh & dung dịch làm sạch', 'Bảo dưỡng',   80000,  20,  0, 'Cồn kỹ thuật, chổi chống tĩnh điện và khăn microfiber.', true)
ON CONFLICT (code) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  unit_price = EXCLUDED.unit_price,
  stock_quantity = EXCLUDED.stock_quantity,
  warranty_months = EXCLUDED.warranty_months,
  description = EXCLUDED.description,
  is_active = EXCLUDED.is_active,
  updated_at = now();

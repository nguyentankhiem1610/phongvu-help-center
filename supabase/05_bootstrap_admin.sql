-- ============================================================================
-- BƯỚC 5: BOOTSTRAP ADMIN — Nâng cấp tài khoản đầu tiên thành Admin
-- ============================================================================
-- Chạy SAU khi đã đăng ký tài khoản admin@gmail.com trên app
-- và đã chạy 02_roles_and_policies.sql (để trigger tạo profile).
--
-- ⚠️  THAY 'admin@gmail.com' bằng email thật bạn đã đăng ký!
-- ⚠️  Chỉ chạy 1 lần duy nhất khi chưa có admin nào.
-- ============================================================================

DO $$
DECLARE
  target_id     uuid;
  target_active boolean;
BEGIN
  -- Tìm tài khoản cần nâng quyền
  SELECT id, is_active
    INTO target_id, target_active
  FROM public.users
  WHERE lower(email) = lower('admin@gmail.com');   -- ← ĐỔI EMAIL Ở ĐÂY

  IF target_id IS NULL THEN
    RAISE EXCEPTION 'Không tìm thấy hồ sơ admin@gmail.com trong public.users. '
                     'Hãy đăng ký tài khoản này trên app trước, '
                     'rồi chạy lại script.';
  END IF;

  IF NOT target_active THEN
    RAISE EXCEPTION 'Tài khoản admin@gmail.com đang bị vô hiệu hóa. '
                     'Hãy kích hoạt trước khi bootstrap.';
  END IF;

  -- Kiểm tra đã có admin khác chưa
  IF EXISTS (
    SELECT 1 FROM public.users
    WHERE role = 'admin' AND is_active AND id <> target_id
  ) THEN
    RAISE EXCEPTION 'Đã có admin đang hoạt động. '
                     'Hãy dùng trang Tài khoản & phân quyền để đổi vai trò.';
  END IF;

  -- Nâng quyền
  UPDATE public.users
  SET role = 'admin', updated_at = now()
  WHERE id = target_id;
END;
$$;

-- Kiểm tra kết quả
SELECT id, full_name, email, role, is_active
FROM public.users
WHERE lower(email) = lower('admin@gmail.com');

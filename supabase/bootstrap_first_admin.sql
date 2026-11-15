-- One-time bootstrap for the first application administrator.
-- Run schema.sql and roles_and_policies.sql first, using the Supabase SQL Editor.
-- This changes public.users.role; it does not modify auth.users or JWT metadata.

DO $$
DECLARE
  target_id uuid;
  target_active boolean;
BEGIN
  SELECT id, is_active
    INTO target_id, target_active
  FROM public.users
  WHERE lower(email) = lower('admin@gmail.com');

  IF target_id IS NULL THEN
    RAISE EXCEPTION 'Không tìm thấy hồ sơ admin@gmail.com trong public.users. Hãy chạy roles_and_policies.sql để đồng bộ hồ sơ Auth trước.';
  END IF;

  IF NOT target_active THEN
    RAISE EXCEPTION 'Tài khoản admin@gmail.com đang bị vô hiệu hóa. Hãy kích hoạt tài khoản trước khi bootstrap.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.users
    WHERE role = 'admin' AND is_active AND id <> target_id
  ) THEN
    RAISE EXCEPTION 'Đã có admin đang hoạt động. Hãy dùng trang Tài khoản & phân quyền để đổi vai trò.';
  END IF;

  UPDATE public.users
  SET role = 'admin', updated_at = now()
  WHERE id = target_id;
END;
$$;

SELECT id, full_name, email, role, is_active
FROM public.users
WHERE lower(email) = lower('admin@gmail.com');

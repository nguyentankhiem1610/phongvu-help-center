-- ============================================================================
-- BƯỚC 10: TRA CỨU LỊCH HẸN BẰNG SỐ ĐIỆN THOẠI
-- ============================================================================
-- Chạy sau 01_schema.sql và 02_roles_and_policies.sql. Có thể chạy lại an toàn.
-- Hàm chỉ trả ID lịch hẹn mà role hiện tại đã được phép xem.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.lookup_bookings_by_phone(p_phone text)
RETURNS TABLE (booking_id uuid, booking_code text, scheduled_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_role text := private.current_role();
  v_phone_digits text := pg_catalog.regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_phone text;
BEGIN
  IF auth.uid() IS NULL OR v_role IS NULL OR v_role NOT IN ('admin', 'technician', 'customer') THEN
    RAISE EXCEPTION 'Vui lòng đăng nhập bằng tài khoản có quyền tra cứu.'
      USING ERRCODE = '42501';
  END IF;

  v_phone := CASE
    WHEN pg_catalog.left(v_phone_digits, 4) = '0084' THEN '0' || pg_catalog.substr(v_phone_digits, 5)
    WHEN pg_catalog.left(v_phone_digits, 2) = '84' AND pg_catalog.length(v_phone_digits) BETWEEN 11 AND 12 THEN '0' || pg_catalog.substr(v_phone_digits, 3)
    ELSE v_phone_digits
  END;

  IF pg_catalog.length(v_phone) < 8 OR pg_catalog.length(v_phone) > 20 THEN
    RAISE EXCEPTION 'Số điện thoại cần có từ 8 đến 20 chữ số.'
      USING ERRCODE = '22023';
  END IF;

  RETURN QUERY
  SELECT b.id, b.code, b.scheduled_at
  FROM public.bookings AS b
  WHERE CASE
      WHEN pg_catalog.left(pg_catalog.regexp_replace(coalesce(b.phone_number, ''), '[^0-9]', '', 'g'), 4) = '0084'
        THEN '0' || pg_catalog.substr(pg_catalog.regexp_replace(coalesce(b.phone_number, ''), '[^0-9]', '', 'g'), 5)
      WHEN pg_catalog.left(pg_catalog.regexp_replace(coalesce(b.phone_number, ''), '[^0-9]', '', 'g'), 2) = '84'
        AND pg_catalog.length(pg_catalog.regexp_replace(coalesce(b.phone_number, ''), '[^0-9]', '', 'g')) BETWEEN 11 AND 12
        THEN '0' || pg_catalog.substr(pg_catalog.regexp_replace(coalesce(b.phone_number, ''), '[^0-9]', '', 'g'), 3)
      ELSE pg_catalog.regexp_replace(coalesce(b.phone_number, ''), '[^0-9]', '', 'g')
    END = v_phone
    AND (
      v_role = 'admin'
      OR (v_role = 'customer' AND b.customer_id = auth.uid())
      OR (v_role = 'technician' AND EXISTS (
        SELECT 1 FROM public.repair_orders AS ro
        WHERE ro.booking_id = b.id AND ro.technician_id = auth.uid()
      ))
    )
  ORDER BY b.scheduled_at DESC
  LIMIT 20;
END;
$$;

REVOKE ALL ON FUNCTION public.lookup_bookings_by_phone(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_bookings_by_phone(text) TO authenticated;

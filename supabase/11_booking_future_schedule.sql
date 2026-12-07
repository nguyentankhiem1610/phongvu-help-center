-- ============================================================================
-- BƯỚC 11: CHẶN TẠO LỊCH HẸN Ở THỜI ĐIỂM QUÁ KHỨ
-- ============================================================================
-- Chạy sau 01_schema.sql và 02_roles_and_policies.sql.
-- Dùng BEFORE INSERT trigger thay cho CHECK constraint để không làm lỗi các
-- lệnh UPDATE trạng thái lịch sử cũ hoặc dữ liệu mẫu lịch sử từ seed SQL.
-- ============================================================================

CREATE OR REPLACE FUNCTION private.validate_booking_schedule()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF private.current_role() = 'customer' AND NEW.scheduled_at <= now() THEN
    RAISE EXCEPTION 'Thời gian hẹn phải ở tương lai. Vui lòng chọn ngày hoặc khung giờ khác.'
      USING ERRCODE = '22023';
  END IF;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.validate_booking_schedule() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS phongvu_booking_future_schedule ON public.bookings;
CREATE TRIGGER phongvu_booking_future_schedule
BEFORE INSERT ON public.bookings
FOR EACH ROW EXECUTE FUNCTION private.validate_booking_schedule();

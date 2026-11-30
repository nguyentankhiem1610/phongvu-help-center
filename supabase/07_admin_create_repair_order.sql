-- ============================================================================
-- BƯỚC 7: TIẾP NHẬN LỊCH HẸN VÀ GIAO PHIẾU SỬA CHỮA CHO KỸ THUẬT VIÊN
-- ============================================================================
-- Chạy sau 01_schema.sql và 02_roles_and_policies.sql.
-- RPC thực hiện tạo phiếu, chuyển trạng thái lịch và ghi lịch sử trong cùng
-- một transaction để không tạo phiếu thiếu hoặc cập nhật trạng thái dở dang.
-- An toàn khi chạy lại.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.admin_create_repair_order(
  p_booking_id uuid,
  p_technician_id uuid
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_booking public.bookings%ROWTYPE;
  v_technician public.users%ROWTYPE;
  v_admin_name text;
  v_order public.repair_orders%ROWTYPE;
BEGIN
  IF auth.uid() IS NULL OR private.current_role() IS DISTINCT FROM 'admin' THEN
    RAISE EXCEPTION 'Chỉ quản trị viên đang hoạt động mới được tiếp nhận và phân công lịch hẹn.'
      USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_booking
  FROM public.bookings
  WHERE id = p_booking_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không tìm thấy lịch hẹn.' USING ERRCODE = 'P0002';
  END IF;

  IF v_booking.status NOT IN ('pending', 'confirmed') THEN
    RAISE EXCEPTION 'Chỉ có thể tiếp nhận lịch đang chờ hoặc đã xác nhận.'
      USING ERRCODE = '22023';
  END IF;

  IF EXISTS (SELECT 1 FROM public.repair_orders WHERE booking_id = p_booking_id) THEN
    RAISE EXCEPTION 'Lịch hẹn này đã có phiếu sửa chữa.' USING ERRCODE = '23505';
  END IF;

  SELECT * INTO v_technician
  FROM public.users
  WHERE id = p_technician_id
    AND role = 'technician'
    AND is_active
  FOR SHARE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Kỹ thuật viên không tồn tại hoặc đang bị tạm ngưng.'
      USING ERRCODE = '22023';
  END IF;

  SELECT full_name INTO v_admin_name
  FROM public.users
  WHERE id = auth.uid() AND is_active;

  INSERT INTO public.repair_orders (
    booking_id,
    customer_id,
    technician_id,
    received_by,
    device_info,
    initial_condition,
    status
  ) VALUES (
    v_booking.id,
    v_booking.customer_id,
    v_technician.id,
    auth.uid(),
    v_booking.device_model,
    v_booking.issue_description,
    'received'
  )
  RETURNING * INTO v_order;

  UPDATE public.bookings
  SET status = 'in_progress',
      confirmed_by = coalesce(confirmed_by, auth.uid()),
      confirmed_at = coalesce(confirmed_at, now()),
      updated_at = now()
  WHERE id = v_booking.id;

  INSERT INTO public.service_events (
    booking_id,
    repair_order_id,
    actor_id,
    actor_name,
    event_type,
    old_status,
    new_status,
    message,
    customer_visible
  ) VALUES (
    v_booking.id,
    v_order.id,
    auth.uid(),
    coalesce(v_admin_name, 'Quản trị viên'),
    'repair_order_created',
    v_booking.status,
    'in_progress',
    'Đã tiếp nhận thiết bị và giao phiếu sửa chữa ' || v_order.code ||
      ' cho kỹ thuật viên ' || v_technician.full_name || '.',
    true
  );

  RETURN v_order.id;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_create_repair_order(uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_create_repair_order(uuid, uuid) TO authenticated;

-- ============================================================================
-- BƯỚC 14: KHÁCH HÀNG TỪ CHỐI BÁO GIÁ VÀ HẸN LỊCH LẤY LẠI MÁY
-- ============================================================================
-- Chạy sau 01_schema.sql, 02_roles_and_policies.sql, 08_technician_quotes_and_progress.sql
-- và 12_quote_validation_and_messages.sql. An toàn khi chạy lại.
-- ============================================================================

ALTER TABLE public.repair_orders
  ADD COLUMN IF NOT EXISTS pickup_scheduled_at timestamptz;

DO $$
DECLARE
  v_constraint_name text;
BEGIN
  SELECT conname INTO v_constraint_name
  FROM pg_constraint
  WHERE conrelid = 'public.repair_orders'::regclass
    AND contype = 'c'
    AND pg_get_constraintdef(oid) LIKE '%pending_approval%';

  IF v_constraint_name IS NOT NULL THEN
    EXECUTE format('ALTER TABLE public.repair_orders DROP CONSTRAINT %I', v_constraint_name);
  END IF;

  ALTER TABLE public.repair_orders
    ADD CONSTRAINT repair_orders_status_check
    CHECK (status IN ('received', 'diagnosing', 'pending_approval', 'repairing', 'completed', 'delivered', 'rejected'));
END;
$$;

CREATE OR REPLACE FUNCTION public.customer_reject_repair_quote(
  p_repair_order_id uuid,
  p_pickup_scheduled_at timestamptz,
  p_reason text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order public.repair_orders%ROWTYPE;
  v_customer_name text;
  v_reason text := nullif(left(btrim(coalesce(p_reason, '')), 500), '');
  v_pickup_text text;
BEGIN
  IF auth.uid() IS NULL OR private.current_role() IS DISTINCT FROM 'customer' THEN
    RAISE EXCEPTION 'Chỉ khách hàng đang hoạt động mới được từ chối báo giá.'
      USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_order
  FROM public.repair_orders
  WHERE id = p_repair_order_id AND customer_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không tìm thấy phiếu sửa chữa thuộc tài khoản của bạn.' USING ERRCODE = 'P0002';
  END IF;

  IF v_order.status <> 'pending_approval' OR NOT EXISTS (
    SELECT 1 FROM public.repair_order_details WHERE repair_order_id = v_order.id
  ) THEN
    RAISE EXCEPTION 'Phiếu sửa chữa hiện không ở trạng thái chờ duyệt báo giá.' USING ERRCODE = '22023';
  END IF;

  IF p_pickup_scheduled_at IS NULL OR p_pickup_scheduled_at <= now() THEN
    RAISE EXCEPTION 'Thời gian hẹn lấy lại máy phải ở tương lai.' USING ERRCODE = '22023';
  END IF;

  SELECT full_name INTO v_customer_name
  FROM public.users WHERE id = auth.uid() AND is_active;

  UPDATE public.repair_orders
  SET status = 'rejected',
      pickup_scheduled_at = p_pickup_scheduled_at,
      quote_approved_by = auth.uid(),
      quote_approved_at = now(),
      quote_approval_note = v_reason,
      updated_at = now()
  WHERE id = v_order.id;

  IF v_order.booking_id IS NOT NULL THEN
    UPDATE public.bookings
    SET status = 'cancelled',
        cancellation_reason = coalesce(v_reason, 'Khách hàng từ chối sửa chữa và hẹn lấy lại máy.'),
        updated_at = now()
    WHERE id = v_order.booking_id;
  END IF;

  v_pickup_text := to_char(p_pickup_scheduled_at AT TIME ZONE 'Asia/Ho_Chi_Minh', 'HH24:MI DD/MM/YYYY');

  INSERT INTO public.service_events (
    booking_id, repair_order_id, actor_id, actor_name, event_type,
    old_status, new_status, message, customer_visible
  ) VALUES (
    v_order.booking_id,
    v_order.id,
    auth.uid(),
    coalesce(v_customer_name, 'Khách hàng'),
    'quote_rejected',
    v_order.status,
    'rejected',
    'Khách hàng từ chối sửa chữa và hẹn lấy lại máy lúc ' || v_pickup_text ||
      CASE WHEN v_reason IS NOT NULL THEN '. Lý do: ' || v_reason ELSE '.' END,
    true
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.technician_update_repair_status(
  p_repair_order_id uuid,
  p_new_status text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order public.repair_orders%ROWTYPE;
  v_technician_name text;
  v_message text;
BEGIN
  IF auth.uid() IS NULL OR private.current_role() IS DISTINCT FROM 'technician' THEN
    RAISE EXCEPTION 'Chỉ kỹ thuật viên đang hoạt động mới được cập nhật tiến độ.'
      USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_order
  FROM public.repair_orders
  WHERE id = p_repair_order_id AND technician_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không tìm thấy phiếu sửa chữa được giao cho bạn.' USING ERRCODE = 'P0002';
  END IF;

  IF NOT (
    (v_order.status = 'received' AND p_new_status = 'diagnosing')
    OR (v_order.status = 'diagnosing' AND p_new_status = 'pending_approval'
        AND EXISTS (SELECT 1 FROM public.repair_order_details WHERE repair_order_id = v_order.id))
    OR (v_order.status = 'repairing' AND p_new_status = 'completed')
    OR (v_order.status IN ('completed', 'rejected') AND p_new_status = 'delivered')
  ) THEN
    RAISE EXCEPTION 'Bước tiến độ không hợp lệ. Hãy gửi báo giá để khách duyệt trước khi sửa.'
      USING ERRCODE = '22023';
  END IF;

  SELECT full_name INTO v_technician_name
  FROM public.users WHERE id = auth.uid() AND is_active;

  v_message := CASE
    WHEN p_new_status = 'diagnosing' THEN 'Kỹ thuật viên bắt đầu kiểm tra thiết bị.'
    WHEN p_new_status = 'pending_approval' THEN 'Báo giá đã sẵn sàng và đang chờ khách hàng duyệt.'
    WHEN p_new_status = 'completed' THEN 'Kỹ thuật viên đã hoàn tất sửa chữa.'
    WHEN v_order.status = 'rejected' AND p_new_status = 'delivered' THEN 'Thiết bị chưa sửa đã được bàn giao lại cho khách hàng.'
    WHEN p_new_status = 'delivered' THEN 'Thiết bị đã được bàn giao cho khách hàng.'
  END;

  UPDATE public.repair_orders
  SET status = p_new_status,
      completed_at = CASE
        WHEN p_new_status = 'completed' THEN now()
        WHEN p_new_status = 'delivered' THEN coalesce(completed_at, now())
        ELSE completed_at
      END,
      delivered_at = CASE WHEN p_new_status = 'delivered' THEN now() ELSE delivered_at END,
      updated_at = now()
  WHERE id = v_order.id;

  IF p_new_status = 'completed' AND v_order.booking_id IS NOT NULL THEN
    UPDATE public.bookings SET status = 'completed', updated_at = now()
    WHERE id = v_order.booking_id;
  END IF;

  INSERT INTO public.service_events (
    booking_id, repair_order_id, actor_id, actor_name, event_type,
    old_status, new_status, message, customer_visible
  ) VALUES (
    v_order.booking_id, v_order.id, auth.uid(), coalesce(v_technician_name, 'Kỹ thuật viên'),
    'repair_status_updated', v_order.status, p_new_status, v_message, true
  );
END;
$$;

REVOKE ALL ON FUNCTION public.customer_reject_repair_quote(uuid, timestamptz, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.technician_update_repair_status(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.customer_reject_repair_quote(uuid, timestamptz, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.technician_update_repair_status(uuid, text) TO authenticated;

-- ============================================================================
-- BƯỚC 8: BÁO GIÁ, DUYỆT BÁO GIÁ VÀ TIẾN ĐỘ PHIẾU SỬA CHỮA
-- ============================================================================
-- Chạy sau 01_schema.sql và 02_roles_and_policies.sql.
-- Các RPC xác thực vai trò/quyền sở hữu và ghi lịch sử cùng transaction.
-- An toàn khi chạy lại.
-- ============================================================================

-- Không cho client sửa trực tiếp tổng tiền, trạng thái hoặc các dòng báo giá.
-- Các thay đổi này phải đi qua RPC để giữ tổng tiền và lịch sử đồng bộ.
REVOKE UPDATE (status, total_amount, initial_condition, device_images, completed_at, delivered_at, updated_at)
  ON TABLE public.repair_orders FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON TABLE public.repair_order_details FROM authenticated;

CREATE OR REPLACE FUNCTION public.technician_save_repair_quote(
  p_repair_order_id uuid,
  p_items jsonb
)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order public.repair_orders%ROWTYPE;
  v_technician_name text;
  v_total numeric(18,2);
  v_item_count integer;
BEGIN
  IF auth.uid() IS NULL OR private.current_role() IS DISTINCT FROM 'technician' THEN
    RAISE EXCEPTION 'Chỉ kỹ thuật viên đang hoạt động mới được lập báo giá.'
      USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_order
  FROM public.repair_orders
  WHERE id = p_repair_order_id AND technician_id = auth.uid()
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không tìm thấy phiếu sửa chữa được giao cho bạn.' USING ERRCODE = 'P0002';
  END IF;
  IF v_order.status NOT IN ('diagnosing', 'pending_approval') THEN
    RAISE EXCEPTION 'Chỉ có thể lập hoặc cập nhật báo giá khi đang kiểm tra hoặc chờ khách duyệt.'
      USING ERRCODE = '22023';
  END IF;
  IF p_items IS NULL OR jsonb_typeof(p_items) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Danh sách báo giá không hợp lệ.' USING ERRCODE = '22023';
  END IF;

  v_item_count := jsonb_array_length(p_items);
  IF v_item_count < 1 OR v_item_count > 50 THEN
    RAISE EXCEPTION 'Báo giá cần có từ 1 đến 50 hạng mục.' USING ERRCODE = '22023';
  END IF;

  SELECT full_name INTO v_technician_name
  FROM public.users WHERE id = auth.uid() AND is_active;

  DELETE FROM public.repair_order_details WHERE repair_order_id = v_order.id;

  INSERT INTO public.repair_order_details (
    repair_order_id, item_name, quantity, unit_price, warranty_months, note
  )
  SELECT v_order.id, item.item_name, item.quantity, item.unit_price,
         coalesce(item.warranty_months, 0), item.note
  FROM jsonb_to_recordset(p_items) AS item(
    item_name text,
    quantity integer,
    unit_price numeric,
    warranty_months integer,
    note text
  );

  SELECT coalesce(sum(line_total), 0) INTO v_total
  FROM public.repair_order_details WHERE repair_order_id = v_order.id;

  UPDATE public.repair_orders
  SET total_amount = v_total, status = 'pending_approval', updated_at = now()
  WHERE id = v_order.id;

  IF v_order.booking_id IS NOT NULL THEN
    UPDATE public.bookings
    SET status = 'quoted', updated_at = now()
    WHERE id = v_order.booking_id AND status IN ('in_progress', 'quoted');
  END IF;

  INSERT INTO public.service_events (
    booking_id, repair_order_id, actor_id, actor_name, event_type,
    old_status, new_status, message, customer_visible
  ) VALUES (
    v_order.booking_id, v_order.id, auth.uid(), coalesce(v_technician_name, 'Kỹ thuật viên'),
    'quote_submitted', v_order.status, 'pending_approval',
    'Kỹ thuật viên đã gửi báo giá gồm ' || v_item_count || ' hạng mục, tổng cộng ' || v_total::text || ' VNĐ.',
    true
  );

  RETURN v_total;
END;
$$;

CREATE OR REPLACE FUNCTION public.customer_approve_repair_quote(
  p_repair_order_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_order public.repair_orders%ROWTYPE;
  v_customer_name text;
BEGIN
  IF auth.uid() IS NULL OR private.current_role() IS DISTINCT FROM 'customer' THEN
    RAISE EXCEPTION 'Chỉ khách hàng đang hoạt động mới được duyệt báo giá.'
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
    RAISE EXCEPTION 'Phiếu sửa chữa chưa có báo giá cần duyệt.' USING ERRCODE = '22023';
  END IF;

  SELECT full_name INTO v_customer_name
  FROM public.users WHERE id = auth.uid() AND is_active;

  UPDATE public.repair_orders
  SET status = 'repairing', quote_approved_by = auth.uid(), quote_approved_at = now(), updated_at = now()
  WHERE id = v_order.id;

  IF v_order.booking_id IS NOT NULL THEN
    UPDATE public.bookings SET status = 'approved', updated_at = now()
    WHERE id = v_order.booking_id AND status = 'quoted';
  END IF;

  INSERT INTO public.service_events (
    booking_id, repair_order_id, actor_id, actor_name, event_type,
    old_status, new_status, message, customer_visible
  ) VALUES (
    v_order.booking_id, v_order.id, auth.uid(), coalesce(v_customer_name, 'Khách hàng'),
    'quote_approved', v_order.status, 'repairing',
    'Khách hàng đã duyệt báo giá. Kỹ thuật viên có thể bắt đầu sửa chữa.', true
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
    OR (v_order.status = 'completed' AND p_new_status = 'delivered')
  ) THEN
    RAISE EXCEPTION 'Bước tiến độ không hợp lệ. Hãy gửi báo giá để khách duyệt trước khi sửa.'
      USING ERRCODE = '22023';
  END IF;

  SELECT full_name INTO v_technician_name
  FROM public.users WHERE id = auth.uid() AND is_active;

  v_message := CASE p_new_status
    WHEN 'diagnosing' THEN 'Kỹ thuật viên bắt đầu kiểm tra thiết bị.'
    WHEN 'pending_approval' THEN 'Báo giá đã sẵn sàng và đang chờ khách hàng duyệt.'
    WHEN 'completed' THEN 'Kỹ thuật viên đã hoàn tất sửa chữa.'
    WHEN 'delivered' THEN 'Thiết bị đã được bàn giao cho khách hàng.'
  END;

  UPDATE public.repair_orders
  SET status = p_new_status,
      completed_at = CASE WHEN p_new_status = 'completed' THEN now() ELSE completed_at END,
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

REVOKE ALL ON FUNCTION public.technician_save_repair_quote(uuid, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.customer_approve_repair_quote(uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.technician_update_repair_status(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.technician_save_repair_quote(uuid, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION public.customer_approve_repair_quote(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.technician_update_repair_status(uuid, text) TO authenticated;

-- ============================================================================
-- BƯỚC 12: KIỂM TRA BÁO GIÁ VÀ ĐỊNH DẠNG THÔNG BÁO
-- ============================================================================
-- Chạy sau supabase/08_technician_quotes_and_progress.sql.
-- Chỉ thay đổi RPC lưu báo giá; an toàn khi chạy lại.
-- ============================================================================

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
  v_total_text text;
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

  IF EXISTS (
    SELECT 1
    FROM jsonb_to_recordset(p_items) AS item(
      item_name text,
      quantity integer,
      unit_price numeric,
      component_id bigint
    )
    WHERE item.item_name IS NULL OR length(btrim(item.item_name)) = 0
       OR length(item.item_name) > 200
       OR item.quantity IS NULL OR item.quantity <= 0 OR item.quantity > 100
       OR item.unit_price IS NULL OR item.unit_price < 0
  ) THEN
    RAISE EXCEPTION 'Tên hạng mục không được để trống, số lượng phải từ 1 đến 100 và đơn giá không được âm.'
      USING ERRCODE = '22023';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM jsonb_to_recordset(p_items) AS item(component_id bigint)
    WHERE item.component_id IS NOT NULL
      AND NOT EXISTS (
        SELECT 1
        FROM public.components AS component
        WHERE component.id = item.component_id AND component.is_active
      )
  ) THEN
    RAISE EXCEPTION 'Linh kiện trong báo giá không còn trong danh mục hoạt động.'
      USING ERRCODE = '22023';
  END IF;

  SELECT full_name INTO v_technician_name
  FROM public.users WHERE id = auth.uid() AND is_active;

  DELETE FROM public.repair_order_details WHERE repair_order_id = v_order.id;

  INSERT INTO public.repair_order_details (
    repair_order_id, component_id, item_name, quantity, unit_price, warranty_months, note
  )
  SELECT v_order.id, item.component_id, item.item_name, item.quantity,
         coalesce(component.unit_price, item.unit_price),
         coalesce(item.warranty_months, 0), item.note
  FROM jsonb_to_recordset(p_items) AS item(
    item_name text,
    quantity integer,
    unit_price numeric,
    component_id bigint,
    warranty_months integer,
    note text
  )
  LEFT JOIN public.components AS component
    ON component.id = item.component_id AND component.is_active;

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

  v_total_text := replace(
    to_char(round(v_total), 'FM999,999,999,999,999,990'),
    ',', '.'
  );

  INSERT INTO public.service_events (
    booking_id, repair_order_id, actor_id, actor_name, event_type,
    old_status, new_status, message, customer_visible
  ) VALUES (
    v_order.booking_id, v_order.id, auth.uid(), coalesce(v_technician_name, 'Kỹ thuật viên'),
    'quote_submitted', v_order.status, 'pending_approval',
    'Kỹ thuật viên đã gửi báo giá gồm ' || v_item_count || ' hạng mục, tổng cộng ' || v_total_text || ' VNĐ.',
    true
  );

  RETURN v_total;
END;
$$;

REVOKE ALL ON FUNCTION public.technician_save_repair_quote(uuid, jsonb) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.technician_save_repair_quote(uuid, jsonb) TO authenticated;

-- ============================================================================
-- BƯỚC 2: FUNCTIONS, TRIGGERS, GRANTS & ROW LEVEL SECURITY
-- ============================================================================
-- Chạy SAU 01_schema.sql.
-- Tạo trigger tự đồng bộ profile khi đăng ký, hàm phân quyền,
-- cấp quyền truy cập bảng, và chính sách RLS cho từng role.
-- ============================================================================

-- =========================================================================
-- 2.1  Schema private — chứa các hàm nội bộ
-- =========================================================================
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO anon, authenticated;

-- =========================================================================
-- 2.2  Hàm lấy role hiện tại của người dùng đã đăng nhập
-- =========================================================================
CREATE OR REPLACE FUNCTION private.current_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT role
  FROM public.users
  WHERE id = auth.uid() AND is_active;
$$;

-- =========================================================================
-- 2.3  Trigger: tự tạo profile trong public.users khi đăng ký Auth
-- =========================================================================
CREATE OR REPLACE FUNCTION private.create_user_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.users (id, full_name, email, phone_number, role)
    VALUES (
      NEW.id,
      left(coalesce(
        nullif(btrim(NEW.raw_user_meta_data ->> 'full_name'), ''),
        nullif(split_part(NEW.email, '@', 1), ''),
        'Khách hàng'
      ), 120),
      NEW.email,
      nullif(btrim(NEW.raw_user_meta_data ->> 'phone_number'), ''),
      'customer'
    )
    ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

  ELSIF TG_OP = 'UPDATE' AND NEW.email IS DISTINCT FROM OLD.email THEN
    UPDATE public.users SET email = NEW.email, updated_at = now() WHERE id = NEW.id;
  END IF;

  RETURN NEW;
END;
$$;

-- Gắn trigger vào auth.users
DROP TRIGGER IF EXISTS phongvu_profile_after_auth_insert ON auth.users;
CREATE TRIGGER phongvu_profile_after_auth_insert
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION private.create_user_profile();

DROP TRIGGER IF EXISTS phongvu_profile_after_auth_email_update ON auth.users;
CREATE TRIGGER phongvu_profile_after_auth_email_update
AFTER UPDATE OF email ON auth.users
FOR EACH ROW EXECUTE FUNCTION private.create_user_profile();

-- Đồng bộ profile cho các tài khoản Auth đã tồn tại trước khi cài trigger
INSERT INTO public.users (id, full_name, email, phone_number, role)
SELECT
  id,
  left(coalesce(
    nullif(btrim(raw_user_meta_data ->> 'full_name'), ''),
    nullif(split_part(email, '@', 1), ''),
    'Khách hàng'
  ), 120),
  email,
  nullif(btrim(raw_user_meta_data ->> 'phone_number'), ''),
  'customer'
FROM auth.users
WHERE email IS NOT NULL
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

-- =========================================================================
-- 2.4  RPC: Admin đổi role cho user (có kiểm tra an toàn)
-- =========================================================================
CREATE OR REPLACE FUNCTION public.admin_set_user_role(p_user_id uuid, p_new_role text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  admin_count integer;
  target_role text;
BEGIN
  IF private.current_role() IS DISTINCT FROM 'admin' THEN
    RAISE EXCEPTION 'Chỉ quản trị viên mới được thay đổi vai trò.' USING ERRCODE = '42501';
  END IF;
  IF p_new_role IS NULL OR p_new_role NOT IN ('admin', 'technician', 'customer') THEN
    RAISE EXCEPTION 'Vai trò không hợp lệ.' USING ERRCODE = '22023';
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(740218, 1);

  SELECT role INTO target_role FROM public.users WHERE id = p_user_id AND is_active FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Không tìm thấy tài khoản đang hoạt động.' USING ERRCODE = 'P0002';
  END IF;

  IF p_user_id = auth.uid() AND target_role = 'admin' AND p_new_role <> 'admin' THEN
    RAISE EXCEPTION 'Không thể tự hạ quyền admin của chính mình.' USING ERRCODE = '42501';
  END IF;

  IF target_role = 'admin' AND p_new_role <> 'admin' THEN
    SELECT count(*) INTO admin_count FROM public.users WHERE role = 'admin' AND is_active;
    IF admin_count <= 1 THEN
      RAISE EXCEPTION 'Không thể hạ quyền quản trị viên cuối cùng.' USING ERRCODE = '42501';
    END IF;
  END IF;

  UPDATE public.users SET role = p_new_role, updated_at = now() WHERE id = p_user_id;
END;
$$;

-- =========================================================================
-- 2.5  Phân quyền hàm (function grants)
-- =========================================================================
REVOKE ALL ON FUNCTION private.current_role() FROM PUBLIC;
REVOKE ALL ON FUNCTION private.create_user_profile() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.current_role() TO anon, authenticated;

REVOKE ALL ON FUNCTION public.admin_set_user_role(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_user_role(uuid, text) TO authenticated;

-- =========================================================================
-- 2.6  Phân quyền bảng (table grants)
-- =========================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Xóa sạch quyền cũ
REVOKE ALL ON TABLE
  public.users, public.services, public.popular_laptops, public.common_issues,
  public.components, public.bookings, public.repair_orders,
  public.repair_order_details, public.service_events, public.technician_applications
FROM anon, authenticated;

-- Service role (backend) toàn quyền
GRANT ALL ON TABLE
  public.users, public.services, public.popular_laptops, public.common_issues,
  public.components, public.bookings, public.repair_orders,
  public.repair_order_details, public.service_events, public.technician_applications
TO service_role;

-- users
GRANT SELECT ON public.users TO authenticated;
GRANT UPDATE (full_name, phone_number, address) ON public.users TO authenticated;

-- catalog (services, popular_laptops, common_issues) — public đọc được
GRANT SELECT ON public.services, public.popular_laptops, public.common_issues TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.services, public.popular_laptops, public.common_issues TO authenticated;

-- components
GRANT SELECT ON public.components TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.components TO authenticated;

-- bookings
GRANT SELECT, INSERT ON public.bookings TO authenticated;
GRANT UPDATE (status, cancellation_reason, confirmed_by, confirmed_at, updated_at) ON public.bookings TO authenticated;

-- repair_orders
GRANT SELECT, INSERT ON public.repair_orders TO authenticated;
GRANT UPDATE (status, total_amount, initial_condition, device_images, completed_at, delivered_at, updated_at)
  ON public.repair_orders TO authenticated;

-- repair_order_details, service_events, technician_applications
GRANT SELECT, INSERT, UPDATE, DELETE ON public.repair_order_details TO authenticated;
GRANT SELECT, INSERT ON public.service_events TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.technician_applications TO authenticated;

-- sequences
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;

-- =========================================================================
-- 2.7  Bật Row Level Security cho tất cả bảng
-- =========================================================================
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.popular_laptops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.common_issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.components ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.repair_order_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.technician_applications ENABLE ROW LEVEL SECURITY;

-- =========================================================================
-- 2.8  RLS Policies — USERS
-- =========================================================================
DROP POLICY IF EXISTS users_read_self_or_admin ON public.users;
CREATE POLICY users_read_self_or_admin ON public.users FOR SELECT TO authenticated
USING (id = (SELECT auth.uid()) OR private.current_role() = 'admin');

DROP POLICY IF EXISTS users_update_self ON public.users;
CREATE POLICY users_update_self ON public.users FOR UPDATE TO authenticated
USING (id = (SELECT auth.uid()) AND private.current_role() IS NOT NULL)
WITH CHECK (id = (SELECT auth.uid()) AND private.current_role() IS NOT NULL);

-- =========================================================================
-- 2.9  RLS Policies — SERVICES
-- =========================================================================
DROP POLICY IF EXISTS services_catalog_read ON public.services;
CREATE POLICY services_catalog_read ON public.services FOR SELECT TO anon, authenticated
USING (is_active OR private.current_role() = 'admin');

DROP POLICY IF EXISTS services_admin_insert ON public.services;
CREATE POLICY services_admin_insert ON public.services FOR INSERT TO authenticated
WITH CHECK (private.current_role() = 'admin');

DROP POLICY IF EXISTS services_admin_update ON public.services;
CREATE POLICY services_admin_update ON public.services FOR UPDATE TO authenticated
USING (private.current_role() = 'admin') WITH CHECK (private.current_role() = 'admin');

DROP POLICY IF EXISTS services_admin_delete ON public.services;
CREATE POLICY services_admin_delete ON public.services FOR DELETE TO authenticated
USING (private.current_role() = 'admin');

-- =========================================================================
-- 2.10 RLS Policies — POPULAR LAPTOPS
-- =========================================================================
DROP POLICY IF EXISTS popular_laptops_catalog_read ON public.popular_laptops;
CREATE POLICY popular_laptops_catalog_read ON public.popular_laptops FOR SELECT TO anon, authenticated
USING (is_active OR private.current_role() = 'admin');

DROP POLICY IF EXISTS popular_laptops_admin_insert ON public.popular_laptops;
CREATE POLICY popular_laptops_admin_insert ON public.popular_laptops FOR INSERT TO authenticated
WITH CHECK (private.current_role() = 'admin');

DROP POLICY IF EXISTS popular_laptops_admin_update ON public.popular_laptops;
CREATE POLICY popular_laptops_admin_update ON public.popular_laptops FOR UPDATE TO authenticated
USING (private.current_role() = 'admin') WITH CHECK (private.current_role() = 'admin');

DROP POLICY IF EXISTS popular_laptops_admin_delete ON public.popular_laptops;
CREATE POLICY popular_laptops_admin_delete ON public.popular_laptops FOR DELETE TO authenticated
USING (private.current_role() = 'admin');

-- =========================================================================
-- 2.11 RLS Policies — COMMON ISSUES
-- =========================================================================
DROP POLICY IF EXISTS common_issues_catalog_read ON public.common_issues;
CREATE POLICY common_issues_catalog_read ON public.common_issues FOR SELECT TO anon, authenticated
USING (is_active OR private.current_role() = 'admin');

DROP POLICY IF EXISTS common_issues_admin_insert ON public.common_issues;
CREATE POLICY common_issues_admin_insert ON public.common_issues FOR INSERT TO authenticated
WITH CHECK (private.current_role() = 'admin');

DROP POLICY IF EXISTS common_issues_admin_update ON public.common_issues;
CREATE POLICY common_issues_admin_update ON public.common_issues FOR UPDATE TO authenticated
USING (private.current_role() = 'admin') WITH CHECK (private.current_role() = 'admin');

DROP POLICY IF EXISTS common_issues_admin_delete ON public.common_issues;
CREATE POLICY common_issues_admin_delete ON public.common_issues FOR DELETE TO authenticated
USING (private.current_role() = 'admin');

-- =========================================================================
-- 2.12 RLS Policies — COMPONENTS
-- =========================================================================
DROP POLICY IF EXISTS components_staff_read ON public.components;
CREATE POLICY components_staff_read ON public.components FOR SELECT TO authenticated
USING (private.current_role() IN ('admin', 'technician') AND (is_active OR private.current_role() = 'admin'));

DROP POLICY IF EXISTS components_admin_insert ON public.components;
CREATE POLICY components_admin_insert ON public.components FOR INSERT TO authenticated
WITH CHECK (private.current_role() = 'admin');

DROP POLICY IF EXISTS components_admin_update ON public.components;
CREATE POLICY components_admin_update ON public.components FOR UPDATE TO authenticated
USING (private.current_role() = 'admin') WITH CHECK (private.current_role() = 'admin');

DROP POLICY IF EXISTS components_admin_delete ON public.components;
CREATE POLICY components_admin_delete ON public.components FOR DELETE TO authenticated
USING (private.current_role() = 'admin');

-- =========================================================================
-- 2.13 RLS Policies — BOOKINGS
-- =========================================================================
DROP POLICY IF EXISTS bookings_read_by_role ON public.bookings;
CREATE POLICY bookings_read_by_role ON public.bookings FOR SELECT TO authenticated
USING (
  private.current_role() = 'admin'
  OR (private.current_role() = 'customer' AND customer_id = (SELECT auth.uid()))
  OR (private.current_role() = 'technician' AND EXISTS (
    SELECT 1 FROM public.repair_orders ro
    WHERE ro.booking_id = bookings.id AND ro.technician_id = (SELECT auth.uid())
  ))
);

DROP POLICY IF EXISTS bookings_create_by_role ON public.bookings;
CREATE POLICY bookings_create_by_role ON public.bookings FOR INSERT TO authenticated
WITH CHECK (
  private.current_role() = 'admin'
  OR (private.current_role() = 'customer' AND customer_id = (SELECT auth.uid())
      AND status = 'pending' AND confirmed_by IS NULL AND confirmed_at IS NULL)
);

DROP POLICY IF EXISTS bookings_update_by_role ON public.bookings;
CREATE POLICY bookings_update_by_role ON public.bookings FOR UPDATE TO authenticated
USING (
  private.current_role() = 'admin'
  OR (private.current_role() = 'customer' AND customer_id = (SELECT auth.uid()) AND status IN ('pending', 'confirmed'))
)
WITH CHECK (
  private.current_role() = 'admin'
  OR (private.current_role() = 'customer' AND customer_id = (SELECT auth.uid()) AND status = 'cancelled')
);

-- =========================================================================
-- 2.14 RLS Policies — REPAIR ORDERS
-- =========================================================================
DROP POLICY IF EXISTS repair_orders_read_by_role ON public.repair_orders;
CREATE POLICY repair_orders_read_by_role ON public.repair_orders FOR SELECT TO authenticated
USING (
  private.current_role() = 'admin'
  OR (private.current_role() = 'customer' AND customer_id = (SELECT auth.uid()))
  OR (private.current_role() = 'technician' AND technician_id = (SELECT auth.uid()))
);

DROP POLICY IF EXISTS repair_orders_admin_insert ON public.repair_orders;
CREATE POLICY repair_orders_admin_insert ON public.repair_orders FOR INSERT TO authenticated
WITH CHECK (private.current_role() = 'admin');

DROP POLICY IF EXISTS repair_orders_staff_update ON public.repair_orders;
CREATE POLICY repair_orders_staff_update ON public.repair_orders FOR UPDATE TO authenticated
USING (private.current_role() = 'admin' OR (private.current_role() = 'technician' AND technician_id = (SELECT auth.uid())))
WITH CHECK (private.current_role() = 'admin' OR (private.current_role() = 'technician' AND technician_id = (SELECT auth.uid())));

-- =========================================================================
-- 2.15 RLS Policies — REPAIR ORDER DETAILS
-- =========================================================================
DROP POLICY IF EXISTS repair_order_details_read_by_role ON public.repair_order_details;
CREATE POLICY repair_order_details_read_by_role ON public.repair_order_details FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.repair_orders ro
  WHERE ro.id = repair_order_details.repair_order_id
    AND (private.current_role() = 'admin'
      OR (private.current_role() = 'customer' AND ro.customer_id = (SELECT auth.uid()))
      OR (private.current_role() = 'technician' AND ro.technician_id = (SELECT auth.uid())))
));

DROP POLICY IF EXISTS repair_order_details_staff_insert ON public.repair_order_details;
CREATE POLICY repair_order_details_staff_insert ON public.repair_order_details FOR INSERT TO authenticated
WITH CHECK (EXISTS (
  SELECT 1 FROM public.repair_orders ro
  WHERE ro.id = repair_order_details.repair_order_id
    AND (private.current_role() = 'admin' OR (private.current_role() = 'technician' AND ro.technician_id = (SELECT auth.uid())))
));

DROP POLICY IF EXISTS repair_order_details_staff_update ON public.repair_order_details;
CREATE POLICY repair_order_details_staff_update ON public.repair_order_details FOR UPDATE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.repair_orders ro
  WHERE ro.id = repair_order_details.repair_order_id
    AND (private.current_role() = 'admin' OR (private.current_role() = 'technician' AND ro.technician_id = (SELECT auth.uid())))
))
WITH CHECK (EXISTS (
  SELECT 1 FROM public.repair_orders ro
  WHERE ro.id = repair_order_details.repair_order_id
    AND (private.current_role() = 'admin' OR (private.current_role() = 'technician' AND ro.technician_id = (SELECT auth.uid())))
));

DROP POLICY IF EXISTS repair_order_details_staff_delete ON public.repair_order_details;
CREATE POLICY repair_order_details_staff_delete ON public.repair_order_details FOR DELETE TO authenticated
USING (EXISTS (
  SELECT 1 FROM public.repair_orders ro
  WHERE ro.id = repair_order_details.repair_order_id
    AND (private.current_role() = 'admin' OR (private.current_role() = 'technician' AND ro.technician_id = (SELECT auth.uid())))
));

-- =========================================================================
-- 2.16 RLS Policies — SERVICE EVENTS
-- =========================================================================
DROP POLICY IF EXISTS service_events_read_by_role ON public.service_events;
CREATE POLICY service_events_read_by_role ON public.service_events FOR SELECT TO authenticated
USING (
  private.current_role() = 'admin'
  OR (private.current_role() = 'customer' AND customer_visible AND (
    EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = service_events.booking_id AND b.customer_id = (SELECT auth.uid()))
    OR EXISTS (SELECT 1 FROM public.repair_orders ro WHERE ro.id = service_events.repair_order_id AND ro.customer_id = (SELECT auth.uid()))
  ))
  OR (private.current_role() = 'technician' AND (
    EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = service_events.booking_id AND EXISTS (
      SELECT 1 FROM public.repair_orders ro WHERE ro.booking_id = b.id AND ro.technician_id = (SELECT auth.uid())
    ))
    OR EXISTS (SELECT 1 FROM public.repair_orders ro WHERE ro.id = service_events.repair_order_id AND ro.technician_id = (SELECT auth.uid()))
  ))
);

DROP POLICY IF EXISTS service_events_staff_insert ON public.service_events;
CREATE POLICY service_events_staff_insert ON public.service_events FOR INSERT TO authenticated
WITH CHECK (
  actor_id = (SELECT auth.uid())
  AND (
    private.current_role() = 'admin'
    OR (private.current_role() = 'technician' AND (
      EXISTS (SELECT 1 FROM public.repair_orders ro WHERE ro.id = service_events.repair_order_id AND ro.technician_id = (SELECT auth.uid()))
      OR EXISTS (SELECT 1 FROM public.bookings b WHERE b.id = service_events.booking_id AND EXISTS (
        SELECT 1 FROM public.repair_orders ro WHERE ro.booking_id = b.id AND ro.technician_id = (SELECT auth.uid())
      ))
    ))
  )
);

-- =========================================================================
-- 2.17 RLS Policies — TECHNICIAN APPLICATIONS
-- =========================================================================
DROP POLICY IF EXISTS technician_applications_read_by_role ON public.technician_applications;
CREATE POLICY technician_applications_read_by_role ON public.technician_applications FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()) OR private.current_role() = 'admin');

DROP POLICY IF EXISTS technician_applications_create_self ON public.technician_applications;
CREATE POLICY technician_applications_create_self ON public.technician_applications FOR INSERT TO authenticated
WITH CHECK (user_id = (SELECT auth.uid()) AND private.current_role() = 'customer' AND status IN ('draft', 'pending'));

DROP POLICY IF EXISTS technician_applications_update_self_or_admin ON public.technician_applications;
CREATE POLICY technician_applications_update_self_or_admin ON public.technician_applications FOR UPDATE TO authenticated
USING (private.current_role() = 'admin' OR (user_id = (SELECT auth.uid()) AND status IN ('draft', 'rejected')))
WITH CHECK (private.current_role() = 'admin' OR (user_id = (SELECT auth.uid()) AND status IN ('draft', 'pending')));

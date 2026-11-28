-- ============================================================================
-- BƯỚC 3: STORAGE — Tạo bucket lưu ảnh linh kiện
-- ============================================================================
-- Chạy SAU 02_roles_and_policies.sql (cần hàm private.current_role()).
-- Bucket public cho phép xem ảnh không cần signed URL.
-- Chỉ admin mới được upload/xóa file.
-- ============================================================================

-- Tạo bucket (5MB, chỉ JPEG/PNG/WebP)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'component-images',
  'component-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Policy: chỉ admin upload
DROP POLICY IF EXISTS component_images_admin_upload ON storage.objects;
CREATE POLICY component_images_admin_upload
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'component-images'
  AND private.current_role() = 'admin'
);

-- Policy: chỉ admin xóa
DROP POLICY IF EXISTS component_images_admin_delete ON storage.objects;
CREATE POLICY component_images_admin_delete
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'component-images'
  AND private.current_role() = 'admin'
);

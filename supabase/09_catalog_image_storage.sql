-- ============================================================================
-- BƯỚC 9: STORAGE CHO ẢNH DANH MỤC LAPTOP TRANG CHỦ
-- ============================================================================
-- Chạy sau 02_roles_and_policies.sql. Migration có thể chạy lại an toàn.
-- Bucket public để ảnh hiển thị trên trang chủ; chỉ admin được upload/xóa.
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'catalog-images',
  'catalog-images',
  true,
  5242880,
  ARRAY['image/jpeg', 'image/png', 'image/webp']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS catalog_images_admin_upload ON storage.objects;
CREATE POLICY catalog_images_admin_upload
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'catalog-images'
  AND private.current_role() = 'admin'
);

DROP POLICY IF EXISTS catalog_images_admin_delete ON storage.objects;
CREATE POLICY catalog_images_admin_delete
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'catalog-images'
  AND private.current_role() = 'admin'
);

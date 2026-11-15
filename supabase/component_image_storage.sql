-- Public read allows catalog images to render without signed URLs.
-- Only application admins may upload or delete objects from this bucket.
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

DROP POLICY IF EXISTS component_images_admin_upload ON storage.objects;
CREATE POLICY component_images_admin_upload
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'component-images'
  AND private.current_role() = 'admin'
);

DROP POLICY IF EXISTS component_images_admin_delete ON storage.objects;
CREATE POLICY component_images_admin_delete
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'component-images'
  AND private.current_role() = 'admin'
);

-- =====================================================
-- 004_storage_buckets.sql
-- IdentityOS — Storage buckets and policies
-- =====================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('project-images', 'project-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('profile-images', 'profile-images', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('cover-images', 'cover-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Project images
DROP POLICY IF EXISTS "Anyone can view project images" ON storage.objects;
CREATE POLICY "Anyone can view project images"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'project-images');

DROP POLICY IF EXISTS "Authenticated users can upload project images" ON storage.objects;
CREATE POLICY "Authenticated users can upload project images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'project-images'
  AND storage.extension(name) IN ('jpg', 'jpeg', 'png', 'webp', 'gif')
);

DROP POLICY IF EXISTS "Users can update own project images" ON storage.objects;
CREATE POLICY "Users can update own project images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'project-images' AND auth.uid() = owner)
WITH CHECK (bucket_id = 'project-images' AND auth.uid() = owner);

DROP POLICY IF EXISTS "Users can delete own project images" ON storage.objects;
CREATE POLICY "Users can delete own project images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'project-images' AND auth.uid() = owner);

-- Profile images
DROP POLICY IF EXISTS "Anyone can view profile images" ON storage.objects;
CREATE POLICY "Anyone can view profile images"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'profile-images');

DROP POLICY IF EXISTS "Authenticated users can upload profile images" ON storage.objects;
CREATE POLICY "Authenticated users can upload profile images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'profile-images'
  AND storage.extension(name) IN ('jpg', 'jpeg', 'png', 'webp')
);

DROP POLICY IF EXISTS "Users can update own profile images" ON storage.objects;
CREATE POLICY "Users can update own profile images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'profile-images' AND auth.uid() = owner)
WITH CHECK (bucket_id = 'profile-images' AND auth.uid() = owner);

DROP POLICY IF EXISTS "Users can delete own profile images" ON storage.objects;
CREATE POLICY "Users can delete own profile images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'profile-images' AND auth.uid() = owner);

-- Cover images
DROP POLICY IF EXISTS "Anyone can view cover images" ON storage.objects;
CREATE POLICY "Anyone can view cover images"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'cover-images');

DROP POLICY IF EXISTS "Authenticated users can upload cover images" ON storage.objects;
CREATE POLICY "Authenticated users can upload cover images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'cover-images'
  AND storage.extension(name) IN ('jpg', 'jpeg', 'png', 'webp')
);

DROP POLICY IF EXISTS "Users can update own cover images" ON storage.objects;
CREATE POLICY "Users can update own cover images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'cover-images' AND auth.uid() = owner)
WITH CHECK (bucket_id = 'cover-images' AND auth.uid() = owner);

DROP POLICY IF EXISTS "Users can delete own cover images" ON storage.objects;
CREATE POLICY "Users can delete own cover images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'cover-images' AND auth.uid() = owner);
-- Replace the unrestricted reports read policy with visibility-scoped access.
DROP POLICY IF EXISTS "Public read reports" ON public.reports;
DROP POLICY IF EXISTS "Public can read published reports" ON public.reports;
DROP POLICY IF EXISTS "Admins write reports" ON public.reports;

CREATE POLICY "Public read published reports"
ON public.reports
FOR SELECT
TO anon
USING (is_public = true);

CREATE POLICY "Authenticated read reports"
ON public.reports
FOR SELECT
TO authenticated
USING (
  is_public = true
  OR (select private.has_role((select auth.uid()), 'admin'::public.app_role))
);

CREATE POLICY "Admins create reports"
ON public.reports
FOR INSERT
TO authenticated
WITH CHECK ((select private.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins update reports"
ON public.reports
FOR UPDATE
TO authenticated
USING ((select private.has_role((select auth.uid()), 'admin'::public.app_role)))
WITH CHECK ((select private.has_role((select auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins delete reports"
ON public.reports
FOR DELETE
TO authenticated
USING ((select private.has_role((select auth.uid()), 'admin'::public.app_role)));

-- Remove anonymous storage reads; administrators can still read and sign media URLs.
DROP POLICY IF EXISTS "media public read" ON storage.objects;

CREATE POLICY "media admin read"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'media'
  AND (select private.has_role((select auth.uid()), 'admin'::public.app_role))
);
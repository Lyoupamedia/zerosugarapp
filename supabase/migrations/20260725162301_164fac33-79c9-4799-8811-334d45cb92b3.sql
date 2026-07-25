
-- Restrict SECURITY DEFINER function execute
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- Storage RLS: meal-photos bucket, per-user folder (user_id/filename)
CREATE POLICY "meal photos owner read" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'meal-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "meal photos owner insert" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'meal-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "meal photos owner update" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'meal-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "meal photos owner delete" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'meal-photos' AND auth.uid()::text = (storage.foldername(name))[1]);

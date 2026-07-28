
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- Move has_role out of the exposed public schema; RLS policies auto-update refs.
ALTER FUNCTION public.has_role(uuid, public.app_role) SET SCHEMA private;
REVOKE ALL ON FUNCTION private.has_role(uuid, public.app_role) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role) TO authenticated, service_role;

-- Recreate claim_first_admin in private, take user id as arg (service_role only).
DROP FUNCTION IF EXISTS public.claim_first_admin();
CREATE OR REPLACE FUNCTION private.claim_first_admin(_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE existing_admin_count INT;
BEGIN
  IF _user_id IS NULL THEN RETURN FALSE; END IF;
  SELECT COUNT(*) INTO existing_admin_count FROM public.user_roles WHERE role = 'admin';
  IF existing_admin_count = 0 THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (_user_id, 'admin')
      ON CONFLICT DO NOTHING;
    RETURN TRUE;
  END IF;
  RETURN FALSE;
END;
$$;
REVOKE ALL ON FUNCTION private.claim_first_admin(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.claim_first_admin(uuid) TO service_role;

-- Lock down the trigger-only definer function too.
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC;

-- Tighten the public lead-submission policy: replace WITH CHECK (true).
DROP POLICY IF EXISTS "Anyone submits leads" ON public.leads;
CREATE POLICY "Anyone submits leads" ON public.leads
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    char_length(btrim(name)) BETWEEN 1 AND 200
    AND email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    AND char_length(email) <= 320
    AND char_length(coalesce(message, '')) <= 5000
    AND char_length(coalesce(organization, '')) <= 200
    AND char_length(coalesce(phone, '')) <= 40
    AND status = 'new'
    AND assigned_to IS NULL
    AND last_contacted_at IS NULL
    AND closed_reason IS NULL
  );

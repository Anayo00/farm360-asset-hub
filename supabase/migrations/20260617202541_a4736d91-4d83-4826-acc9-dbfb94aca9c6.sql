
-- ====== AUDIT LOGS ======
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  actor_email text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text,
  summary text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.audit_logs TO authenticated;
GRANT ALL ON public.audit_logs TO service_role;

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admins can read audit logs" ON public.audit_logs;
CREATE POLICY "Admins can read audit logs"
  ON public.audit_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Authenticated users can write audit logs" ON public.audit_logs;
CREATE POLICY "Authenticated users can write audit logs"
  ON public.audit_logs FOR INSERT TO authenticated
  WITH CHECK (actor_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entity ON public.audit_logs (entity_type, entity_id);

-- ====== LEAD LIFECYCLE EXTENSIONS ======
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS notes text,
  ADD COLUMN IF NOT EXISTS assigned_to uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS last_contacted_at timestamptz,
  ADD COLUMN IF NOT EXISTS closed_reason text,
  ADD COLUMN IF NOT EXISTS priority text NOT NULL DEFAULT 'normal';

CREATE OR REPLACE FUNCTION public.validate_lead_transition()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  allowed text[];
BEGIN
  IF TG_OP = 'UPDATE' AND NEW.status IS DISTINCT FROM OLD.status THEN
    allowed := CASE OLD.status
      WHEN 'new' THEN ARRAY['contacted','closed']
      WHEN 'contacted' THEN ARRAY['qualified','closed','new']
      WHEN 'qualified' THEN ARRAY['closed','contacted']
      WHEN 'closed' THEN ARRAY['new','contacted']
      ELSE ARRAY['new','contacted','qualified','closed']
    END;
    IF NOT (NEW.status = ANY(allowed)) THEN
      RAISE EXCEPTION 'Invalid lead status transition: % -> %', OLD.status, NEW.status;
    END IF;
    IF NEW.status = 'contacted' AND NEW.last_contacted_at IS NULL THEN
      NEW.last_contacted_at := now();
    END IF;
    IF NEW.status = 'closed' AND OLD.closed_reason IS NULL AND NEW.closed_reason IS NULL THEN
      NEW.closed_reason := 'Marked closed';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_lead_transition ON public.leads;
CREATE TRIGGER trg_validate_lead_transition
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.validate_lead_transition();

-- ====== REPORTS EXTENSIONS ======
ALTER TABLE public.reports
  ADD COLUMN IF NOT EXISTS title text,
  ADD COLUMN IF NOT EXISTS summary text,
  ADD COLUMN IF NOT EXISTS period_label text,
  ADD COLUMN IF NOT EXISTS sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS sent_to_count integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS is_public boolean NOT NULL DEFAULT true;

-- Allow public to read published reports for the insights/reports page
DROP POLICY IF EXISTS "Public can read published reports" ON public.reports;
CREATE POLICY "Public can read published reports"
  ON public.reports FOR SELECT TO anon
  USING (is_public = true);

GRANT SELECT ON public.reports TO anon;

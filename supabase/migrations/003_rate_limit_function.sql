-- =====================================================
-- 003_rate_limit_function.sql
-- IdentityOS — Atomic contact rate limiting
-- =====================================================

CREATE OR REPLACE FUNCTION public.check_contact_rate_limit(
  p_ip_hash text,
  p_max_requests int DEFAULT 3,
  p_window_minutes int DEFAULT 10
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  recent_count int;
  window_start timestamptz;
BEGIN
  window_start := now() - (p_window_minutes || ' minutes')::interval;

  DELETE FROM public.contact_rate_limits
  WHERE created_at < window_start;

  PERFORM id FROM public.contact_rate_limits
  WHERE ip_hash = p_ip_hash
    AND created_at >= window_start
  FOR UPDATE;

  SELECT COUNT(*) INTO recent_count
  FROM public.contact_rate_limits
  WHERE ip_hash = p_ip_hash
    AND created_at >= window_start;

  IF recent_count >= p_max_requests THEN
    RETURN false;
  END IF;

  INSERT INTO public.contact_rate_limits (ip_hash)
  VALUES (p_ip_hash);

  RETURN true;
END;
$$;

GRANT EXECUTE ON FUNCTION public.check_contact_rate_limit(text, int, int) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.cleanup_old_rate_limits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM public.contact_rate_limits
  WHERE created_at < now() - interval '1 hour';
END;
$$;
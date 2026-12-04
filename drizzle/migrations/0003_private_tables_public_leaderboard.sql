DROP POLICY "Public read" ON public.scores;
DROP POLICY "Profiles are public" ON public.profiles;
REVOKE SELECT ON public.scores FROM anon;
REVOKE SELECT ON public.profiles FROM anon;
CREATE POLICY "Own scores read" ON public.scores FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.leaderboard(_level int)
RETURNS TABLE(player_name text, score int, is_me boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT b.player_name, b.score, (b.user_id IS NOT NULL AND b.user_id = auth.uid()) AS is_me
  FROM (
    SELECT DISTINCT ON (coalesce(s.user_id::text, lower(s.player_name)))
      s.player_name, s.score, s.user_id, s.created_at
    FROM public.scores s
    WHERE s.level = _level
    ORDER BY coalesce(s.user_id::text, lower(s.player_name)), s.score DESC, s.created_at
  ) b
  ORDER BY b.score DESC, b.created_at
  LIMIT 1000
$$;

CREATE OR REPLACE FUNCTION public.username_available(_name text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT NOT EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(trim(_name)))
$$;

REVOKE EXECUTE ON FUNCTION public.leaderboard(int) FROM public;
REVOKE EXECUTE ON FUNCTION public.username_available(text) FROM public;
GRANT EXECUTE ON FUNCTION public.leaderboard(int) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.username_available(text) TO anon, authenticated, service_role;
CREATE FUNCTION public.public_rooms()
RETURNS TABLE (code text, name text, mode text, style text, host_name text, player_count integer, created_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    m.code,
    m.name,
    m.mode,
    m.style,
    coalesce((SELECT mp.username FROM match_players mp WHERE mp.match_id = m.id AND mp.user_id = m.host_id), 'joueur') AS host_name,
    (SELECT count(*)::integer FROM match_players mp WHERE mp.match_id = m.id) AS player_count,
    m.created_at
  FROM matches m
  WHERE auth.uid() IS NOT NULL
    AND m.is_public
    AND m.status = 'lobby'
  ORDER BY m.created_at DESC
  LIMIT 50;
$$;

REVOKE ALL ON FUNCTION public.public_rooms() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.public_rooms() TO authenticated, service_role;
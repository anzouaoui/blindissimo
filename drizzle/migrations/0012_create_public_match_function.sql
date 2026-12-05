CREATE FUNCTION public.create_public_match(_mode text, _style text, _questions jsonb, _name text DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_code text;
  new_id uuid;
  pseudo text;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'not signed in';
  END IF;
  IF jsonb_array_length(_questions) <> 20 THEN
    RAISE EXCEPTION 'need 20 questions';
  END IF;
  SELECT username INTO pseudo FROM profiles WHERE id = auth.uid();
  LOOP
    new_code := upper(substr(md5(random()::text), 1, 6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM matches WHERE code = new_code);
  END LOOP;
  INSERT INTO matches (code, host_id, mode, style, questions, name, is_public)
  VALUES (new_code, auth.uid(), _mode, _style, _questions, nullif(left(trim(_name), 40), ''), true)
  RETURNING id INTO new_id;
  INSERT INTO match_players (match_id, user_id, username)
  VALUES (new_id, auth.uid(), coalesce(pseudo, 'joueur'));
  RETURN new_code;
END;
$$;

REVOKE ALL ON FUNCTION public.create_public_match(text, text, jsonb, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_public_match(text, text, jsonb, text) TO authenticated, service_role;
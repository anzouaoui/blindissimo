ALTER TABLE public.matches ADD COLUMN name text;
DROP FUNCTION public.create_match(text, text, jsonb);
CREATE FUNCTION public.create_match(_mode text, _style text, _questions jsonb, _name text DEFAULT NULL) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _code text; _id uuid; _pseudo text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  IF jsonb_array_length(_questions) <> 20 THEN RAISE EXCEPTION 'need 20 questions'; END IF;
  SELECT username INTO _pseudo FROM profiles WHERE id = auth.uid();
  LOOP
    _code := upper(substr(md5(random()::text), 1, 6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM matches WHERE code = _code);
  END LOOP;
  INSERT INTO matches (code, host_id, mode, style, questions, name)
  VALUES (_code, auth.uid(), _mode, _style, _questions, nullif(left(trim(_name), 40), ''))
  RETURNING id INTO _id;
  INSERT INTO match_players (match_id, user_id, username) VALUES (_id, auth.uid(), coalesce(_pseudo, 'joueur'));
  RETURN _code;
END $$;
REVOKE EXECUTE ON FUNCTION public.create_match(text, text, jsonb, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_match(text, text, jsonb, text) TO authenticated;
CREATE OR REPLACE FUNCTION public.copy_match_name() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.next_code IS NOT NULL AND OLD.next_code IS NULL THEN
    UPDATE matches SET name = NEW.name WHERE code = NEW.next_code;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER matches_copy_name AFTER UPDATE OF next_code ON public.matches FOR EACH ROW EXECUTE FUNCTION public.copy_match_name();
ALTER TABLE public.match_players ADD COLUMN ready boolean NOT NULL DEFAULT true;

CREATE OR REPLACE FUNCTION public.join_match(_code text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m matches; _name text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  SELECT * INTO m FROM matches WHERE code = upper(trim(_code)) FOR UPDATE;
  IF m.id IS NULL THEN RAISE EXCEPTION 'match introuvable'; END IF;
  IF EXISTS (SELECT 1 FROM match_players WHERE match_id = m.id AND user_id = auth.uid()) THEN
    UPDATE match_players SET ready = true WHERE match_id = m.id AND user_id = auth.uid();
    RETURN m.id;
  END IF;
  IF m.status <> 'lobby' THEN RAISE EXCEPTION 'match déjà commencé'; END IF;
  IF (SELECT count(*) FROM match_players WHERE match_id = m.id) >= 8 THEN RAISE EXCEPTION 'match complet'; END IF;
  SELECT username INTO _name FROM profiles WHERE id = auth.uid();
  INSERT INTO match_players (match_id, user_id, username) VALUES (m.id, auth.uid(), coalesce(_name, 'joueur'));
  RETURN m.id;
END $$;

CREATE OR REPLACE FUNCTION public.rematch(_match uuid, _questions jsonb) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m matches; _code text; _id uuid;
BEGIN
  SELECT * INTO m FROM matches WHERE id = _match FOR UPDATE;
  IF m.id IS NULL OR NOT EXISTS (SELECT 1 FROM match_players WHERE match_id = _match AND user_id = auth.uid()) THEN RAISE EXCEPTION 'not a participant'; END IF;
  IF m.status <> 'finished' THEN RAISE EXCEPTION 'match not finished'; END IF;
  IF m.next_code IS NOT NULL THEN RETURN m.next_code; END IF;
  IF jsonb_array_length(_questions) <> 20 THEN RAISE EXCEPTION 'need 20 questions'; END IF;
  LOOP
    _code := upper(substr(md5(random()::text), 1, 6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM matches WHERE code = _code);
  END LOOP;
  INSERT INTO matches (code, host_id, mode, style, questions) VALUES (_code, auth.uid(), m.mode, m.style, _questions) RETURNING id INTO _id;
  INSERT INTO match_players (match_id, user_id, username, ready)
    SELECT _id, mp.user_id, coalesce(pr.username, mp.username), mp.user_id = auth.uid()
    FROM match_players mp LEFT JOIN profiles pr ON pr.id = mp.user_id WHERE mp.match_id = _match;
  UPDATE matches SET next_code = _code WHERE id = _match;
  RETURN _code;
END $$;
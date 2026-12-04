CREATE TABLE public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  host_id uuid NOT NULL,
  mode text NOT NULL CHECK (mode IN ('live','async')),
  style text NOT NULL,
  status text NOT NULL DEFAULT 'lobby' CHECK (status IN ('lobby','playing','finished')),
  questions jsonb NOT NULL,
  current_index integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.match_players (
  match_id uuid NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  username text NOT NULL,
  score integer NOT NULL DEFAULT 0,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  finished_at timestamptz,
  joined_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (match_id, user_id)
);
GRANT SELECT ON public.matches TO authenticated;
GRANT SELECT ON public.match_players TO authenticated;
GRANT ALL ON public.matches TO service_role;
GRANT ALL ON public.match_players TO service_role;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_players ENABLE ROW LEVEL SECURITY;

CREATE FUNCTION public.is_match_player(_match uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.match_players WHERE match_id = _match AND user_id = auth.uid())
$$;
REVOKE EXECUTE ON FUNCTION public.is_match_player(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_match_player(uuid) TO authenticated;

CREATE POLICY "Participants read match" ON public.matches FOR SELECT TO authenticated USING (public.is_match_player(id));
CREATE POLICY "Participants read players" ON public.match_players FOR SELECT TO authenticated USING (public.is_match_player(match_id));

CREATE FUNCTION public.create_match(_mode text, _style text, _questions jsonb) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _code text; _id uuid; _name text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  IF jsonb_array_length(_questions) <> 20 THEN RAISE EXCEPTION 'need 20 questions'; END IF;
  SELECT username INTO _name FROM profiles WHERE id = auth.uid();
  LOOP
    _code := upper(substr(md5(random()::text), 1, 6));
    EXIT WHEN NOT EXISTS (SELECT 1 FROM matches WHERE code = _code);
  END LOOP;
  INSERT INTO matches (code, host_id, mode, style, questions) VALUES (_code, auth.uid(), _mode, _style, _questions) RETURNING id INTO _id;
  INSERT INTO match_players (match_id, user_id, username) VALUES (_id, auth.uid(), coalesce(_name, 'joueur'));
  RETURN _code;
END $$;

CREATE FUNCTION public.join_match(_code text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m matches; _name text;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'not signed in'; END IF;
  SELECT * INTO m FROM matches WHERE code = upper(trim(_code)) FOR UPDATE;
  IF m.id IS NULL THEN RAISE EXCEPTION 'match introuvable'; END IF;
  IF EXISTS (SELECT 1 FROM match_players WHERE match_id = m.id AND user_id = auth.uid()) THEN RETURN m.id; END IF;
  IF m.status <> 'lobby' THEN RAISE EXCEPTION 'match déjà commencé'; END IF;
  IF (SELECT count(*) FROM match_players WHERE match_id = m.id) >= 8 THEN RAISE EXCEPTION 'match complet'; END IF;
  SELECT username INTO _name FROM profiles WHERE id = auth.uid();
  INSERT INTO match_players (match_id, user_id, username) VALUES (m.id, auth.uid(), coalesce(_name, 'joueur'));
  RETURN m.id;
END $$;

CREATE FUNCTION public.start_match(_match uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE matches SET status = 'playing', current_index = 0 WHERE id = _match AND host_id = auth.uid() AND status = 'lobby';
END $$;

CREATE FUNCTION public.next_question(_match uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE matches SET current_index = current_index + 1,
    status = CASE WHEN current_index + 1 >= 20 THEN 'finished' ELSE status END
  WHERE id = _match AND host_id = auth.uid() AND status = 'playing' AND mode = 'live';
  UPDATE match_players SET finished_at = coalesce(finished_at, now())
  WHERE match_id = _match AND EXISTS (SELECT 1 FROM matches WHERE id = _match AND status = 'finished');
END $$;

CREATE FUNCTION public.submit_answer(_match uuid, _index integer, _choice text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE m matches; p match_players; _ok boolean;
BEGIN
  SELECT * INTO m FROM matches WHERE id = _match;
  SELECT * INTO p FROM match_players WHERE match_id = _match AND user_id = auth.uid() FOR UPDATE;
  IF m.id IS NULL OR p.user_id IS NULL THEN RAISE EXCEPTION 'not a participant'; END IF;
  IF m.status <> 'playing' THEN RAISE EXCEPTION 'match not running'; END IF;
  IF _index < 0 OR _index >= 20 THEN RAISE EXCEPTION 'bad index'; END IF;
  IF m.mode = 'live' AND _index <> m.current_index THEN RAISE EXCEPTION 'not current question'; END IF;
  IF m.mode = 'async' AND _index <> (SELECT count(*) FROM jsonb_object_keys(p.answers)) THEN RAISE EXCEPTION 'out of order'; END IF;
  IF p.answers ? _index::text THEN RAISE EXCEPTION 'already answered'; END IF;
  _ok := (m.questions -> _index ->> 'composer') = _choice;
  UPDATE match_players SET answers = answers || jsonb_build_object(_index::text, _choice),
    score = score + CASE WHEN _ok THEN 1 ELSE 0 END,
    finished_at = CASE WHEN m.mode = 'async' AND _index = 19 THEN now() ELSE finished_at END
  WHERE match_id = _match AND user_id = auth.uid();
  IF m.mode = 'async' AND NOT EXISTS (SELECT 1 FROM match_players WHERE match_id = _match AND finished_at IS NULL) THEN
    UPDATE matches SET status = 'finished' WHERE id = _match;
  END IF;
  RETURN _ok;
END $$;

REVOKE EXECUTE ON FUNCTION public.create_match(text,text,jsonb), public.join_match(text), public.start_match(uuid), public.next_question(uuid), public.submit_answer(uuid,integer,text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.create_match(text,text,jsonb), public.join_match(text), public.start_match(uuid), public.next_question(uuid), public.submit_answer(uuid,integer,text) TO authenticated;
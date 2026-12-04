CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL CHECK (char_length(username) BETWEEN 2 AND 24),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX profiles_username_lower_idx ON public.profiles (lower(username));
GRANT SELECT ON public.profiles TO anon, authenticated;
GRANT UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Profiles are public" ON public.profiles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE base text; candidate text; n int := 0;
BEGIN
  base := left(coalesce(nullif(trim(NEW.raw_user_meta_data->>'username'), ''),
                        nullif(split_part(coalesce(NEW.raw_user_meta_data->>'full_name', ''), ' ', 1), ''),
                        split_part(NEW.email, '@', 1), 'joueur'), 20);
  IF char_length(base) < 2 THEN base := 'joueur'; END IF;
  candidate := base;
  WHILE EXISTS (SELECT 1 FROM public.profiles WHERE lower(username) = lower(candidate)) LOOP
    n := n + 1; candidate := base || n::text;
  END LOOP;
  INSERT INTO public.profiles (id, username) VALUES (NEW.id, candidate);
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

ALTER TABLE public.scores ADD COLUMN user_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE;
CREATE INDEX scores_user_idx ON public.scores(user_id);
DROP POLICY "Public insert" ON public.scores;
REVOKE INSERT ON public.scores FROM anon;
CREATE POLICY "Players insert own scores" ON public.scores FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.scores_set_name() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  SELECT username INTO NEW.player_name FROM public.profiles WHERE id = NEW.user_id;
  IF NEW.player_name IS NULL THEN RAISE EXCEPTION 'profile missing'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER scores_set_name BEFORE INSERT ON public.scores FOR EACH ROW EXECUTE FUNCTION public.scores_set_name();
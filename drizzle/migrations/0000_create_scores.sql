CREATE TABLE public.scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text NOT NULL CHECK (char_length(player_name) BETWEEN 2 AND 24),
  level int NOT NULL CHECK (level BETWEEN 1 AND 10),
  score int NOT NULL CHECK (score BETWEEN 0 AND 20),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.scores TO anon, authenticated;
GRANT ALL ON public.scores TO service_role;
ALTER TABLE public.scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read" ON public.scores FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Public insert" ON public.scores FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE INDEX scores_level_score_idx ON public.scores(level, score DESC);
ALTER TABLE public.scores DROP CONSTRAINT scores_style_check;
ALTER TABLE public.scores ADD CONSTRAINT scores_style_check CHECK (style IN ('classical','kpop','cartoons','french'));
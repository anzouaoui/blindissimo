CREATE OR REPLACE FUNCTION public.sync_username_to_scores() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.username IS DISTINCT FROM OLD.username THEN
    UPDATE public.scores SET player_name = NEW.username WHERE user_id = NEW.id;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER profiles_sync_username AFTER UPDATE OF username ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.sync_username_to_scores();
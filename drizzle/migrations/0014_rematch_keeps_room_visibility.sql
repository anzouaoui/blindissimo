CREATE OR REPLACE FUNCTION public.copy_match_name()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.next_code IS NOT NULL AND OLD.next_code IS NULL THEN
    UPDATE matches
    SET name = NEW.name, is_public = NEW.is_public
    WHERE code = NEW.next_code;
  END IF;
  RETURN NEW;
END;
$$;
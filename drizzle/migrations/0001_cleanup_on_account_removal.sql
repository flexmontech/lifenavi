CREATE OR REPLACE FUNCTION public.remove_user_data() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  DELETE FROM public.items WHERE user_id = OLD.id;
  DELETE FROM public.ai_messages WHERE user_id = OLD.id;
  DELETE FROM public.ai_proposals WHERE user_id = OLD.id;
  DELETE FROM public.ai_usage WHERE user_id = OLD.id;
  RETURN OLD;
END; $$;
REVOKE EXECUTE ON FUNCTION public.remove_user_data() FROM public, anon, authenticated;
CREATE TRIGGER on_profile_removed AFTER DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.remove_user_data();
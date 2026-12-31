CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  time_zone text NOT NULL DEFAULT 'UTC',
  interests text[] NOT NULL DEFAULT '{}',
  ai_enabled boolean NOT NULL DEFAULT true,
  onboarded boolean NOT NULL DEFAULT false,
  assistant_memory text NOT NULL DEFAULT '',
  monthly_budget numeric,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their profile" ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE POLICY "Owners update their profile" ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, time_zone)
  VALUES (
    NEW.id,
    left(coalesce(NEW.raw_user_meta_data->>'display_name', ''), 80),
    left(coalesce(nullif(NEW.raw_user_meta_data->>'time_zone', ''), 'UTC'), 60)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  module text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('goal','task','habit','reminder','log')),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
  item_date date,
  amount numeric,
  done boolean NOT NULL DEFAULT false,
  completed_at timestamptz,
  last_done_on date,
  streak integer NOT NULL DEFAULT 0,
  source text NOT NULL DEFAULT 'manual' CHECK (source IN ('manual','assistant')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX items_user_created_idx ON public.items (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.items TO authenticated;
GRANT ALL ON public.items TO service_role;
ALTER TABLE public.items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read items" ON public.items FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Owners add items" ON public.items FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners edit items" ON public.items FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners delete items" ON public.items FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.ai_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  role text NOT NULL CHECK (role IN ('user','assistant')),
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 8000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_messages_user_created_idx ON public.ai_messages (user_id, created_at DESC);
GRANT SELECT, INSERT, DELETE ON public.ai_messages TO authenticated;
GRANT ALL ON public.ai_messages TO service_role;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read messages" ON public.ai_messages FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Owners add messages" ON public.ai_messages FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners delete messages" ON public.ai_messages FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.ai_proposals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  module text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('goal','task','habit','reminder')),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  notes text NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
  item_date date,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  item_id uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_proposals_user_created_idx ON public.ai_proposals (user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.ai_proposals TO authenticated;
GRANT ALL ON public.ai_proposals TO service_role;
ALTER TABLE public.ai_proposals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read proposals" ON public.ai_proposals FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Owners add proposals" ON public.ai_proposals FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()) AND status = 'pending' AND item_id IS NULL);
CREATE POLICY "Owners edit proposals" ON public.ai_proposals FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners delete proposals" ON public.ai_proposals FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.approve_proposal(p_id uuid) RETURNS uuid
LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE p public.ai_proposals; new_id uuid;
BEGIN
  SELECT * INTO p FROM public.ai_proposals
   WHERE id = p_id AND user_id = auth.uid() AND status = 'pending' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Suggestion is not awaiting approval'; END IF;
  INSERT INTO public.items (user_id, module, kind, title, notes, item_date, source)
  VALUES (p.user_id, p.module, p.kind, p.title, p.notes, p.item_date, 'assistant')
  RETURNING id INTO new_id;
  UPDATE public.ai_proposals SET status = 'approved', item_id = new_id WHERE id = p_id;
  RETURN new_id;
END; $$;
REVOKE EXECUTE ON FUNCTION public.approve_proposal(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.approve_proposal(uuid) TO authenticated;

CREATE TABLE public.plan_settings (
  plan text PRIMARY KEY CHECK (plan IN ('free','premium')),
  ai_messages_per_day integer NOT NULL CHECK (ai_messages_per_day >= 0),
  max_proposals integer NOT NULL CHECK (max_proposals BETWEEN 1 AND 10),
  price_cents integer,
  currency text
);
GRANT SELECT ON public.plan_settings TO anon, authenticated;
GRANT ALL ON public.plan_settings TO service_role;
ALTER TABLE public.plan_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read plan settings" ON public.plan_settings FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.plan_settings (plan, ai_messages_per_day, max_proposals) VALUES
  ('free', 10, 3),
  ('premium', 60, 6);

CREATE TABLE public.ai_usage (
  user_id uuid NOT NULL,
  day date NOT NULL,
  messages integer NOT NULL DEFAULT 0,
  input_tokens bigint NOT NULL DEFAULT 0,
  output_tokens bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day)
);
GRANT SELECT ON public.ai_usage TO authenticated;
GRANT ALL ON public.ai_usage TO service_role;
ALTER TABLE public.ai_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read usage" ON public.ai_usage FOR SELECT TO authenticated USING (user_id = (select auth.uid()));

CREATE OR REPLACE FUNCTION public.my_plan() RETURNS text
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT 'free'::text;
$$;
REVOKE EXECUTE ON FUNCTION public.my_plan() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.my_plan() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.consume_ai_allowance() RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); v_plan text; v_limit integer; v_max integer; v_used integer;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'Not signed in'; END IF;
  v_plan := public.my_plan();
  SELECT ai_messages_per_day, max_proposals INTO v_limit, v_max FROM public.plan_settings WHERE plan = v_plan;
  INSERT INTO public.ai_usage (user_id, day, messages) VALUES (uid, (now() AT TIME ZONE 'utc')::date, 0)
    ON CONFLICT (user_id, day) DO NOTHING;
  UPDATE public.ai_usage SET messages = messages + 1
   WHERE user_id = uid AND day = (now() AT TIME ZONE 'utc')::date AND messages < v_limit
   RETURNING messages INTO v_used;
  IF v_used IS NULL THEN
    RETURN jsonb_build_object('allowed', false, 'plan', v_plan, 'limit', v_limit, 'used', v_limit, 'max_proposals', v_max);
  END IF;
  RETURN jsonb_build_object('allowed', true, 'plan', v_plan, 'limit', v_limit, 'used', v_used, 'max_proposals', v_max);
END; $$;
REVOKE EXECUTE ON FUNCTION public.consume_ai_allowance() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.consume_ai_allowance() TO authenticated;
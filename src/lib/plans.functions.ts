import { createServerFn } from "@tanstack/react-start";

/** Public plan details shown on the pricing page; values live in the database so they can change without code. */
export const getPlans = createServerFn({ method: "GET" }).handler(async () => {
  const { supabasePublic } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabasePublic
    .from("plan_settings")
    .select("plan, ai_messages_per_day, max_proposals, price_cents, currency");
  if (error) {
    console.error("plan settings unavailable", error.message);
    return { plans: [], error: "unavailable" as const };
  }
  return { plans: data, error: null };
});

import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { generatePlan } from "./assistant-provider.server";
import { modules, sanitizeProposals } from "./life";

export type AssistantResult =
  | { ok: true; used: number; limit: number }
  | { ok: false; reason: "paused" | "allowance" | "unavailable"; limit?: number };

const input = z.object({
  text: z.string().trim().min(1).max(2000),
  page: z.string().max(80),
  today: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

const allowance = z.object({
  allowed: z.boolean(),
  plan: z.string(),
  limit: z.number(),
  used: z.number(),
  max_proposals: z.number(),
});

export const sendAssistantMessage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => input.parse(d))
  .handler(async ({ data, context }): Promise<AssistantResult> => {
    const { supabase, userId } = context;
    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name, interests, ai_enabled, assistant_memory, time_zone")
      .maybeSingle();
    if (profile && !profile.ai_enabled) return { ok: false, reason: "paused" };

    const consumed = await supabase.rpc("consume_ai_allowance");
    if (consumed.error) {
      console.error("allowance check failed", consumed.error.message);
      return { ok: false, reason: "unavailable" };
    }
    const quota = allowance.parse(consumed.data);
    if (!quota.allowed) return { ok: false, reason: "allowance", limit: quota.limit };
    const premium = quota.plan === "premium";

    const [history, items, pending] = await Promise.all([
      supabase
        .from("ai_messages")
        .select("role, content")
        .order("created_at", { ascending: false })
        .limit(premium ? 16 : 8),
      supabase
        .from("items")
        .select("module, kind, title, item_date, done, amount")
        .order("created_at", { ascending: false })
        .limit(premium ? 80 : 40),
      supabase
        .from("ai_proposals")
        .select("module, kind, title")
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    const areaList = modules.map((m) => `${m.id} = ${m.name}`).join("; ");
    const instructions = [
      "You are the LifeNavigator assistant: a practical, warm, professional helper for personal and family life management.",
      `Life areas (use these ids for \"module\"): ${areaList}.`,
      "Understand what the person needs, use what is already saved, and never ask again for information shown in the context or conversation.",
      "If something essential is missing, ask one short follow-up question and return no suggestions yet. Otherwise suggest concrete next steps.",
      `Return at most ${quota.max_proposals} suggestions. Each is a goal, task, habit or reminder with a short action title, optional notes, and a date (YYYY-MM-DD) only when the person gave or clearly implied one; otherwise null.`,
      "Suggestions are not saved until the person approves them. Say they are ready to review; never say anything has been saved, scheduled or changed.",
      "Do not repeat items already saved or already awaiting approval. Point out clashes, such as several commitments on one date or goals that compete for the same time.",
      "Never invent personal, financial or medical facts. Do not diagnose, prescribe, or give regulated financial advice; suggest a qualified professional where that matters.",
      "\"reply\": plain text, no markdown, under 120 words. \"memory\": an updated note of at most 120 words holding lasting facts the person has stated (circumstances, preferences, ongoing plans), merging the previous memory; never include guesses.",
    ].join("\n");

    const saved = (items.data ?? [])
      .map(
        (i) =>
          `- [${i.module}/${i.kind}${i.done ? ", done" : ""}] ${i.title}${i.item_date ? ` (${i.item_date})` : ""}${i.amount != null ? ` amount ${i.amount}` : ""}`,
      )
      .join("\n");
    const waiting = (pending.data ?? []).map((p) => `- [${p.module}/${p.kind}] ${p.title}`).join("\n");
    const ctx = [
      `Today: ${data.today}. Time zone: ${profile?.time_zone ?? "UTC"}.`,
      `Name: ${profile?.display_name || "not given"}. Chosen life areas: ${profile?.interests.join(", ") || "none chosen yet"}.`,
      `Screen currently open: ${data.page}.`,
      `Memory from earlier conversations: ${profile?.assistant_memory || "none yet"}`,
      `Saved items:\n${saved || "none yet"}`,
      `Suggestions awaiting approval:\n${waiting || "none"}`,
    ].join("\n\n");

    let plan;
    try {
      plan = await generatePlan({
        instructions,
        context: ctx,
        history: (history.data ?? [])
          .reverse()
          .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user", content: m.content })),
        message: data.text,
      });
    } catch (error) {
      console.error("assistant provider failed", error);
      // The message produced nothing, so it does not count against today's allowance.
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const day = new Date().toISOString().slice(0, 10);
      await supabaseAdmin
        .from("ai_usage")
        .update({ messages: Math.max(0, quota.used - 1) })
        .eq("user_id", userId)
        .eq("day", day);
      return { ok: false, reason: "unavailable" };
    }

    const now = Date.now();
    const saveMessages = await supabase.from("ai_messages").insert([
      { role: "user", content: data.text, created_at: new Date(now).toISOString() },
      { role: "assistant", content: plan.reply, created_at: new Date(now + 1).toISOString() },
    ]);
    if (saveMessages.error) {
      console.error("saving conversation failed", saveMessages.error.message);
      return { ok: false, reason: "unavailable" };
    }
    const proposals = sanitizeProposals(plan.proposals, quota.max_proposals);
    if (proposals.length) {
      const saveProposals = await supabase.from("ai_proposals").insert(proposals);
      if (saveProposals.error) console.error("saving suggestions failed", saveProposals.error.message);
    }
    if (plan.memory) await supabase.from("profiles").update({ assistant_memory: plan.memory }).eq("id", userId);

    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const day = new Date().toISOString().slice(0, 10);
      const { data: row } = await supabaseAdmin
        .from("ai_usage")
        .select("input_tokens, output_tokens")
        .eq("user_id", userId)
        .eq("day", day)
        .maybeSingle();
      if (row)
        await supabaseAdmin
          .from("ai_usage")
          .update({
            input_tokens: row.input_tokens + plan.inputTokens,
            output_tokens: row.output_tokens + plan.outputTokens,
          })
          .eq("user_id", userId)
          .eq("day", day);
    } catch (error) {
      console.error("usage tracking failed", error);
    }
    return { ok: true, used: quota.used, limit: quota.limit };
  });

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { checkInHabit, todayIso } from "@/lib/life";

export type Profile = Tables<"profiles">;
export type Item = Tables<"items">;
export type Message = Tables<"ai_messages">;
export type Proposal = Tables<"ai_proposals">;

function must<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(result.error.message);
  return result.data;
}

export const keys = {
  session: ["session"] as const,
  profile: ["profile"] as const,
  items: ["items"] as const,
  messages: ["ai-messages"] as const,
  proposals: ["ai-proposals"] as const,
  plan: ["plan"] as const,
};

/** Who is signed in, for controls that must follow the session. */
export function useSessionUser() {
  return useQuery({
    queryKey: keys.session,
    queryFn: async () => (await supabase.auth.getSession()).data.session?.user ?? null,
    staleTime: 60_000,
  });
}

export function useProfile() {
  return useQuery({
    queryKey: keys.profile,
    queryFn: async () => must(await supabase.from("profiles").select("*").maybeSingle()),
  });
}

export function useItems() {
  return useQuery({
    queryKey: keys.items,
    queryFn: async () =>
      must(
        await supabase
          .from("items")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id")
          .limit(500),
      ),
  });
}

export function useMessages() {
  return useQuery({
    queryKey: keys.messages,
    queryFn: async () =>
      (
        must(
          await supabase
            .from("ai_messages")
            .select("*")
            .order("created_at", { ascending: false })
            .limit(60),
        ) ?? []
      )
        .slice()
        .reverse(),
  });
}

export function useProposals() {
  return useQuery({
    queryKey: keys.proposals,
    queryFn: async () =>
      must(
        await supabase
          .from("ai_proposals")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id")
          .limit(30),
      ),
  });
}

/** Current plan, its daily assistant allowance and how much of it is used today. */
export function usePlan() {
  return useQuery({
    queryKey: keys.plan,
    queryFn: async () => {
      const plan = must(await supabase.rpc("my_plan"));
      const settings = must(await supabase.from("plan_settings").select("*")) ?? [];
      const day = new Date().toISOString().slice(0, 10);
      const usage = must(
        await supabase.from("ai_usage").select("messages").eq("day", day).maybeSingle(),
      );
      const mine = settings.find((s) => s.plan === plan);
      return {
        plan,
        settings,
        limit: mine?.ai_messages_per_day ?? 0,
        used: usage?.messages ?? 0,
      };
    },
  });
}

export function useLifeActions() {
  const qc = useQueryClient();
  const refresh = (...which: (readonly string[])[]) => () =>
    Promise.all(which.map((queryKey) => qc.invalidateQueries({ queryKey })));

  const addItem = useMutation({
    mutationFn: async (item: TablesInsert<"items">) => must(await supabase.from("items").insert(item)),
    onSuccess: refresh(keys.items),
  });
  const updateItem = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: TablesUpdate<"items"> }) =>
      must(await supabase.from("items").update(patch).eq("id", id)),
    onSuccess: refresh(keys.items),
  });
  const deleteItem = useMutation({
    mutationFn: async (id: string) => must(await supabase.from("items").delete().eq("id", id)),
    onSuccess: refresh(keys.items),
  });
  const approve = useMutation({
    mutationFn: async (id: string) => must(await supabase.rpc("approve_proposal", { p_id: id })),
    onSuccess: refresh(keys.items, keys.proposals),
  });
  const updateProposal = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: { title?: string; status?: "rejected" } }) =>
      must(await supabase.from("ai_proposals").update(patch).eq("id", id).eq("status", "pending")),
    onSuccess: refresh(keys.proposals),
  });
  const updateProfile = useMutation({
    mutationFn: async (patch: TablesUpdate<"profiles">) => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error("Please sign in again.");
      return must(await supabase.from("profiles").update(patch).eq("id", data.user.id));
    },
    onSuccess: refresh(keys.profile),
  });
  const clearConversation = useMutation({
    mutationFn: async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) throw new Error("Please sign in again.");
      must(await supabase.from("ai_messages").delete().eq("user_id", data.user.id));
      must(
        await supabase
          .from("ai_proposals")
          .delete()
          .eq("user_id", data.user.id)
          .eq("status", "pending"),
      );
      must(await supabase.from("profiles").update({ assistant_memory: "" }).eq("id", data.user.id));
    },
    onSuccess: refresh(keys.messages, keys.proposals, keys.profile),
  });

  return {
    addItem,
    updateItem,
    deleteItem,
    approve,
    updateProposal,
    updateProfile,
    clearConversation,
    toggleDone: (item: Item) =>
      updateItem.mutate({
        id: item.id,
        patch: { done: !item.done, completed_at: item.done ? null : new Date().toISOString() },
      }),
    checkIn: (item: Item) =>
      updateItem.mutate({ id: item.id, patch: checkInHabit(item, todayIso()) }),
  };
}

import {
  Heart,
  Dumbbell,
  Wallet,
  Users,
  BriefcaseBusiness,
  GraduationCap,
  CalendarDays,
  Target,
} from "lucide-react";

export const modules = [
  {
    id: "wellness",
    name: "Health & Wellness",
    short: "Wellbeing",
    icon: Heart,
    color: "teal",
    description: "Make a little more room for feeling your best.",
    log: { label: "Check-in", amountLabel: "Sleep (hours)", unit: "h sleep" },
  },
  {
    id: "fitness",
    name: "Exercise & Fitness",
    short: "Fitness",
    icon: Dumbbell,
    color: "coral",
    description: "Find your rhythm. Move towards a stronger you.",
    log: { label: "Workout", amountLabel: "Minutes", unit: "min" },
  },
  {
    id: "finance",
    name: "Finance & Budgeting",
    short: "Finance",
    icon: Wallet,
    color: "emerald",
    description: "Build clarity and confidence around your money.",
    log: { label: "Transaction", amountLabel: "Amount", unit: "" },
  },
  {
    id: "family",
    name: "Family & Relationships",
    short: "Family",
    icon: Users,
    color: "orange",
    description: "Less coordinating. More time together.",
    log: { label: "Moment", amountLabel: "", unit: "" },
  },
  {
    id: "work",
    name: "Work & Business",
    short: "Work",
    icon: BriefcaseBusiness,
    color: "blue",
    description: "Bring focus to your projects and working day.",
    log: { label: "Note", amountLabel: "", unit: "" },
  },
  {
    id: "career",
    name: "Career & Employment",
    short: "Career",
    icon: GraduationCap,
    color: "purple",
    description: "Take the next step towards a career you love.",
    log: { label: "Career step", amountLabel: "", unit: "" },
  },
  {
    id: "planner",
    name: "Daily Planning",
    short: "Planning",
    icon: CalendarDays,
    color: "blue",
    description: "Give your days a little more direction.",
    log: { label: "Note", amountLabel: "", unit: "" },
  },
  {
    id: "goals",
    name: "Goals & Development",
    short: "Goals",
    icon: Target,
    color: "purple",
    description: "Turn your big intentions into small, meaningful steps.",
    log: { label: "Reflection", amountLabel: "", unit: "" },
  },
];

export const moduleIds = modules.map((m) => m.id);
export const proposalKinds = ["goal", "task", "habit", "reminder"] as const;
export type ProposalKind = (typeof proposalKinds)[number];
export const kindLabels: Record<string, string> = {
  goal: "Goal",
  task: "Task",
  habit: "Habit",
  reminder: "Reminder",
  log: "Entry",
};

export type DraftProposal = {
  kind: ProposalKind;
  module: string;
  title: string;
  notes: string;
  item_date: string | null;
};

const isoDate = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Turns whatever an assistant provider returned into reviewable suggestions.
 * Anything outside the known life areas or kinds is dropped, and the number is
 * capped by the plan, so a provider can never add more than the user may review.
 */
export function sanitizeProposals(raw: unknown, maxProposals: number): DraftProposal[] {
  if (!Array.isArray(raw)) return [];
  const out: DraftProposal[] = [];
  for (const entry of raw) {
    if (out.length >= maxProposals) break;
    if (!entry || typeof entry !== "object") continue;
    const r = entry as Record<string, unknown>;
    const kind = r["kind"];
    const module = r["module"];
    const title = typeof r["title"] === "string" ? r["title"].trim().slice(0, 200) : "";
    if (!title) continue;
    if (typeof module !== "string" || !moduleIds.includes(module)) continue;
    if (typeof kind !== "string" || !(proposalKinds as readonly string[]).includes(kind)) continue;
    const date = r["date"];
    out.push({
      kind: kind as ProposalKind,
      module,
      title,
      notes: typeof r["notes"] === "string" ? r["notes"].trim().slice(0, 2000) : "",
      item_date: typeof date === "string" && isoDate.test(date) ? date : null,
    });
  }
  return out;
}

/** Messages still available today; never negative. */
export function allowanceLeft(limit: number, used: number): number {
  return Math.max(0, limit - used);
}

export function todayIso(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(iso: string, days: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return todayIso(d);
}

/** A habit's streak grows on consecutive days, restarts after a gap, and counts a day once. */
export function checkInHabit(
  habit: { last_done_on: string | null; streak: number },
  today: string,
): { last_done_on: string; streak: number } {
  if (habit.last_done_on === today) return { last_done_on: today, streak: habit.streak };
  if (habit.last_done_on === addDays(today, -1))
    return { last_done_on: today, streak: habit.streak + 1 };
  return { last_done_on: today, streak: 1 };
}

export type DueBucket = "overdue" | "today" | "soon" | "later" | "none";
export function dueBucket(date: string | null, today: string): DueBucket {
  if (!date) return "none";
  if (date < today) return "overdue";
  if (date === today) return "today";
  if (date <= addDays(today, 7)) return "soon";
  return "later";
}

export function formatDate(iso: string | null): string {
  if (!iso) return "No date";
  return new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

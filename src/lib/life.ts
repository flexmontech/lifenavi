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
    keywords: /health|wellness|wellbeing|sleep|stress|self.?care/i,
    task: "Set aside 10 minutes for a wellbeing check-in",
  },
  {
    id: "fitness",
    name: "Exercise & Fitness",
    short: "Fitness",
    icon: Dumbbell,
    color: "coral",
    description: "Find your rhythm. Move towards a stronger you.",
    keywords: /fit|exercise|walk|run|gym|workout/i,
    task: "Plan a 20-minute walk this week",
  },
  {
    id: "finance",
    name: "Finance & Budgeting",
    short: "Finance",
    icon: Wallet,
    color: "emerald",
    description: "Build clarity and confidence around your money.",
    keywords: /money|financ|budget|expense|saving/i,
    task: "Review your monthly spending categories",
  },
  {
    id: "family",
    name: "Family & Relationships",
    short: "Family",
    icon: Users,
    color: "orange",
    description: "Less coordinating. More time together.",
    keywords: /family|relationship|partner|children|kid/i,
    task: "Choose a time for a shared family activity",
  },
  {
    id: "work",
    name: "Work & Business",
    short: "Work",
    icon: BriefcaseBusiness,
    color: "blue",
    description: "Bring focus to your projects and working day.",
    keywords: /work|business|project/i,
    task: "Identify your most important work priority",
  },
  {
    id: "career",
    name: "Career & Employment",
    short: "Career",
    icon: GraduationCap,
    color: "purple",
    description: "Take the next step towards a career you love.",
    keywords: /career|job|employment|resume/i,
    task: "Set aside time to update your career goals",
  },
  {
    id: "planner",
    name: "Daily Planning",
    short: "Planning",
    icon: CalendarDays,
    color: "blue",
    description: "Give your days a little more direction.",
    keywords: /week|day|plan|organis|organiz|schedule/i,
    task: "Choose three priorities for the coming week",
  },
  {
    id: "goals",
    name: "Goals & Development",
    short: "Goals",
    icon: Target,
    color: "purple",
    description: "Turn your big intentions into small, meaningful steps.",
    keywords: /goal|habit|develop|achiev/i,
    task: "Write down one goal and its first small step",
  },
];
export type Proposal = {
  id: string;
  module: string;
  title: string;
  status: "pending" | "approved" | "rejected";
  complete: boolean;
};
export function propose(text: string, interests: string[]): Proposal[] {
  const relevant = modules.filter((m) => m.keywords.test(text));
  const chosen = relevant.length ? relevant : modules.filter((m) => interests.includes(m.id));
  return (chosen.length ? chosen : modules.filter((m) => m.id === "planner"))
    .slice(0, 4)
    .map((m, i) => ({
      id: `proposal-${i}-${m.id}`,
      module: m.id,
      title: m.task,
      status: "pending",
      complete: false,
    }));
}
export function updateProposal(
  items: Proposal[],
  id: string,
  status: Proposal["status"],
): Proposal[] {
  return items.map((p) => (p.id === id ? { ...p, status } : p));
}
export function approvedItems(items: Proposal[]) {
  return items.filter((p) => p.status === "approved");
}

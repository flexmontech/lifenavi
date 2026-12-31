import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Sparkles,
  ArrowUpRight,
  Check,
  Plus,
  Target,
  CalendarDays,
  Sun,
  ArrowRight,
  Compass,
  Flame,
  ClipboardCheck,
} from "lucide-react";
import { Shell, meta } from "@/components/life/shared";
import { ProposalList } from "@/components/life/chat";
import { ItemRow } from "@/components/life/items";
import { useItems, useProfile, useProposals } from "@/components/life/data";
import { addDays, modules, todayIso } from "@/lib/life";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => meta("Your Personal Dashboard"),
  component: Dashboard,
});

function Dashboard() {
  const profile = useProfile().data;
  const items = useItems().data ?? [];
  const pending = (useProposals().data ?? []).filter((p) => p.status === "pending");
  const today = todayIso();
  const byDate = (a: { item_date: string | null }, b: { item_date: string | null }) =>
    (a.item_date ?? "9999").localeCompare(b.item_date ?? "9999");
  const open = items.filter((i) => !i.done);
  const priorities = open
    .filter((i) => i.kind === "task" || i.kind === "reminder")
    .sort(byDate)
    .slice(0, 6);
  const goals = open.filter((i) => i.kind === "goal").slice(0, 5);
  const habits = items.filter((i) => i.kind === "habit").slice(0, 6);
  const upcoming = open
    .filter((i) => i.item_date && i.item_date <= addDays(today, 7) && i.kind !== "log" && i.kind !== "habit")
    .sort(byDate)
    .slice(0, 6);
  const steps = items.filter((i) => i.kind === "task" || i.kind === "reminder" || i.kind === "goal");
  const done = steps.filter((i) => i.done).length;
  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const doneThisWeek = steps.filter((i) => i.completed_at && i.completed_at >= weekAgo).length;
  const percent = steps.length ? Math.round((done / steps.length) * 100) : 0;
  const interests = profile?.interests ?? [];
  const selected = modules.filter(
    (m) => interests.includes(m.id) || items.some((i) => i.module === m.id),
  );
  return (
    <Shell active="dashboard">
      <div className="page-heading">
        <span className="eyebrow">
          <Sun size={16} /> A LITTLE MORE CLARITY, EVERY DAY
        </span>
        <h1>
          {profile?.display_name ? `Welcome, ${profile.display_name}.` : "Your life. A little more connected."}
        </h1>
        <p>No need to do everything. Let’s focus on what matters to you.</p>
      </div>
      <div className="dashboard-banner">
        <div>
          <span className="eyebrow">YOUR NEXT STEP STARTS WITH A CONVERSATION</span>
          <h2>What’s on your mind?</h2>
          <p>Big goals, busy weeks, everyday life. Let’s find your direction.</p>
          <Link className="button" to="/assistant">
            <Sparkles size={18} /> Talk to your AI Assistant <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="banner-art">
          <Compass size={125} strokeWidth={0.9} />
          <span>Find your own way.</span>
        </div>
      </div>
      {pending.length > 0 && (
        <section className="dashboard-card approval-card">
          <div className="card-heading">
            <h3>
              <ClipboardCheck size={20} /> Waiting for your approval ({pending.length})
            </h3>
            <Link to="/assistant" className="text-link">
              Open assistant <ArrowUpRight size={16} />
            </Link>
          </div>
          <ProposalList compact />
        </section>
      )}
      <div className="dashboard-grid">
        <section className="dashboard-card">
          <div className="card-heading">
            <h3>
              <Check size={20} /> Your priorities
            </h3>
            <Link to="/module/$area" params={{ area: "planner" }} aria-label="Add a priority">
              <Plus size={19} />
            </Link>
          </div>
          {priorities.length ? (
            priorities.map((i) => <ItemRow key={i.id} item={i} showModule />)
          ) : (
            <div className="empty-state">
              <Target size={33} />
              <h4>A fresh start, just for you.</h4>
              <p>Add a task in any life area, or ask your assistant for a first step.</p>
              <Link to="/assistant" className="text-link">
                Find my first step <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </section>
        <section className="dashboard-card progress-card">
          <div className="card-heading">
            <h3>
              <Target size={20} /> Your progress
            </h3>
          </div>
          <div className="progress-ring" style={{ "--progress": `${percent}%` } as React.CSSProperties}>
            <strong>
              {percent}
              <small>%</small>
            </strong>
          </div>
          <h4>
            {done} of {steps.length} steps completed
          </h4>
          <p>
            {steps.length
              ? `${doneThisWeek} completed in the last 7 days.`
              : "Your progress begins with your first step."}
          </p>
        </section>
      </div>
      <div className="dashboard-grid even">
        <section className="dashboard-card">
          <div className="card-heading">
            <h3>
              <Target size={20} /> Active goals
            </h3>
            <Link to="/module/$area" params={{ area: "goals" }} className="text-link">
              All goals <ArrowUpRight size={16} />
            </Link>
          </div>
          {goals.length ? (
            goals.map((i) => <ItemRow key={i.id} item={i} showModule />)
          ) : (
            <p className="quiet">No active goals yet. Add one in any life area when you’re ready.</p>
          )}
        </section>
        <section className="dashboard-card">
          <div className="card-heading">
            <h3>
              <Flame size={20} /> Today’s habits
            </h3>
          </div>
          {habits.length ? (
            habits.map((i) => <ItemRow key={i.id} item={i} showModule />)
          ) : (
            <p className="quiet">Habits you add will appear here for a daily check-in.</p>
          )}
        </section>
      </div>
      <section className="dashboard-card appointments-card">
        <div className="card-heading">
          <h3>
            <CalendarDays size={20} /> Coming up in the next 7 days
          </h3>
          <Link to="/module/$area" params={{ area: "notifications" }} className="text-link">
            All reminders <ArrowUpRight size={16} />
          </Link>
        </div>
        {upcoming.length ? (
          upcoming.map((i) => <ItemRow key={i.id} item={i} showModule />)
        ) : (
          <p className="quiet">Nothing dated this week. Add a date to a task or reminder to see it here.</p>
        )}
      </section>
      <div className="section-title-row">
        <h2>{selected.length ? "Your life areas" : "Choose your starting point"}</h2>
        <Link className="text-link" to="/onboarding">
          Personalise <Plus size={16} />
        </Link>
      </div>
      <div className="dashboard-modules">
        {(selected.length ? selected : modules).map((m) => {
          const count = open.filter((i) => i.module === m.id && i.kind !== "log").length;
          return (
            <Link key={m.id} to="/module/$area" params={{ area: m.id }} className="module-tile">
              <span className={`icon-box ${m.color}`}>
                <m.icon />
              </span>
              <div>
                <h3>{m.name}</h3>
                <p>{count ? `${count} active` : "Explore and set up when you’re ready"}</p>
              </div>
              <ArrowUpRight size={18} />
            </Link>
          );
        })}
      </div>
    </Shell>
  );
}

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
} from "lucide-react";
import { Shell, meta } from "@/components/life/shared";
import { useLife } from "@/components/life/context";
import { modules, approvedItems } from "@/lib/life";
export const Route = createFileRoute("/dashboard")({
  head: () => meta("Your Personal Dashboard"),
  component: Dashboard,
});
function Dashboard() {
  const s = useLife();
  const approved = approvedItems(s.proposals);
  const completed = approved.filter((p) => p.complete).length;
  const selected = modules.filter(
    (m) => s.interests.includes(m.id) || approved.some((p) => p.module === m.id),
  );
  return (
    <Shell active="dashboard">
      <div className="page-heading">
        <span className="eyebrow">
          <Sun size={16} /> A LITTLE MORE CLARITY, EVERY DAY
        </span>
        <h1>{s.name ? `Welcome, ${s.name}.` : "Your life. A little more connected."}</h1>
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
          <CompassIcon size={125} strokeWidth={0.9} />
          <span>Find your own way.</span>
        </div>
      </div>
      <div className="dashboard-grid">
        <section className="dashboard-card">
          <div className="card-heading">
            <h3>
              <Check size={20} /> Your priorities
            </h3>
            <Link to="/assistant" aria-label="Add a priority">
              <Plus size={19} />
            </Link>
          </div>
          {approved.length ? (
            approved.map((p) => (
              <label key={p.id} className={`task-row ${p.complete ? "complete" : ""}`}>
                <input
                  type="checkbox"
                  checked={p.complete}
                  onChange={() =>
                    s.setProposals(
                      s.proposals.map((x) => (x.id === p.id ? { ...x, complete: !x.complete } : x)),
                    )
                  }
                />
                <span>
                  {p.title}
                  <small>{modules.find((m) => m.id === p.module)?.name} · Approved by you</small>
                </span>
              </label>
            ))
          ) : (
            <div className="empty-state">
              <Target size={33} />
              <h4>A fresh start, just for you.</h4>
              <p>Approve your first suggested step to see it here.</p>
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
          <div
            className="progress-ring"
            style={
              {
                "--progress": `${approved.length ? (completed / approved.length) * 100 : 0}%`,
              } as React.CSSProperties
            }
          >
            <strong>
              {approved.length ? Math.round((completed / approved.length) * 100) : 0}
              <small>%</small>
            </strong>
          </div>
          <h4>
            {completed} of {approved.length} steps completed
          </h4>
          <p>
            {approved.length
              ? "Small steps make a meaningful difference."
              : "Your progress begins with your first approved step."}
          </p>
        </section>
      </div>
      <section className="dashboard-card appointments-card">
        <div className="card-heading">
          <h3>
            <CalendarDays size={20} /> Upcoming plans
          </h3>
          <Link to="/module/$area" params={{ area: "planner" }} className="text-link">
            Open planner <ArrowUpRight size={16} />
          </Link>
        </div>
        <p>No appointments yet. Your approved steps have no dates assigned in this prototype.</p>
      </section>
      <div className="section-title-row">
        <h2>{selected.length ? "Your life areas" : "Choose your starting point"}</h2>
        <Link className="text-link" to="/onboarding">
          Personalise <Plus size={16} />
        </Link>
      </div>
      <div className="dashboard-modules">
        {(selected.length ? selected : modules).map((m) => (
          <Link key={m.id} to="/module/$area" params={{ area: m.id }} className="module-tile">
            <span className={`icon-box ${m.color}`}>
              <m.icon />
            </span>
            <div>
              <h3>{m.name}</h3>
              <p>
                {approved.filter((p) => p.module === m.id).length
                  ? `${approved.filter((p) => p.module === m.id).length} approved steps`
                  : "Explore and set up when you’re ready"}
              </p>
            </div>
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </div>
    </Shell>
  );
}
import { Compass as CompassIcon } from "lucide-react";

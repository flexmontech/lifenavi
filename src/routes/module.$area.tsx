import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, ArrowRight, Bell, Settings, ShieldCheck, Check } from "lucide-react";
import { Shell, meta } from "@/components/life/shared";
import { modules, approvedItems } from "@/lib/life";
import { useLife } from "@/components/life/context";
export const Route = createFileRoute("/module/$area")({
  head: ({ params }) =>
    meta(
      modules.find((m) => m.id === params.area)?.name ??
        (params.area === "settings" ? "Account Settings" : "Notifications"),
    ),
  component: Module,
});
function Module() {
  const { area } = Route.useParams();
  const s = useLife();
  const m = modules.find((m) => m.id === area);
  const [message, setMessage] = useState("");
  if (!m && area !== "settings" && area !== "notifications")
    return (
      <Shell active={area}>
        <h1>Life area not found</h1>
        <Link to="/dashboard" className="button">
          Return to dashboard
        </Link>
      </Shell>
    );
  if (area === "settings")
    return (
      <Shell active="settings">
        <div className="page-heading">
          <span className="eyebrow">ALWAYS ON YOUR TERMS</span>
          <h1>
            <Settings size={28} /> Account settings
          </h1>
          <p>Your prototype preferences. These reset when you refresh.</p>
        </div>
        <div className="settings-card dashboard-card">
          <h3>Your profile</h3>
          <label>
            Preferred name
            <input
              value={s.name}
              onChange={(e) => s.setName(e.target.value)}
              placeholder="Your name"
            />
          </label>
          <h3>AI preferences</h3>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={s.aiEnabled}
              onChange={(e) => s.setAiEnabled(e.target.checked)}
            />
            Enable the prototype assistant
          </label>
          <p>
            When disabled, you can still view your proposals and dashboard. No requests can be sent.
          </p>
          <h3>
            <ShieldCheck size={20} /> Privacy & control
          </h3>
          <p>
            No real accounts, shared households or permanent data storage are active. Your financial
            and wellness information is not collected. Private-by-default access controls are
            proposed for Stage 2.
          </p>
          <button
            className="button outline"
            onClick={() => {
              s.setName("");
              s.setInterests([]);
              s.setProposals([]);
              s.setMessages([]);
              s.setAiEnabled(true);
              setMessage("All prototype information has been cleared.");
            }}
          >
            Clear prototype information
          </button>
          <p role="status">{message}</p>
        </div>
      </Shell>
    );
  if (area === "notifications")
    return (
      <Shell active="notifications">
        <div className="page-heading">
          <span className="eyebrow">ROOM TO STAY ON TOP OF THINGS</span>
          <h1>Notifications & reminders</h1>
          <p>Helpful nudges, not more noise.</p>
        </div>
        <div className="dashboard-card empty-state">
          <Bell size={38} />
          <h3>You’re all caught up.</h3>
          <p>
            No reminders have been scheduled. Notifications and delivery are planned for a future
            stage.
          </p>
          <Link className="text-link" to="/assistant">
            Plan your next step <ArrowRight size={16} />
          </Link>
        </div>
      </Shell>
    );
  if (!m) return null;
  const items = approvedItems(s.proposals).filter((p) => p.module === area);
  return (
    <Shell active={area}>
      <div className="page-heading">
        <span className={`icon-box ${m.color}`}>
          <m.icon size={27} />
        </span>
        <h1>{m.name}</h1>
        <p>{m.description}</p>
      </div>
      <div className={`module-welcome ${m.color}`}>
        <span className="eyebrow">YOUR LIFE, AT YOUR OWN PACE</span>
        <h2>
          {items.length ? "Your next steps, all in one place." : "Start small. Make it meaningful."}
        </h2>
        <p>
          {items.length
            ? "These are the steps you chose and approved."
            : "Tell your assistant what you have in mind. Review a few simple suggestions and make them your own."}
        </p>
        <Link to="/assistant" className="button">
          <Sparkles size={18} /> Plan with my assistant <ArrowRight size={18} />
        </Link>
      </div>
      <div className="dashboard-card module-steps">
        <h3>Your approved steps</h3>
        {items.length ? (
          items.map((p) => (
            <label className="task-row" key={p.id}>
              <input
                type="checkbox"
                checked={p.complete}
                onChange={() =>
                  s.setProposals(
                    s.proposals.map((v) => (v.id === p.id ? { ...v, complete: !v.complete } : v)),
                  )
                }
              />
              <span>
                {p.title}
                <small>
                  <Check size={12} /> Approved by you
                </small>
              </span>
            </label>
          ))
        ) : (
          <p>No approved steps yet. Nothing is added without your say-so.</p>
        )}
      </div>
      <p className="honest-note">
        Module foundation only. Detailed tracking, records and scheduling are reserved for later
        stages.
      </p>
    </Shell>
  );
}

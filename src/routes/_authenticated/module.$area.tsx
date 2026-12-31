import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Sparkles, ArrowRight, Bell, Settings, ShieldCheck, Plus, Crown } from "lucide-react";
import { Shell, meta, useSignOut } from "@/components/life/shared";
import { ItemRow } from "@/components/life/items";
import { useItems, useLifeActions, usePlan, useProfile, type Item } from "@/components/life/data";
import { addDays, allowanceLeft, dueBucket, kindLabels, modules, todayIso } from "@/lib/life";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/module/$area")({
  head: ({ params }) =>
    meta(
      modules.find((m) => m.id === params.area)?.name ??
        (params.area === "settings" ? "Account Settings" : "Notifications"),
    ),
  component: Module,
});

function Module() {
  const { area } = Route.useParams();
  if (area === "settings") return <SettingsPage />;
  if (area === "notifications") return <NotificationsPage />;
  const m = modules.find((x) => x.id === area);
  if (!m)
    return (
      <Shell active={area}>
        <div className="page-heading">
          <h1>Life area not found</h1>
        </div>
        <Link to="/dashboard" className="button">
          Return to dashboard
        </Link>
      </Shell>
    );
  return <AreaPage key={area} area={area} />;
}

function SettingsPage() {
  const profile = useProfile().data;
  const plan = usePlan().data;
  const { updateProfile, clearConversation } = useLifeActions();
  const signOut = useSignOut();
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const savedName = profile?.display_name;
  useEffect(() => {
    if (savedName !== undefined) setName(savedName);
  }, [savedName]);
  return (
    <Shell active="settings">
      <div className="page-heading">
        <span className="eyebrow">ALWAYS ON YOUR TERMS</span>
        <h1>
          <Settings size={28} /> Account settings
        </h1>
        <p>Your profile, your assistant and your plan.</p>
      </div>
      <div className="settings-card dashboard-card">
        <h3>Your profile</h3>
        <form
          className="inline-form"
          onSubmit={(e) => {
            e.preventDefault();
            updateProfile.mutate(
              { display_name: name.trim() },
              { onSuccess: () => setMessage("Your name has been saved.") },
            );
          }}
        >
          <label>
            Preferred name
            <input value={name} maxLength={80} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
          </label>
          <button className="button small outline">Save name</button>
        </form>
        <p>Time zone: {profile?.time_zone ?? "UTC"}</p>
        <h3>
          <Crown size={20} /> Your plan
        </h3>
        <p>
          You’re on the <strong>{plan?.plan === "premium" ? "Premium" : "Free"}</strong> plan.
          {plan
            ? ` ${allowanceLeft(plan.limit, plan.used)} of ${plan.limit} assistant messages left today; the allowance renews daily.`
            : ""}
        </p>
        <Link to="/pricing" className="text-link">
          Compare plans <ArrowRight size={15} />
        </Link>
        <h3>
          <Sparkles size={20} /> AI Life Assistant
        </h3>
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={profile?.ai_enabled ?? true}
            onChange={(e) => updateProfile.mutate({ ai_enabled: e.target.checked })}
          />
          Enable the assistant
        </label>
        <p>When switched off, no messages are sent and everything you’ve saved stays available.</p>
        <button
          className="button outline"
          disabled={clearConversation.isPending}
          onClick={() =>
            clearConversation.mutate(undefined, {
              onSuccess: () => setMessage("Your conversation history has been cleared."),
            })
          }
        >
          Clear conversation history
        </button>
        <h3>
          <ShieldCheck size={20} /> Privacy & control
        </h3>
        <p>
          Your goals, finances, wellbeing records and conversations are visible only to your
          account. The assistant suggests; nothing is added to your plans until you approve it.
        </p>
        <button className="button outline" onClick={signOut}>
          Sign out
        </button>
        <p role="status">{message}</p>
      </div>
    </Shell>
  );
}

function NotificationsPage() {
  const items = useItems().data ?? [];
  const today = todayIso();
  const dated = items
    .filter((i) => !i.done && i.item_date && (i.kind === "reminder" || i.kind === "task" || i.kind === "goal"))
    .sort((a, b) => (a.item_date ?? "").localeCompare(b.item_date ?? ""));
  const groups: [string, Item[]][] = [
    ["Overdue", dated.filter((i) => dueBucket(i.item_date, today) === "overdue")],
    ["Today", dated.filter((i) => dueBucket(i.item_date, today) === "today")],
    ["Next 7 days", dated.filter((i) => dueBucket(i.item_date, today) === "soon")],
    ["Later", dated.filter((i) => dueBucket(i.item_date, today) === "later")],
  ];
  return (
    <Shell active="notifications">
      <div className="page-heading">
        <span className="eyebrow">ROOM TO STAY ON TOP OF THINGS</span>
        <h1>Notifications & reminders</h1>
        <p>Everything with a date, in one place. Reminders show here and on your dashboard.</p>
      </div>
      {dated.length === 0 ? (
        <div className="dashboard-card empty-state">
          <Bell size={38} />
          <h3>You’re all caught up.</h3>
          <p>Add a date to a task or reminder in any life area and it will appear here.</p>
          <Link className="text-link" to="/module/$area" params={{ area: "planner" }}>
            Add a reminder <ArrowRight size={16} />
          </Link>
        </div>
      ) : (
        groups
          .filter(([, list]) => list.length)
          .map(([title, list]) => (
            <section className="dashboard-card module-steps" key={title}>
              <h3>
                {title} ({list.length})
              </h3>
              {list.map((i) => (
                <ItemRow key={i.id} item={i} showModule />
              ))}
            </section>
          ))
      )}
    </Shell>
  );
}

function AreaPage({ area }: { area: string }) {
  const m = modules.find((x) => x.id === area);
  const profile = useProfile().data;
  const all = useItems();
  const { addItem, updateProfile } = useLifeActions();
  const [kind, setKind] = useState("task");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState("expense");
  const [budget, setBudget] = useState("");
  const savedBudget = profile?.monthly_budget;
  useEffect(() => {
    if (savedBudget != null) setBudget(String(savedBudget));
  }, [savedBudget]);
  if (!m) return null;
  const items = (all.data ?? []).filter((i) => i.module === area);
  const today = todayIso();
  const logs = items.filter((i) => i.kind === "log");
  const month = today.slice(0, 7);
  const monthLogs = logs.filter((i) => (i.item_date ?? i.created_at.slice(0, 10)).startsWith(month));
  const income = monthLogs.reduce((s, i) => s + Math.max(0, i.amount ?? 0), 0);
  const spent = monthLogs.reduce((s, i) => s + Math.max(0, -(i.amount ?? 0)), 0);
  const weekStart = addDays(today, -6);
  const weekTotal = logs
    .filter((i) => (i.item_date ?? i.created_at.slice(0, 10)) >= weekStart)
    .reduce((s, i) => s + (i.amount ?? 0), 0);
  const hasAmount = kind === "log" && !!m.log.amountLabel;
  const groups = (["task", "reminder", "goal", "habit", "log"] as const).map((k) => ({
    kind: k,
    title: k === "log" ? `${m.log.label}s` : `${kindLabels[k]}s`,
    list: items.filter((i) => i.kind === k),
  }));
  return (
    <Shell active={area}>
      <div className="page-heading">
        <span className={`icon-box ${m.color}`}>
          <m.icon size={27} />
        </span>
        <h1>{m.name}</h1>
        <p>{m.description}</p>
      </div>
      {area === "finance" && (
        <div className="stat-row">
          <div className="stat"><small>Income this month</small><strong>{income.toFixed(2)}</strong></div>
          <div className="stat"><small>Spent this month</small><strong>{spent.toFixed(2)}</strong></div>
          <div className="stat">
            <small>{profile?.monthly_budget != null ? "Left in budget" : "Balance"}</small>
            <strong>
              {(profile?.monthly_budget != null ? profile.monthly_budget - spent : income - spent).toFixed(2)}
            </strong>
          </div>
          <form
            className="stat budget-form"
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile.mutate({ monthly_budget: budget === "" ? null : Number(budget) });
            }}
          >
            <label>
              Monthly budget
              <input type="number" min="0" step="0.01" value={budget} onChange={(e) => setBudget(e.target.value)} placeholder="Set a budget" />
            </label>
            <button className="button small outline">Save</button>
          </form>
        </div>
      )}
      {(area === "fitness" || area === "wellness") && (
        <div className="stat-row">
          <div className="stat">
            <small>{area === "fitness" ? "Minutes moved, last 7 days" : "Sleep logged, last 7 days"}</small>
            <strong>{weekTotal} {area === "fitness" ? "min" : "h"}</strong>
          </div>
          <div className="stat">
            <small>{m.log.label}s, last 7 days</small>
            <strong>{logs.filter((i) => (i.item_date ?? i.created_at.slice(0, 10)) >= weekStart).length}</strong>
          </div>
        </div>
      )}
      <form
        className="dashboard-card add-form"
        onSubmit={(e) => {
          e.preventDefault();
          if (!title.trim()) return;
          const value = hasAmount && amount !== "" ? Math.abs(Number(amount)) : null;
          addItem.mutate(
            {
              module: area,
              kind,
              title: title.trim(),
              item_date: date || (kind === "log" ? today : null),
              amount: value == null ? null : area === "finance" && direction === "expense" ? -value : value,
            },
            {
              onSuccess: () => {
                setTitle("");
                setAmount("");
                setDate("");
              },
            },
          );
        }}
      >
        <h3>
          <Plus size={18} /> Add to {m.short}
        </h3>
        <div className="add-fields">
          <label>
            Type
            <Select value={kind} onValueChange={setKind}>
              <SelectTrigger aria-label="Type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="task">Task</SelectItem>
                <SelectItem value="goal">Goal</SelectItem>
                <SelectItem value="habit">Habit</SelectItem>
                <SelectItem value="reminder">Reminder</SelectItem>
                <SelectItem value="log">{m.log.label}</SelectItem>
              </SelectContent>
            </Select>
          </label>
          <label className="grow">
            What is it?
            <input required maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Give it a short name" />
          </label>
          {kind !== "habit" && (
            <label>
              Date <span className="optional">optional</span>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
          )}
          {hasAmount && area === "finance" && (
            <label>
              Direction
              <Select value={direction} onValueChange={setDirection}>
                <SelectTrigger aria-label="Direction">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="expense">Money out</SelectItem>
                  <SelectItem value="income">Money in</SelectItem>
                </SelectContent>
              </Select>
            </label>
          )}
          {hasAmount && (
            <label>
              {m.log.amountLabel}
              <input type="number" min="0" step="0.01" required={area === "finance"} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </label>
          )}
          <button className="button small" disabled={addItem.isPending}>
            Add
          </button>
        </div>
        {addItem.isError && (
          <p role="alert" className="form-error">
            That could not be saved. Please try again.
          </p>
        )}
      </form>
      {items.length === 0 ? (
        <div className={`module-welcome ${m.color}`}>
          <span className="eyebrow">YOUR LIFE, AT YOUR OWN PACE</span>
          <h2>Start small. Make it meaningful.</h2>
          <p>Add your first item above, or tell your assistant what you have in mind and review a few simple suggestions.</p>
          <Link to="/assistant" className="button">
            <Sparkles size={18} /> Plan with my assistant <ArrowRight size={18} />
          </Link>
        </div>
      ) : (
        groups
          .filter((g) => g.list.length)
          .map((g) => (
            <section className="dashboard-card module-steps" key={g.kind}>
              <h3>
                {g.title} ({g.list.length})
              </h3>
              {g.list.map((i) => (
                <ItemRow key={i.id} item={i} />
              ))}
            </section>
          ))
      )}
    </Shell>
  );
}

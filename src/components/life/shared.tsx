import { Link } from "@tanstack/react-router";
import {
  Compass,
  ArrowUpRight,
  Sparkles,
  LayoutDashboard,
  Bell,
  Settings,
  Menu,
  X,
  CalendarDays,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { modules } from "@/lib/life";
export function meta(
  title: string,
  description = "Navigate life. Manage what matters. A personal and family life organiser by FLEXMON.",
) {
  return {
    meta: [
      { title: `${title} | LifeNavigator by FLEXMON` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | LifeNavigator` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
export function Brand() {
  return (
    <Link to="/" className="brand">
      <span className="brand-mark">
        <Compass size={27} strokeWidth={1.7} />
      </span>
      <span>
        LifeNavigator<small>BY FLEXMON</small>
      </span>
    </Link>
  );
}
export function Prototype() {
  return (
    <div className="prototype">
      <span className="status-dot" /> Stage 1 prototype · Nothing is stored after a refresh. No live
      AI or account service.
    </div>
  );
}
export function MarketingHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="marketing-header">
      <div className="container nav-row">
        <Brand />
        <nav className={open ? "public-nav open" : "public-nav"}>
          <a href="/#life-areas" onClick={() => setOpen(false)}>
            Explore LifeNavigator
          </a>
          <a href="/#how-it-works" onClick={() => setOpen(false)}>
            How it works
          </a>
          <a href="/#assistant" onClick={() => setOpen(false)}>
            AI Life Assistant <span className="mini-tag">AI</span>
          </a>
        </nav>
        <div className="nav-actions">
          <Link to="/register" search={{ mode: "signin" }} className="sign-in">
            Sign in
          </Link>
          <Link to="/register" className="button small">
            Get started <ArrowUpRight size={16} />
          </Link>
          <button
            className="menu-toggle"
            aria-label={open ? "Close navigation" : "Open navigation"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
export function Shell({ children, active }: { children: ReactNode; active: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="app-shell">
      <aside className={open ? "sidebar expanded" : "sidebar"}>
        <Brand />
        <div className="sidebar-label">YOUR LIFE, CONNECTED</div>
        <Link
          className={active === "dashboard" ? "side-link selected" : "side-link"}
          to="/dashboard"
        >
          <LayoutDashboard size={19} /> Dashboard
        </Link>
        <Link
          className={
            active === "assistant"
              ? "side-link selected assistant-link"
              : "side-link assistant-link"
          }
          to="/assistant"
        >
          <Sparkles size={19} /> AI Life Assistant
        </Link>
        <div className="sidebar-label">LIFE AREAS</div>
        {modules.map((m) => (
          <Link
            key={m.id}
            to="/module/$area"
            params={{ area: m.id }}
            className={active === m.id ? "side-link selected" : "side-link"}
          >
            <m.icon size={18} />
            {m.name}
          </Link>
        ))}
        <div className="sidebar-bottom">
          <Link to="/module/$area" params={{ area: "notifications" }} className="side-link">
            <Bell size={18} /> Notifications
          </Link>
          <Link to="/module/$area" params={{ area: "settings" }} className="side-link">
            <Settings size={18} /> Account settings
          </Link>
        </div>
      </aside>
      <main className="app-main">
        <div className="app-topbar">
          <button
            className="menu-toggle"
            onClick={() => setOpen(!open)}
            aria-label="Toggle app navigation"
          >
            <Menu />
          </button>
          <span>Navigate Life. Manage What Matters.</span>
          <Link to="/" className="text-link">
            Back to website <ArrowUpRight size={15} />
          </Link>
        </div>
        <Prototype />
        <div className="app-content">{children}</div>
      </main>
      <nav className="mobile-bottom">
        <Link to="/dashboard">
          <LayoutDashboard size={20} />
          Home
        </Link>
        <Link to="/assistant">
          <Sparkles size={20} />
          Assistant
        </Link>
        <Link to="/module/$area" params={{ area: "planner" }}>
          <CalendarDays size={20} />
          Planner
        </Link>
        <Link to="/module/$area" params={{ area: "goals" }}>
          {" "}
          <Compass size={20} />
          Goals
        </Link>
      </nav>
    </div>
  );
}

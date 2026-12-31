import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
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
  LogOut,
  Crown,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { modules } from "@/lib/life";
import { useSessionUser } from "./data";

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

/**
 * Brand lockup. The 3D wordmark carries the identity; `logo` is the slot for the
 * official logo once it is supplied, and takes no space while it is empty.
 */
export function Brand({ logo }: { logo?: ReactNode }) {
  return (
    <Link to="/" className="brand" aria-label="LifeNavigator by FLEXMON — home">
      <span className="logo-slot">{logo}</span>
      <span className="brand-text">
        <span className="wordmark-3d">LIFE NAVIGATOR</span>
        <small>BY FLEXMON</small>
      </span>
    </Link>
  );
}

export function MarketingHeader() {
  const [open, setOpen] = useState(false);
  const user = useSessionUser().data;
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
          <Link to="/pricing" onClick={() => setOpen(false)}>
            Pricing
          </Link>
        </nav>
        <div className="nav-actions">
          {user ? (
            <Link to="/dashboard" className="button small">
              My dashboard <ArrowUpRight size={16} />
            </Link>
          ) : (
            <>
              <Link to="/auth" search={{ mode: "signin" }} className="sign-in">
                Sign in
              </Link>
              <Link to="/auth" search={{ mode: "signup" }} className="button small">
                Get started <ArrowUpRight size={16} />
              </Link>
            </>
          )}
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

export function useSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };
}

export function Shell({ children, active }: { children: ReactNode; active: string }) {
  const [open, setOpen] = useState(false);
  const signOut = useSignOut();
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
          <Link
            to="/module/$area"
            params={{ area: "notifications" }}
            className={active === "notifications" ? "side-link selected" : "side-link"}
          >
            <Bell size={18} /> Notifications
          </Link>
          <Link to="/pricing" className="side-link">
            <Crown size={18} /> Plans
          </Link>
          <Link
            to="/module/$area"
            params={{ area: "settings" }}
            className={active === "settings" ? "side-link selected" : "side-link"}
          >
            <Settings size={18} /> Account settings
          </Link>
          <button type="button" className="side-link" onClick={signOut}>
            <LogOut size={18} /> Sign out
          </button>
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
          <Compass size={20} />
          Goals
        </Link>
      </nav>
    </div>
  );
}

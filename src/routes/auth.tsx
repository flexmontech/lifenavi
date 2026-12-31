import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight, ShieldCheck, MailCheck } from "lucide-react";
import { Brand, meta } from "@/components/life/shared";
import { supabase } from "@/integrations/supabase/client";
import family from "@/assets/life-family.asset.json";

type Mode = "signup" | "signin" | "forgot";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: string } =>
    typeof s["mode"] === "string" ? { mode: s["mode"] } : {},
  head: () =>
    meta(
      "Sign in or create your account",
      "Create your free LifeNavigator account or sign in to your personal dashboard.",
    ),
  component: Auth,
});

function Auth() {
  const search = Route.useSearch();
  const mode: Mode =
    search.mode === "signup" ? "signup" : search.mode === "forgot" ? "forgot" : "signin";
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState<"" | "confirm" | "reset">("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard", replace: true });
    });
  }, [navigate]);
  useEffect(() => {
    setError("");
    setSent("");
  }, [mode]);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      if (mode === "signup") {
        const { data, error: e } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/onboarding`,
            data: {
              display_name: name.trim(),
              time_zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
          },
        });
        if (e) throw e;
        if (data.session) navigate({ to: "/onboarding" });
        else setSent("confirm");
      } else if (mode === "signin") {
        const { error: e } = await supabase.auth.signInWithPassword({ email, password });
        if (e) throw e;
        navigate({ to: "/dashboard" });
      } else {
        const { error: e } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (e) throw e;
        setSent("reset");
      }
    } catch (e) {
      const message = e instanceof Error ? e.message : "";
      setError(
        /invalid login/i.test(message)
          ? "That email and password don’t match. Please try again."
          : /not confirmed/i.test(message)
            ? "Please confirm your email first — the link is in your inbox."
            : /already registered/i.test(message)
              ? "An account with this email already exists. Try signing in."
              : message || "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  const copy = {
    signup: ["LET’S BEGIN", "Your next chapter starts here.", "Create your free account. The rest can wait."],
    signin: ["WELCOME BACK", "Good to see you again.", "Sign in to pick up where you left off."],
    forgot: ["RESET YOUR PASSWORD", "Let’s get you back in.", "Enter your email and we’ll send you a reset link."],
  }[mode];

  return (
    <div className="registration">
      <div className="registration-story">
        <Brand />
        <div>
          <span className="eyebrow">YOUR LIFE, BEAUTIFULLY CONNECTED</span>
          <h1>
            One small step.
            <br />A world of
            <br />
            <span>possibility.</span>
          </h1>
          <p>
            Find your focus. Make room for your people.
            <br />
            Move towards the life you want to live.
          </p>
          <img
            className="story-photo"
            src={family.url}
            alt="A family enjoying a sunlit walk together"
          />
        </div>
        <small>LifeNavigator by FLEXMON</small>
      </div>
      <main className="registration-form">
        <Brand />
        <div className="form-wrap">
          <span className="eyebrow">{copy[0]}</span>
          <h2>{copy[1]}</h2>
          <p>{copy[2]}</p>
          {sent ? (
            <div className="sent-card" role="status">
              <MailCheck size={30} />
              <h3>Check your email</h3>
              <p>
                {sent === "confirm"
                  ? `We’ve sent a confirmation link to ${email}. Open it to start your journey.`
                  : `If an account exists for ${email}, a reset link is on its way.`}
              </p>
              <Link to="/auth" search={{ mode: "signin" }} className="text-link">
                Back to sign in <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void submit();
              }}
            >
              {mode === "signup" && (
                <label>
                  Your name
                  <input
                    autoComplete="given-name"
                    required
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="What should we call you?"
                  />
                </label>
              )}
              <label>
                Email address
                <input
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </label>
              {mode !== "forgot" && (
                <label>
                  Password
                  <input
                    required
                    minLength={8}
                    type="password"
                    autoComplete={mode === "signin" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                  />
                </label>
              )}
              {mode === "signin" && (
                <Link to="/auth" search={{ mode: "forgot" }} className="text-link forgot-link">
                  Forgot your password?
                </Link>
              )}
              {error && (
                <p role="alert" className="form-error">
                  {error}
                </p>
              )}
              <button className="button full" disabled={busy}>
                {busy
                  ? "One moment…"
                  : mode === "signup"
                    ? "Start Your Journey"
                    : mode === "signin"
                      ? "Sign in"
                      : "Send reset link"}
                <ArrowRight size={18} />
              </button>
            </form>
          )}
          <div className="form-safe">
            <ShieldCheck size={17} /> Your information is private to your account.
          </div>
          <p className="form-switch">
            {mode === "signup" ? "Already have an account?" : "New to LifeNavigator?"}{" "}
            <Link to="/auth" search={{ mode: mode === "signup" ? "signin" : "signup" }}>
              {mode === "signup" ? "Sign in" : "Create your free account"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

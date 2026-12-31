import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Brand, meta } from "@/components/life/shared";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => meta("Choose a new password", "Set a new password for your LifeNavigator account."),
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState<"checking" | "yes" | "no">("checking");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const recovery = window.location.hash.includes("type=recovery");
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady("yes");
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady("yes");
      else if (!recovery) setReady("no");
    });
    const timer = window.setTimeout(() => setReady((r) => (r === "checking" ? "no" : r)), 6000);
    return () => {
      sub.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <main className="registration-form reset-page">
      <Brand />
      <div className="form-wrap">
        <span className="eyebrow">ALMOST THERE</span>
        <h2>Choose a new password.</h2>
        {ready === "no" ? (
          <>
            <p>This reset link has expired or was already used. Request a new one to continue.</p>
            <Link to="/auth" search={{ mode: "forgot" }} className="button full">
              Send a new link <ArrowRight size={18} />
            </Link>
          </>
        ) : (
          <>
            <p>Pick something memorable with at least 8 characters.</p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                setError("");
                const { error: err } = await supabase.auth.updateUser({ password });
                setBusy(false);
                if (err) setError(err.message);
                else navigate({ to: "/dashboard" });
              }}
            >
              <label>
                New password
                <input
                  required
                  minLength={8}
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              {error && (
                <p role="alert" className="form-error">
                  {error}
                </p>
              )}
              <button className="button full" disabled={busy || ready !== "yes"}>
                {busy ? "Saving…" : "Save new password"} <ArrowRight size={18} />
              </button>
            </form>
          </>
        )}
      </div>
    </main>
  );
}

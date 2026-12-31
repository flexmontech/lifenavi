import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, ShieldCheck, Compass } from "lucide-react";
import { Brand, Prototype, meta } from "@/components/life/shared";
import { useLife } from "@/components/life/context";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
export const Route = createFileRoute("/register")({
  validateSearch: (s: Record<string, unknown>): { mode?: string } =>
    typeof s["mode"] === "string" ? { mode: s["mode"] } : {},
  head: () => meta("Start Your Journey"),
  component: Register,
});
function Register() {
  const { mode } = Route.useSearch();
  const signin = mode === "signin";
  const { setName } = useLife();
  const nav = useNavigate();
  const [name, changeName] = useState("");
  const [zone, setZone] = useState("UTC");
  const [ready, setReady] = useState(false);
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
          <Compass size={110} strokeWidth={0.6} />
        </div>
        <small>LifeNavigator by FLEXMON</small>
      </div>
      <main className="registration-form">
        <Brand />
        <Prototype />
        <div className="form-wrap">
          <span className="eyebrow">{signin ? "WELCOME BACK" : "LET’S BEGIN"}</span>
          <h2>{signin ? "Good to see you again." : "Your next chapter starts here."}</h2>
          <p>
            {signin
              ? "Explore the sign-in experience."
              : "Start with the essentials. The rest can wait."}
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setName(name.trim());
              nav({ to: signin ? "/dashboard" : "/onboarding" });
            }}
          >
            <label>
              Your name
              <input
                autoComplete="given-name"
                required
                value={name}
                onChange={(e) => changeName(e.target.value)}
                placeholder="What should we call you?"
              />
            </label>
            <label>
              Email address
              <input required type="email" autoComplete="email" placeholder="you@example.com" />
            </label>
            <label>
              Password
              <input
                required
                minLength={8}
                type="password"
                autoComplete={signin ? "current-password" : "new-password"}
                placeholder="At least 8 characters"
              />
            </label>
            {!signin && (
              <label>
                Preferred time zone
                <Select value={zone} onValueChange={setZone}>
                  <SelectTrigger aria-label="Preferred time zone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "UTC",
                      "America/Chicago",
                      "America/New_York",
                      "America/Los_Angeles",
                      "Europe/London",
                      "Europe/Paris",
                      "Asia/Dubai",
                      "Asia/Kolkata",
                      "Australia/Sydney",
                    ].map((z) => (
                      <SelectItem key={z} value={z}>
                        {z.replaceAll("_", " ")}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            )}
            <label className="checkbox-label">
              <input type="checkbox" checked={ready} onChange={(e) => setReady(e.target.checked)} />
              I understand this is a prototype, not a real account.
            </label>
            <button className="button full" disabled={!ready}>
              {signin ? "Explore your dashboard" : "Start Your Journey"}
              <ArrowRight size={18} />
            </button>
          </form>
          <div className="form-safe">
            <ShieldCheck size={17} /> Email and password are not stored or sent.
          </div>
          <p className="form-switch">
            {signin ? "New to LifeNavigator?" : "Already have an account?"}{" "}
            <Link to="/register" search={{ mode: signin ? "signup" : "signin" }}>
              {signin ? "Start your journey" : "Sign in"}
            </Link>
          </p>
          <Link className="text-link" to="/dashboard">
            Skip and explore the prototype <ArrowRight size={15} />
          </Link>
        </div>
      </main>
    </div>
  );
}

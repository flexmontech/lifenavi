import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import { Brand, meta } from "@/components/life/shared";
import { modules } from "@/lib/life";
import { useLifeActions, useProfile } from "@/components/life/data";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => meta("Choose What Matters"),
  component: Onboarding,
});

function Onboarding() {
  const profile = useProfile();
  const { updateProfile } = useLifeActions();
  const navigate = useNavigate();
  const [chosen, setChosen] = useState<string[]>([]);
  const saved = profile.data?.interests;
  useEffect(() => {
    if (saved) setChosen(saved);
  }, [saved]);
  const name = profile.data?.display_name;
  return (
    <main className="onboarding container">
      <Brand />
      <div className="onboarding-heading">
        <span className="eyebrow">YOUR JOURNEY · ONE QUICK STEP</span>
        <h1>{name ? `${name}, what` : "What"} matters to you?</h1>
        <p>
          Choose the areas you’d like a little more clarity in.
          <br />
          You can always add more later. There’s no need to do it all.
        </p>
      </div>
      <div className="interest-grid">
        {modules.map((m) => (
          <button
            key={m.id}
            aria-pressed={chosen.includes(m.id)}
            className={`interest-card ${chosen.includes(m.id) ? "chosen" : ""}`}
            onClick={() =>
              setChosen(chosen.includes(m.id) ? chosen.filter((id) => id !== m.id) : [...chosen, m.id])
            }
          >
            <span className={`icon-box ${m.color}`}>
              <m.icon />
            </span>
            <div>
              <strong>{m.name}</strong>
              <p>{m.description}</p>
            </div>
            <span className="interest-check">{chosen.includes(m.id) && <Check size={15} />}</span>
          </button>
        ))}
      </div>
      <div className="onboarding-actions">
        <Link to="/dashboard" className="text-link">
          Skip for now
        </Link>
        <button
          className="button"
          disabled={updateProfile.isPending}
          onClick={() =>
            updateProfile.mutate(
              { interests: chosen, onboarded: true },
              { onSuccess: () => navigate({ to: "/assistant" }) },
            )
          }
        >
          <Sparkles size={18} /> Find my first steps <ArrowRight size={18} />
        </button>
      </div>
      {updateProfile.isError && (
        <p role="alert" className="form-error">
          Your choices could not be saved. Please try again.
        </p>
      )}
    </main>
  );
}

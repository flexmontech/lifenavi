import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, ArrowRight, Sparkles } from "lucide-react";
import { Brand, Prototype, meta } from "@/components/life/shared";
import { modules } from "@/lib/life";
import { useLife } from "@/components/life/context";
export const Route = createFileRoute("/onboarding")({
  head: () => meta("Choose What Matters"),
  component: Onboarding,
});
function Onboarding() {
  const { name, interests, setInterests } = useLife();
  return (
    <main className="onboarding container">
      <Brand />
      <Prototype />
      <div className="onboarding-heading">
        <span className="eyebrow">YOUR JOURNEY · STEP 1 OF 2</span>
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
            className={`interest-card ${interests.includes(m.id) ? "chosen" : ""}`}
            onClick={() =>
              setInterests(
                interests.includes(m.id)
                  ? interests.filter((id) => id !== m.id)
                  : [...interests, m.id],
              )
            }
          >
            <span className={`icon-box ${m.color}`}>
              <m.icon />
            </span>
            <div>
              <strong>{m.name}</strong>
              <p>{m.description}</p>
            </div>
            <span className="interest-check">
              {interests.includes(m.id) && <Check size={15} />}
            </span>
          </button>
        ))}
      </div>
      <div className="onboarding-actions">
        <Link to="/dashboard" className="text-link">
          Skip for now
        </Link>
        <Link to="/assistant" className="button">
          <Sparkles size={18} /> Find my first steps <ArrowRight size={18} />
        </Link>
      </div>
    </main>
  );
}

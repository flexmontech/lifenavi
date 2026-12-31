import { createFileRoute, Link, type ErrorComponentProps } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { Check, ArrowUpRight, Sparkles } from "lucide-react";
import { MarketingHeader, meta } from "@/components/life/shared";
import { useSessionUser } from "@/components/life/data";
import { getPlans } from "@/lib/plans.functions";

const plansQuery = queryOptions({ queryKey: ["plans"], queryFn: () => getPlans() });

export const Route = createFileRoute("/pricing")({
  head: () =>
    meta(
      "Plans and pricing",
      "LifeNavigator has two plans: a genuinely useful Free plan and Premium, billed monthly.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(plansQuery),
  component: Pricing,
  errorComponent: ({ error }: ErrorComponentProps) => (
    <p className="container">{error instanceof Error ? "Plans could not be loaded." : ""}</p>
  ),
  notFoundComponent: () => <p className="container">Page not found.</p>,
});

function price(cents: number | null, currency: string | null) {
  if (cents == null || !currency) return null;
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

function Pricing() {
  const { data } = useSuspenseQuery(plansQuery);
  const user = useSessionUser().data;
  const free = data.plans.find((p) => p.plan === "free");
  const premium = data.plans.find((p) => p.plan === "premium");
  const premiumPrice = premium ? price(premium.price_cents, premium.currency) : null;
  return (
    <>
      <MarketingHeader />
      <main className="container pricing">
        <div className="section-heading">
          <span className="eyebrow">TWO PLANS. NO SURPRISES.</span>
          <h1>Start free. Go further when you’re ready.</h1>
          <p>Everything you need to organise your life is free. Premium adds more help from your assistant.</p>
        </div>
        <div className="plan-grid">
          <section className="plan-card">
            <h2>Free</h2>
            <p className="plan-price">
              $0 <small>always</small>
            </p>
            <ul>
              <li><Check size={16} /> Personal dashboard and daily planning</li>
              <li><Check size={16} /> Goals, tasks, habits and reminders in all eight life areas</li>
              <li><Check size={16} /> Habit streaks and progress tracking</li>
              <li><Check size={16} /> Wellness check-ins and workout logging</li>
              <li><Check size={16} /> Manual budgeting with income and spending</li>
              <li><Check size={16} /> Career and work organisation</li>
              <li>
                <Check size={16} /> AI Life Assistant:{" "}
                {free ? `${free.ai_messages_per_day} ${free.ai_messages_per_day === 1 ? "message" : "messages"} a day, up to ${free.max_proposals} suggestions per reply` : "a daily message allowance"}
              </li>
            </ul>
            {user ? (
              <Link to="/dashboard" className="button full">
                Go to my dashboard <ArrowUpRight size={17} />
              </Link>
            ) : (
              <Link to="/auth" search={{ mode: "signup" }} className="button full">
                Start Your Journey <ArrowUpRight size={17} />
              </Link>
            )}
          </section>
          <section className="plan-card premium">
            <h2>
              Premium <Sparkles size={19} />
            </h2>
            <p className="plan-price">
              {premiumPrice ?? "—"} <small>per month</small>
            </p>
            <ul>
              <li><Check size={16} /> Everything in Free</li>
              <li>
                <Check size={16} /> A higher assistant allowance:{" "}
                {premium ? `${premium.ai_messages_per_day} messages a day` : "more messages each day"}
              </li>
              <li>
                <Check size={16} /> Fuller plans: up to {premium?.max_proposals ?? "more"} suggestions per reply
              </li>
              <li><Check size={16} /> Your assistant draws on more of your saved plans and conversation history</li>
              <li><Check size={16} /> Billed monthly. Cancel any time and keep everything on Free.</li>
            </ul>
            <p className="plan-note" role="note">
              Premium isn’t open for purchase yet. Every account is on the Free plan today and
              nothing is charged.
            </p>
          </section>
        </div>
        <p className="plan-footnote">
          Assistant allowances renew every day. Your saved goals, tasks and records stay available
          on either plan.
        </p>
      </main>
    </>
  );
}

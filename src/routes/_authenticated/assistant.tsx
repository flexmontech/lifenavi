import { createFileRoute, Link } from "@tanstack/react-router";
import { Sparkles, ArrowRight, Target } from "lucide-react";
import { Shell, meta } from "@/components/life/shared";
import { AssistantChat, ProposalList } from "@/components/life/chat";
import { useProposals } from "@/components/life/data";

export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => meta("Your AI Life Assistant"),
  component: Assistant,
});

function Assistant() {
  const proposals = useProposals();
  const empty = (proposals.data ?? []).length === 0;
  return (
    <Shell active="assistant">
      <div className="page-heading">
        <span className="eyebrow">A LITTLE GUIDANCE. YOUR NEXT CHAPTER.</span>
        <h1>
          Your AI Life Assistant <Sparkles size={30} />
        </h1>
        <p>A space to think things through and find your next small step.</p>
      </div>
      <div className="assistant-workspace">
        <div className="chat-panel">
          <div className="chat-header">
            <span className="icon-box blue">
              <Sparkles />
            </span>
            <div>
              <strong>Let’s find your direction</strong>
              <small>PLANS ACROSS ALL EIGHT LIFE AREAS</small>
            </div>
            <span className="status-dot" />
          </div>
          <AssistantChat />
        </div>
        <aside className="proposal-panel">
          <div className="proposal-heading">
            <h3>Your next steps</h3>
            <span className="review-pill">Review first</span>
          </div>
          <p>Suggestions wait here until you approve, edit or reject them.</p>
          {empty ? (
            <div className="proposal-empty">
              <Target size={38} />
              <h3>Possibilities start here.</h3>
              <p>Share what’s on your mind to see suggested goals, tasks, habits and reminders.</p>
            </div>
          ) : (
            <ProposalList />
          )}
          <Link to="/dashboard" className="button full">
            Go to my dashboard <ArrowRight size={17} />
          </Link>
        </aside>
      </div>
    </Shell>
  );
}

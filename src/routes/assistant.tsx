import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Sparkles, ArrowUp, Check, X, Pencil, ArrowRight, ShieldCheck } from "lucide-react";
import { Shell, meta } from "@/components/life/shared";
import { useLife } from "@/components/life/context";
import { propose, updateProposal, approvedItems, modules } from "@/lib/life";
export const Route = createFileRoute("/assistant")({
  head: () => meta("Your AI Life Assistant"),
  component: Assistant,
});
function Assistant() {
  const state = useLife();
  const [input, setInput] = useState("");
  const [edit, setEdit] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [notice, setNotice] = useState("");
  function send(text: string) {
    if (!text.trim() || !state.aiEnabled) return;
    const next = propose(text, state.interests).map((p) => ({ ...p, id: crypto.randomUUID() }));
    state.setMessages([
      ...state.messages,
      { role: "user", text },
      {
        role: "assistant",
        text: "Prototype response: Let’s start with a few manageable steps. These are example suggestions matched to your words, not live AI advice. Edit them to fit your life, then approve only what feels right.",
      },
    ]);
    state.setProposals([...state.proposals, ...next]);
    setInput("");
    setNotice("");
  }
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
              <small>GUIDED PROTOTYPE · NOT LIVE AI</small>
            </div>
            <span className="status-dot" />
          </div>
          <div className="conversation" aria-live="polite">
            <div className="welcome-message">
              <Sparkles size={25} />
              <h3>Welcome to LifeNavigator{state.name ? `, ${state.name}` : ""}.</h3>
              <p>What would you like to organise, improve or achieve in your life?</p>
              <p className="muted">
                You don’t need all the answers. Just tell me what’s on your mind.
              </p>
            </div>
            {state.messages.map((m, i) => (
              <div className={`chat-message ${m.role}`} key={i}>
                {m.role === "assistant" && <Sparkles size={17} />}
                <p>{m.text}</p>
              </div>
            ))}
          </div>
          {state.messages.length === 0 && (
            <div className="prompt-grid">
              {[
                "Help me organise my week",
                "I want to improve my fitness",
                "Help me manage my monthly expenses",
                "Organise my family activities",
                "Help me find a new job",
                "Review my goals",
              ].map((p) => (
                <button key={p} disabled={!state.aiEnabled} onClick={() => send(p)}>
                  {p}
                  <ArrowRight size={14} />
                </button>
              ))}
            </div>
          )}
          <form
            className="chat-input"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <textarea
              aria-label="Tell your assistant what matters"
              placeholder={
                state.aiEnabled
                  ? "What would you like to make room for?"
                  : "Assistant is paused. Enable it in account settings."
              }
              value={input}
              disabled={!state.aiEnabled}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
            />
            <button
              className="send-button"
              disabled={!input.trim() || !state.aiEnabled}
              aria-label="Send message"
            >
              <ArrowUp size={21} />
            </button>
          </form>
          <small className="chat-disclaimer">
            <ShieldCheck size={13} /> No live AI. No health or financial advice. You’re always in
            control.
          </small>
        </div>
        <aside className="proposal-panel">
          <div className="proposal-heading">
            <h3>Your next steps</h3>
            <span className="prototype-pill">Review first</span>
          </div>
          <p>Only approved suggestions appear in your dashboard. Nothing is permanently saved.</p>
          {state.proposals.length === 0 ? (
            <div className="proposal-empty">
              <TargetIcon size={38} />
              <h3>Possibilities start here.</h3>
              <p>Share an intention to see example goals and tasks.</p>
            </div>
          ) : (
            state.proposals.map((p) => {
              const m = modules.find((m) => m.id === p.module);
              return (
                <div key={p.id} className={`proposal-card ${p.status}`}>
                  <span className={`module-badge ${m?.color ?? "blue"}`}>{m?.name}</span>
                  {edit === p.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (draft.trim()) {
                          state.setProposals(
                            state.proposals.map((v) =>
                              v.id === p.id ? { ...v, title: draft.trim(), status: "pending" } : v,
                            ),
                          );
                          setEdit(null);
                        }
                      }}
                    >
                      <input
                        aria-label="Edit suggested step"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        required
                      />
                      <button className="button small">Save edit</button>
                      <button type="button" className="text-link" onClick={() => setEdit(null)}>
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <>
                      <h4>{p.title}</h4>
                      <small>Example task · No date assigned</small>
                      {p.status === "pending" ? (
                        <div className="proposal-actions">
                          <button
                            className="approve"
                            onClick={() => {
                              state.setProposals(updateProposal(state.proposals, p.id, "approved"));
                              setNotice("Step approved. It now appears in your dashboard.");
                            }}
                          >
                            <Check size={14} />
                            Approve
                          </button>
                          <button
                            aria-label={`Edit ${p.title}`}
                            onClick={() => {
                              setEdit(p.id);
                              setDraft(p.title);
                            }}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            aria-label={`Reject ${p.title}`}
                            onClick={() =>
                              state.setProposals(updateProposal(state.proposals, p.id, "rejected"))
                            }
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ) : (
                        <div className="proposal-status">
                          {p.status === "approved" ? <Check size={14} /> : <X size={14} />}{" "}
                          {p.status === "approved"
                            ? "Approved · Added to your dashboard"
                            : "Rejected · Not added"}
                          <button
                            onClick={() =>
                              state.setProposals(updateProposal(state.proposals, p.id, "pending"))
                            }
                          >
                            Undo
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              );
            })
          )}
          <div role="status" className="success-notice">
            {notice}
          </div>
          <Link to="/dashboard" className="button full">
            {approvedItems(state.proposals).length
              ? "See my dashboard"
              : "Pause and go to dashboard"}
            <ArrowRight size={17} />
          </Link>
        </aside>
      </div>
    </Shell>
  );
}
import { Target as TargetIcon } from "lucide-react";

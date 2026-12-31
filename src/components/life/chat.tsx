import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link, useLocation } from "@tanstack/react-router";
import { Sparkles, ArrowUp, Check, X, Pencil, ArrowRight, ShieldCheck, Minus } from "lucide-react";
import { sendAssistantMessage } from "@/lib/assistant.functions";
import { allowanceLeft, formatDate, kindLabels, modules, todayIso } from "@/lib/life";
import { keys, useLifeActions, useMessages, usePlan, useProfile, useProposals } from "./data";

const starters = [
  "Help me organise my week",
  "I want to improve my fitness",
  "Help me manage my monthly expenses",
  "Organise my family activities",
  "Help me find a new job",
  "Review my goals",
];

export function ProposalList({ compact = false }: { compact?: boolean }) {
  const proposals = useProposals();
  const actions = useLifeActions();
  const [edit, setEdit] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const list = (proposals.data ?? []).filter((p) => (compact ? p.status === "pending" : true));
  if (!list.length) return null;
  return (
    <div className={compact ? "proposal-list compact" : "proposal-list"}>
      {list.map((p) => {
        const m = modules.find((x) => x.id === p.module);
        return (
          <div key={p.id} className={`proposal-card ${p.status}`}>
            <span className={`module-badge ${m?.color ?? "blue"}`}>{m?.name ?? "Life"}</span>
            {edit === p.id ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  actions.updateProposal.mutate({ id: p.id, patch: { title: draft.trim() } });
                  setEdit(null);
                }}
              >
                <input
                  aria-label="Edit suggested step"
                  value={draft}
                  maxLength={200}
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
                {p.notes && <p className="proposal-notes">{p.notes}</p>}
                <small>
                  {kindLabels[p.kind] ?? "Step"} · {formatDate(p.item_date)}
                </small>
                {p.status === "pending" ? (
                  <div className="proposal-actions">
                    <button
                      className="approve"
                      disabled={actions.approve.isPending}
                      onClick={() => actions.approve.mutate(p.id)}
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
                        actions.updateProposal.mutate({ id: p.id, patch: { status: "rejected" } })
                      }
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <div className="proposal-status">
                    {p.status === "approved" ? <Check size={14} /> : <X size={14} />}{" "}
                    {p.status === "approved" ? "Approved · Saved to your plan" : "Rejected · Not saved"}
                  </div>
                )}
              </>
            )}
          </div>
        );
      })}
      {actions.approve.isError && (
        <p role="alert" className="form-error">
          That suggestion could not be saved. Please try again.
        </p>
      )}
    </div>
  );
}

export function AssistantChat({ compact = false }: { compact?: boolean }) {
  const qc = useQueryClient();
  const { pathname } = useLocation();
  const profile = useProfile();
  const messages = useMessages();
  const plan = usePlan();
  const send = useServerFn(sendAssistantMessage);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState("");
  const [notice, setNotice] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const paused = profile.data ? !profile.data.ai_enabled : false;
  const left = plan.data ? allowanceLeft(plan.data.limit, plan.data.used) : null;

  const mutation = useMutation({
    mutationFn: (text: string) => send({ data: { text, page: pathname, today: todayIso() } }),
    onSuccess: async (result) => {
      if (result.ok) setNotice("");
      else if (result.reason === "allowance")
        setNotice(
          "You’ve reached today’s assistant allowance. You can chat again after midnight UTC. In the meantime, your saved plans and suggestions are here for you to explore.",
        );
      else if (result.reason === "paused")
        setNotice("Your assistant is switched off. You can turn it on in Account settings.");
      else {
        setNotice("The assistant couldn’t answer just now. Your message wasn’t counted — please try again.");
        setInput((current) => current || sending);
      }
      await Promise.all(
        [keys.messages, keys.proposals, keys.plan, keys.profile].map((queryKey) =>
          qc.invalidateQueries({ queryKey }),
        ),
      );
      setSending("");
    },
    onError: () => {
      setNotice("The assistant couldn’t answer just now. Please try again.");
      setInput((current) => current || sending);
      setSending("");
    },
  });

  const count = messages.data?.length ?? 0;
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [count, sending]);

  function submit(text: string) {
    const clean = text.trim();
    if (!clean || mutation.isPending || paused) return;
    setSending(clean);
    setInput("");
    setNotice("");
    mutation.mutate(clean);
  }

  return (
    <div className={compact ? "chat-body compact" : "chat-body"}>
      <div className="conversation" aria-live="polite">
        {count === 0 && !sending && !messages.isPending && (
          <div className="welcome-message">
            <Sparkles size={25} />
            <h3>
              Welcome to LifeNavigator
              {profile.data?.display_name ? `, ${profile.data.display_name}` : ""}.
            </h3>
            <p>What would you like to organise, improve or achieve in your life?</p>
            <p className="muted">You don’t need all the answers. Just tell me what’s on your mind.</p>
          </div>
        )}
        {(messages.data ?? []).map((m) => (
          <div className={`chat-message ${m.role}`} key={m.id}>
            {m.role === "assistant" && <Sparkles size={17} />}
            <p>{m.content}</p>
          </div>
        ))}
        {sending && (
          <>
            <div className="chat-message user">
              <p>{sending}</p>
            </div>
            <div className="chat-message assistant" role="status">
              <Sparkles size={17} />
              <p className="typing">Thinking it through…</p>
            </div>
          </>
        )}
        {compact && <ProposalList compact />}
        <div ref={end} />
      </div>
      {count === 0 && !sending && !messages.isPending && (
        <div className="prompt-grid">
          {(compact ? starters.slice(0, 4) : starters).map((p) => (
            <button key={p} disabled={paused} onClick={() => submit(p)}>
              {p}
              <ArrowRight size={14} />
            </button>
          ))}
        </div>
      )}
      {notice && (
        <p role="alert" className="chat-notice">
          {notice}{" "}
          {paused && (
            <Link to="/module/$area" params={{ area: "settings" }}>
              Open settings
            </Link>
          )}
        </p>
      )}
      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          submit(input);
        }}
      >
        <textarea
          aria-label="Message your assistant"
          placeholder={
            paused
              ? "Your assistant is switched off in Account settings."
              : "What would you like to make room for?"
          }
          value={input}
          maxLength={2000}
          disabled={paused}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit(input);
            }
          }}
        />
        <button
          className="send-button"
          disabled={!input.trim() || mutation.isPending || paused}
          aria-label="Send message"
        >
          <ArrowUp size={21} />
        </button>
      </form>
      <small className="chat-disclaimer">
        <ShieldCheck size={13} />{" "}
        {left === null
          ? "Nothing is saved until you approve it."
          : left === 0
            ? "Your next assistant message is available after midnight UTC · Nothing is saved until you approve it."
            : `${left} assistant ${left === 1 ? "message" : "messages"} available today · Nothing is saved until you approve it.`}
      </small>
    </div>
  );
}

/** Floating assistant, available on every signed-in screen except the full assistant page. */
export function ChatWidget() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const pending = (useProposals().data ?? []).filter((p) => p.status === "pending").length;
  if (pathname.startsWith("/assistant") || pathname.startsWith("/onboarding")) return null;
  return (
    <>
      {open && (
        <section className="chat-widget" role="dialog" aria-label="Ask LifeNavigator">
          <header className="chat-widget-head">
            <span className="chat-fab-icon">
              <Sparkles size={18} />
            </span>
            <div>
              <strong>Ask LifeNavigator</strong>
              <small>Your AI Life Assistant</small>
            </div>
            <Link to="/assistant" className="text-link" onClick={() => setOpen(false)}>
              Full view
            </Link>
            <button aria-label="Minimise assistant" onClick={() => setOpen(false)}>
              <Minus size={18} />
            </button>
          </header>
          <AssistantChat compact />
        </section>
      )}
      {!open && (
        <button className="chat-fab" onClick={() => setOpen(true)} aria-label="Ask LifeNavigator">
          <span className="chat-fab-icon">
            <Sparkles size={20} />
          </span>
          <span className="chat-fab-label">Ask LifeNavigator</span>
          {pending > 0 && <span className="chat-fab-badge">{pending}</span>}
        </button>
      )}
    </>
  );
}

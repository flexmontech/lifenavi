import { Flame, Trash2, Check } from "lucide-react";
import { formatDate, kindLabels, modules, todayIso } from "@/lib/life";
import { useLifeActions, type Item } from "./data";

/** One saved goal, task, habit, reminder or entry, with the controls that fit its kind. */
export function ItemRow({ item, showModule = false }: { item: Item; showModule?: boolean }) {
  const actions = useLifeActions();
  const today = todayIso();
  const m = modules.find((x) => x.id === item.module);
  const details = [
    showModule ? m?.name : null,
    kindLabels[item.kind],
    item.item_date ? formatDate(item.item_date) : null,
    item.amount != null
      ? item.module === "finance"
        ? `${item.amount < 0 ? "Spent" : "Received"} ${Math.abs(item.amount).toFixed(2)}`
        : `${item.amount} ${m?.log.unit ?? ""}`
      : null,
    item.kind === "habit" && item.streak > 0 ? `${item.streak}-day streak` : null,
    item.source === "assistant" ? "Approved by you" : null,
  ].filter(Boolean);
  const overdue =
    !item.done && item.kind !== "log" && item.kind !== "habit" && !!item.item_date && item.item_date < today;
  return (
    <div className={`task-row item-row ${item.done ? "complete" : ""}`}>
      {item.kind === "habit" ? (
        <button
          className={`habit-check ${item.last_done_on === today ? "done" : ""}`}
          aria-label={`Check in: ${item.title}`}
          disabled={item.last_done_on === today}
          onClick={() => actions.checkIn(item)}
        >
          {item.last_done_on === today ? <Check size={15} /> : <Flame size={15} />}
        </button>
      ) : item.kind === "log" ? (
        <span className="log-dot" />
      ) : (
        <input
          type="checkbox"
          aria-label={`Mark done: ${item.title}`}
          checked={item.done}
          onChange={() => actions.toggleDone(item)}
        />
      )}
      <span>
        {item.title}
        {item.notes && <em className="item-notes">{item.notes}</em>}
        <small>
          {overdue && <b className="overdue">Overdue</b>}
          {details.join(" · ")}
        </small>
      </span>
      <button
        className="row-delete"
        aria-label={`Delete ${item.title}`}
        onClick={() => actions.deleteItem.mutate(item.id)}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );
}

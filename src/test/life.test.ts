import { describe, it, expect } from "vitest";
import { sanitizeProposals, allowanceLeft, checkInHabit, dueBucket } from "@/lib/life";

describe("Assistant suggestions stay reviewable", () => {
  const good = { kind: "task", module: "fitness", title: " Walk 20 minutes ", notes: "", date: null };
  it("keeps a valid suggestion and trims it", () => {
    expect(sanitizeProposals([good], 3)).toEqual([
      { kind: "task", module: "fitness", title: "Walk 20 minutes", notes: "", item_date: null },
    ]);
  });
  it("drops suggestions for unknown life areas or kinds", () => {
    expect(
      sanitizeProposals(
        [
          { ...good, module: "banking" },
          { ...good, kind: "payment" },
          { ...good, title: "  " },
        ],
        3,
      ),
    ).toHaveLength(0);
  });
  it("never returns more suggestions than the plan allows", () => {
    expect(sanitizeProposals([good, good, good, good, good], 3)).toHaveLength(3);
  });
  it("ignores dates that are not real calendar dates", () => {
    expect(sanitizeProposals([{ ...good, date: "next week" }], 3)[0]?.item_date).toBeNull();
    expect(sanitizeProposals([{ ...good, date: "2027-01-04" }], 3)[0]?.item_date).toBe("2027-01-04");
  });
  it("returns nothing when the provider sends something unexpected", () => {
    expect(sanitizeProposals("save everything", 3)).toEqual([]);
  });
});

describe("Assistant allowance", () => {
  it("provides one daily message for the temporary client testing allowance", () => {
    expect(allowanceLeft(1, 0)).toBe(1);
    expect(allowanceLeft(1, 1)).toBe(0);
    expect(allowanceLeft(1, 2)).toBe(0);
  });
  it("counts down and never goes below zero", () => {
    expect(allowanceLeft(10, 4)).toBe(6);
    expect(allowanceLeft(10, 12)).toBe(0);
  });
});

describe("Habit streaks", () => {
  it("grows on consecutive days", () => {
    expect(checkInHabit({ last_done_on: "2027-01-03", streak: 2 }, "2027-01-04").streak).toBe(3);
  });
  it("restarts after a missed day", () => {
    expect(checkInHabit({ last_done_on: "2027-01-01", streak: 5 }, "2027-01-04").streak).toBe(1);
  });
  it("counts the same day only once", () => {
    expect(checkInHabit({ last_done_on: "2027-01-04", streak: 3 }, "2027-01-04").streak).toBe(3);
  });
});

describe("Reminder timing", () => {
  it("sorts dates into overdue, today and upcoming", () => {
    expect(dueBucket("2027-01-03", "2027-01-04")).toBe("overdue");
    expect(dueBucket("2027-01-04", "2027-01-04")).toBe("today");
    expect(dueBucket("2027-01-09", "2027-01-04")).toBe("soon");
    expect(dueBucket(null, "2027-01-04")).toBe("none");
  });
});

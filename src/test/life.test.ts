import { describe, it, expect } from "vitest";
import { propose, updateProposal, approvedItems } from "@/lib/life";
describe("Approval-first prototype", () => {
  it("matches fitness and family intentions without forcing every module", () => {
    expect(
      propose("I want to improve my fitness and spend time with my family", []).map(
        (p) => p.module,
      ),
    ).toEqual(["fitness", "family"]);
  });
  it("keeps generated suggestions out of the dashboard until approved", () => {
    expect(approvedItems(propose("Improve my fitness", []))).toHaveLength(0);
  });
  it("adds only an explicitly approved suggestion", () => {
    const items = propose("Improve my fitness and family life", []);
    const id = items[0]?.id;
    if (!id) throw new Error("Missing proposal");
    expect(approvedItems(updateProposal(items, id, "approved")).map((p) => p.id)).toEqual([id]);
  });
  it("never adds rejected suggestions", () => {
    const items = propose("Improve my fitness", []);
    const id = items[0]?.id;
    if (!id) throw new Error("Missing proposal");
    expect(approvedItems(updateProposal(items, id, "rejected"))).toHaveLength(0);
  });
  it("supports optional interests when an intention is broad", () => {
    expect(propose("I need a fresh start", ["family"]).map((p) => p.module)).toEqual(["family"]);
  });
  it("allows skipping all interests with one small planning suggestion", () => {
    expect(propose("Where do I start?", []).map((p) => p.module)).toEqual(["planner"]);
  });
});

import { streamResponse } from "@lovable.dev/ai-gateway";
import { moduleIds, proposalKinds } from "./life";

/**
 * The only file that talks to the AI provider. Swap the body of generatePlan to
 * change provider; callers depend only on PlanRequest and PlanResult.
 */
export type PlanRequest = {
  instructions: string;
  context: string;
  history: { role: "user" | "assistant"; content: string }[];
  message: string;
};
export type PlanResult = {
  reply: string;
  proposals: unknown;
  memory: string;
  inputTokens: number;
  outputTokens: number;
};

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["reply", "proposals", "memory"],
  properties: {
    reply: { type: "string" },
    memory: { type: "string" },
    proposals: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["kind", "module", "title", "notes", "date"],
        properties: {
          kind: { type: "string", enum: [...proposalKinds] },
          module: { type: "string", enum: moduleIds },
          title: { type: "string" },
          notes: { type: "string" },
          date: { type: ["string", "null"] },
        },
      },
    },
  },
};

export async function generatePlan(req: PlanRequest): Promise<PlanResult> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: req.instructions,
    input: [
      { role: "developer", content: req.context },
      ...req.history.map((m) => ({ role: m.role, content: m.content })),
      { role: "user", content: req.message },
    ],
    text: { format: { type: "json_schema", name: "life_plan", schema, strict: true } },
  });
  let text = "";
  let completed = false;
  let inputTokens = 0;
  let outputTokens = 0;
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") text += event.delta;
    else if (event.type === "response.completed") {
      completed = true;
      inputTokens = event.response.usage?.input_tokens ?? 0;
      outputTokens = event.response.usage?.output_tokens ?? 0;
    }
  }
  if (!completed) throw new Error("Assistant response did not complete");
  const parsed: unknown = JSON.parse(text);
  if (!parsed || typeof parsed !== "object") throw new Error("Assistant response was not an object");
  const o = parsed as Record<string, unknown>;
  const reply = typeof o["reply"] === "string" ? o["reply"].trim() : "";
  if (!reply) throw new Error("Assistant response had no reply");
  return {
    reply: reply.slice(0, 4000),
    proposals: o["proposals"],
    memory: typeof o["memory"] === "string" ? o["memory"].trim().slice(0, 1200) : "",
    inputTokens,
    outputTokens,
  };
}

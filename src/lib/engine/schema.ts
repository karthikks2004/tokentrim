import { z } from "zod";
import { getModel } from "../pricing/catalog";

export const TASK_TYPES = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;

export const QUALITY_LEVELS = ["frontier", "good-enough", "cheapest"] as const;

export type TaskType = (typeof TASK_TYPES)[number];
export type Quality = (typeof QUALITY_LEVELS)[number];

export const TASK_LABELS: Record<TaskType, string> = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code",
  rag: "RAG / Q&A",
  agentic: "Agentic",
};

export const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Must stay frontier",
  "good-enough": "Good enough",
  cheapest: "Cheapest that works",
};

const share = z.number().min(0).max(1);

export const WorkloadLineSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().max(80).default(""),
  modelId: z.string().refine((id) => getModel(id) !== undefined, {
    message: "Unknown model",
  }),
  requestsPerMonth: z.number().int().min(0).max(10_000_000_000),
  avgInputTokens: z.number().min(0).max(2_000_000),
  avgOutputTokens: z.number().min(0).max(200_000),
  taskType: z.enum(TASK_TYPES),
  quality: z.enum(QUALITY_LEVELS),
  /** Share of each prompt that is the same prefix every time (system prompt, docs). */
  repeatedPrefixShare: share,
  /** Share of requests that can wait for a batch job. */
  batchableShare: share,
});

export type WorkloadLine = z.infer<typeof WorkloadLineSchema>;

export const WorkloadSchema = z.object({
  lines: z.array(WorkloadLineSchema).min(1).max(20),
});

export type Workload = z.infer<typeof WorkloadSchema>;

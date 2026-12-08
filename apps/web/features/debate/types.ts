import { z } from "zod";

export const MIN_PERSONAS = 2;
export const MAX_PERSONAS = 5;
export const DEFAULT_ROUNDS = 3;
export const MAX_TOPIC_LENGTH = 200;

export const personaIds = [
  "supporter",
  "opponent",
  "realist",
  "optimist",
  "lawyer",
  "engineer",
  "citizen",
  "philosopher",
] as const;
export type PersonaId = (typeof personaIds)[number];
export type SpeakerId = PersonaId | "moderator";

export const debateRequestSchema = z.object({
  topic: z.string().trim().min(1, "議題を入力してください").max(MAX_TOPIC_LENGTH),
  personaIds: z
    .array(z.enum(personaIds))
    .min(MIN_PERSONAS, `役割は${MIN_PERSONAS}体以上選んでください`)
    .max(MAX_PERSONAS, `役割は${MAX_PERSONAS}体まで選べます`)
    .refine((ids) => new Set(ids).size === ids.length, "同じ役割は選べません"),
});
export type DebateRequest = z.infer<typeof debateRequestSchema>;

export const stanceSchema = z.enum(["agree", "disagree", "neutral"]);
export type Stance = z.infer<typeof stanceSchema>;

export const conclusionSchema = z.object({
  summary: z.string(),
  pros: z.array(z.string()).default([]),
  cons: z.array(z.string()).default([]),
  issues: z.array(z.string()).default([]),
  stances: z
    .array(
      z.object({
        personaId: z.string(),
        stance: stanceSchema.catch("neutral"),
        reason: z.string().default(""),
      }),
    )
    .default([]),
});
export type Conclusion = z.infer<typeof conclusionSchema>;

/** サーバー → ブラウザへ SSE で流すイベント */
export type DebateEvent =
  | { type: "turn_start"; turnId: number; speakerId: SpeakerId; round: number }
  | { type: "delta"; turnId: number; text: string }
  | { type: "turn_end"; turnId: number }
  | { type: "conclusion"; conclusion: Conclusion }
  | { type: "conclusion_raw"; text: string }
  | { type: "error"; message: string }
  | { type: "done" };

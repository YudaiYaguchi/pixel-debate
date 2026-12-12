import { z } from "zod";

export const chatRequestSchema = z.object({
  message: z.string().min(1, "message is required"),
  model: z.string().optional(),
});

export const chatResponseSchema = z.object({
  reply: z.string(),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
export type ChatResponse = z.infer<typeof chatResponseSchema>;

export type ChatErrorResponse = {
  error: string;
};

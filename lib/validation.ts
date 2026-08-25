import { z } from "zod";
import type { ApiChatMessage } from "@/types/chat";

/**
 * Server-side limits. These are the source of truth — the client mirrors
 * them for UX (disabling the send button, a character counter) but the
 * API route re-validates every request against these same constants, so
 * a request can never bypass them by skipping the client.
 */
export const MAX_MESSAGES = 30;
export const MAX_MESSAGE_LENGTH = 8000;
export const MAX_TOTAL_LENGTH = 50000;

export const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z
    .string()
    .min(1, "Message content cannot be empty.")
    .max(
      MAX_MESSAGE_LENGTH,
      `Message must be under ${MAX_MESSAGE_LENGTH} characters.`
    ),
});

export const chatRequestSchema = z
  .object({
    messages: z
      .array(chatMessageSchema)
      .min(1, "At least one message is required.")
      .max(
        MAX_MESSAGES,
        `A conversation cannot exceed ${MAX_MESSAGES} messages per request.`
      ),
  })
  .refine(
    (data) =>
      data.messages.reduce((sum, m) => sum + m.content.length, 0) <=
      MAX_TOTAL_LENGTH,
    {
      message: `Total conversation payload cannot exceed ${MAX_TOTAL_LENGTH} characters.`,
      path: ["messages"],
    }
  );

export type ChatRequestInput = z.infer<typeof chatRequestSchema>;

/**
 * Validates the shape we expect back from OpenRouter once we've pulled
 * `choices[0].message.content` out of its response. This is what stands
 * between a malformed upstream response and a crashed frontend.
 */
export const openRouterContentSchema = z
  .string()
  .min(1, "Neurix AI received an empty response.");

/**
 * The frontend keeps the *full* conversation in state and localStorage,
 * but only sends a bounded window of it as context on each request —
 * otherwise a long-running conversation would eventually fail the
 * MAX_MESSAGES / MAX_TOTAL_LENGTH checks above with no graceful recovery.
 *
 * This trims from the oldest end: take the most recent MAX_MESSAGES
 * messages, then drop older messages one at a time until the combined
 * length fits MAX_TOTAL_LENGTH. Older messages remain visible in the UI
 * and in localStorage — they just drop out of what the model sees.
 */
export function selectContextWindow(
  messages: ApiChatMessage[]
): ApiChatMessage[] {
  const windowed = messages.slice(-MAX_MESSAGES);
  let total = windowed.reduce((sum, m) => sum + m.content.length, 0);

  while (total > MAX_TOTAL_LENGTH && windowed.length > 1) {
    const removed = windowed.shift();
    total -= removed?.content.length ?? 0;
  }

  return windowed;
}

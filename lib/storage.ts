import type { ChatMessage, MessageRole } from "@/types/chat";

/**
 * Chat history lives entirely in the browser. There is no database and
 * no server-side session — this module is the whole persistence layer.
 *
 * Every function here is safe to call from anywhere: on the server
 * (where `window` doesn't exist), in private browsing (where storage
 * can throw on write), or against corrupted/foreign data left in the
 * key from a previous version of the app. Nothing in this file throws.
 */

const STORAGE_KEY = "neurix-ai-chat-history";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function isMessageRole(value: unknown): value is MessageRole {
  return value === "user" || value === "assistant";
}

function isValidMessage(value: unknown): value is ChatMessage {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    isMessageRole(candidate.role) &&
    typeof candidate.content === "string" &&
    typeof candidate.createdAt === "number"
  );
}

/**
 * Load the saved conversation. Returns an empty array if there is no
 * saved conversation, storage is unavailable, or the stored value
 * doesn't look like a message array — it never throws and never
 * returns partially-invalid data.
 */
export function loadMessages(): ChatMessage[] {
  if (!isBrowser()) return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isValidMessage);
  } catch {
    // Malformed JSON, or storage isn't available for some reason.
    // Treat it the same as "no history" rather than crashing the app.
    return [];
  }
}

/**
 * Persist the current conversation. Failures (private browsing, quota
 * exceeded, storage disabled) are swallowed on purpose: the chat still
 * works for the rest of the session in React state, it just won't
 * survive a refresh.
 */
export function saveMessages(messages: ChatMessage[]): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // Ignore — see doc comment above.
  }
}

/** Remove the saved conversation entirely (used by "New Chat"). */
export function clearMessages(): void {
  if (!isBrowser()) return;

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore — see doc comment above.
  }
}

/**
 * Shared chat types.
 *
 * `ChatMessage` is the UI/storage representation of a message: it carries
 * an id and timestamp so React can key list items and localStorage can
 * persist a stable history.
 *
 * `ApiChatMessage` is the trimmed-down shape actually sent to, and
 * received from, the OpenRouter API — just role + content, nothing the
 * server doesn't need.
 */

export type MessageRole = "user" | "assistant";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  createdAt: number;
}

export type ApiChatMessage = Pick<ChatMessage, "role" | "content">;

export interface ChatRequestBody {
  messages: ApiChatMessage[];
}

export interface ChatResponse {
  content: string;
}

export interface ChatErrorResponse {
  error: string;
}

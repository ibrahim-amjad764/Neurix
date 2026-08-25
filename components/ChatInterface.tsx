"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import { Header } from "@/components/Header";
import { EmptyState } from "@/components/EmptyState";
import { MessageBubble } from "@/components/MessageBubble";
import { ChatInput } from "@/components/ChatInput";
import { TypingIndicator } from "@/components/TypingIndicator";
import { loadMessages, saveMessages, clearMessages } from "@/lib/storage";
import { generateId } from "@/lib/utils";
import { MAX_MESSAGE_LENGTH, selectContextWindow } from "@/lib/validation";
import type {
  ChatErrorResponse,
  ChatMessage,
  ChatResponse,
} from "@/types/chat";

export function ChatInterface() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const scrollAnchorRef = useRef<HTMLDivElement>(null);

  // Restore any saved conversation once, on mount, client-side only.
  // This genuinely needs an effect: localStorage isn't reachable during
  // SSR, so the "external system" being synchronized here is the
  // browser's storage — exactly what useEffect is for, even though the
  // newest react-hooks rule flags any setState call inside an effect.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMessages(loadMessages());
    setHydrated(true);
  }, []);

  // Persist on every change, but only after the initial load above —
  // otherwise this would immediately overwrite saved history with an
  // empty array on first render.
  useEffect(() => {
    if (hydrated) saveMessages(messages);
  }, [messages, hydrated]);

  useEffect(() => {
    scrollAnchorRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, isLoading]);

  async function sendMessage(rawContent: string) {
    const content = rawContent.trim();

    if (!content) {
      setError("Please enter a message first.");
      return;
    }
    if (content.length > MAX_MESSAGE_LENGTH) {
      setError(`Message must be under ${MAX_MESSAGE_LENGTH} characters.`);
      return;
    }
    if (isLoading) return;

    setError(null);

    const userMessage: ChatMessage = {
      id: generateId(),
      role: "user",
      content,
      createdAt: Date.now(),
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setIsLoading(true);

    try {
      const maxRetries = 4;
      const baseDelay = 1000; // ms
      let attempt = 0;
      let lastErrorMessage: string | null = null;

      while (true) {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            // Only a bounded recent window is sent as model context; the
            // full conversation stays visible in the UI and localStorage.
            messages: selectContextWindow(
              nextMessages.map(({ role, content: c }) => ({
                role,
                content: c,
              })),
            ),
          }),
        });

        const data: unknown = await res.json().catch(() => null);

        if (
          res.ok &&
          data &&
          typeof (data as ChatResponse).content === "string"
        ) {
          const assistantMessage: ChatMessage = {
            id: generateId(),
            role: "assistant",
            content: (data as ChatResponse).content,
            createdAt: Date.now(),
          };
          setMessages((prev) => [...prev, assistantMessage]);
          break;
        }

        const message =
          (data as ChatErrorResponse | null)?.error ??
          "Neurix AI couldn't complete your request. Please try again.";

        // Retry on 429 Too Many Requests with exponential backoff.
        if (res.status === 429 && attempt < maxRetries) {
          attempt += 1;
          const delay = baseDelay * 2 ** (attempt - 1);
          await new Promise((r) => setTimeout(r, delay));
          lastErrorMessage = message;
          continue;
        }

        // Non-retriable or exhausted retries: surface the message.
        setError(message);
        return;
      }
    } catch (e) {
      setError("Neurix AI couldn't complete your request. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleNewChat() {
    if (messages.length > 0) {
      const confirmed = window.confirm(
        "Start a new chat? This will clear your current conversation.",
      );
      if (!confirmed) return;
    }
    setMessages([]);
    setInput("");
    setError(null);
    clearMessages();
  }

  return (
    <div className="flex h-dvh flex-col bg-background">
      <Header
        onNewChat={handleNewChat}
        hasMessages={messages.length > 0}
        isLoading={isLoading}
      />

      <main className="neurix-scroll flex-1 overflow-y-auto">
        {!hydrated ? null : messages.length === 0 ? (
          <EmptyState onSelectPrompt={sendMessage} />
        ) : (
          <div
            role="list"
            aria-label="Conversation"
            className="mx-auto flex max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6"
          >
            {messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {isLoading && <TypingIndicator />}
            <div ref={scrollAnchorRef} />
          </div>
        )}
      </main>

      {error && (
        <div
          role="alert"
          className="mx-auto flex w-full max-w-3xl items-start gap-2 px-4 pt-3 text-sm text-error sm:px-6"
        >
          <AlertCircle
            size={16}
            className="mt-0.5 shrink-0"
            aria-hidden="true"
          />
          <span>{error}</span>
        </div>
      )}

      <ChatInput
        value={input}
        onChange={setInput}
        onSend={() => sendMessage(input)}
        disabled={isLoading}
      />
    </div>
  );
}

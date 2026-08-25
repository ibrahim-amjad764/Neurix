"use client";

import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface NewChatButtonProps {
  onNewChat: () => void;
  disabled?: boolean;
}

/**
 * Starts a fresh conversation. Neurix AI only ever holds one conversation
 * at a time (see lib/storage.ts), so "start a new chat" and "clear the
 * saved history" are the same operation by design — there's no separate
 * multi-conversation model to keep in sync, so a second "clear" control
 * would just be this button under a different label.
 */
export function NewChatButton({ onNewChat, disabled }: NewChatButtonProps) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={onNewChat}
      disabled={disabled}
      aria-label="Start a new chat"
    >
      <Plus size={15} />
      New Chat
    </Button>
  );
}

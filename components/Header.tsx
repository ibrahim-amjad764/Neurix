import { Sparkles } from "lucide-react";
import { NewChatButton } from "@/components/NewChatButton";
import { ThemeToggle } from "@/components/ThemeToggle";

interface HeaderProps {
  onNewChat: () => void;
  hasMessages: boolean;
  isLoading: boolean;
}

export function Header({ onNewChat, hasMessages, isLoading }: HeaderProps) {
  return (
    <header className="flex shrink-0 items-center justify-between border-b border-border px-4 py-3 sm:px-6">
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-ai" aria-hidden="true" />
        <span className="font-display text-[15px] font-semibold tracking-tight">
          Neurix AI
        </span>
      </div>
      <div className="flex items-center gap-2">
        <NewChatButton
          onNewChat={onNewChat}
          disabled={isLoading || !hasMessages}
        />
        <ThemeToggle />
      </div>
    </header>
  );
}

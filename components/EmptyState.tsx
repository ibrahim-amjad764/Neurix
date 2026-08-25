import { Sparkles } from "lucide-react";
import { SuggestedPrompts } from "@/components/SuggestedPrompts";

interface EmptyStateProps {
  onSelectPrompt: (prompt: string) => void;
}

export function EmptyState({ onSelectPrompt }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 px-4 py-12 text-center animate-fade-up">
      <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-ai/15">
        <Sparkles size={26} className="text-ai animate-pulse-signal" aria-hidden="true" />
      </div>

      <div className="space-y-2">
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          Neurix AI
        </h1>
        <p className="text-sm font-medium text-muted-foreground">
          Your intelligent AI assistant
        </p>
        <p className="mx-auto max-w-sm text-sm text-muted-foreground">
          Ask questions, explore ideas, solve problems, and get helpful
          responses powered by AI.
        </p>
      </div>

      <SuggestedPrompts onSelect={onSelectPrompt} />
    </div>
  );
}

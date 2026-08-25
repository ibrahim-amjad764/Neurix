interface SuggestedPromptsProps {
  onSelect: (prompt: string) => void;
}

const PROMPTS = [
  "Explain React hooks simply",
  "Help me understand TypeScript",
  "Give me a JavaScript project idea",
  "Explain recursion like I'm a beginner",
];

/**
 * A small, fixed set of starter prompts — intentionally not configurable
 * or dynamically generated. Four is enough to demonstrate the pattern
 * without turning the empty state into its own feature.
 */
export function SuggestedPrompts({ onSelect }: SuggestedPromptsProps) {
  return (
    <div className="w-full max-w-lg">
      <p className="mb-3 text-center text-xs font-medium uppercase tracking-wide text-muted-foreground">
        Try asking
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => onSelect(prompt)}
            className="rounded-xl border border-border bg-card px-4 py-3 text-left text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            {prompt}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div
      className="flex animate-fade-up items-center gap-3"
      role="status"
      aria-label="Neurix AI is thinking"
    >
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ai/15">
        <span className="h-2 w-2 animate-pulse-signal rounded-full bg-ai" />
      </div>
      <div className="flex items-center gap-1 py-2" aria-hidden="true">
        <span className="h-1.5 w-1.5 animate-bounce-dot rounded-full bg-muted-foreground [animation-delay:-0.32s]" />
        <span className="h-1.5 w-1.5 animate-bounce-dot rounded-full bg-muted-foreground [animation-delay:-0.16s]" />
        <span className="h-1.5 w-1.5 animate-bounce-dot rounded-full bg-muted-foreground" />
      </div>
    </div>
  );
}

import { CopyButton } from "@/components/CopyButton";

interface CodeBlockProps {
  language?: string;
  code: string;
}

/**
 * Deliberately no syntax-highlighting library here: this is a chatbot,
 * not an IDE, and a highlighter would be a meaningfully heavier
 * dependency for a feature that clean monospace + a language label
 * already covers well. See dependencyinstall.md for the reasoning.
 */
export function CodeBlock({ language, code }: CodeBlockProps) {
  return (
    <div className="my-1 overflow-hidden rounded-lg border border-border bg-muted/60">
      <div className="flex items-center justify-between border-b border-border px-3 py-1.5">
        <span className="font-mono text-xs text-muted-foreground">
          {language || "code"}
        </span>
        <CopyButton text={code} label="Copy" />
      </div>
      <pre className="overflow-x-auto px-3 py-2.5 text-[13px] leading-relaxed">
        <code className="font-mono">{code}</code>
      </pre>
    </div>
  );
}

import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { Sparkles } from "lucide-react";
import { CopyButton } from "@/components/CopyButton";
import { CodeBlock } from "@/components/CodeBlock";
import type { ChatMessage } from "@/types/chat";

/**
 * `pre` is overridden to render unwrapped: the `code` override below
 * already produces a fully-styled block (via CodeBlock) for fenced code,
 * so keeping the default <pre> around it would nest a <pre> around a
 * <div> and duplicate the chrome. Inline code (no `language-*` class)
 * falls through to a plain <code>, styled by .neurix-prose in globals.css.
 */
const markdownComponents: Components = {
  pre({ children }) {
    return <>{children}</>;
  },
  code({ className, children, ...rest }) {
    const match = /language-(\w+)/.exec(className || "");
    if (match) {
      const codeText = String(children).replace(/\n$/, "");
      return <CodeBlock language={match[1]} code={codeText} />;
    }
    return (
      <code className={className} {...rest}>
        {children}
      </code>
    );
  },
};

interface MessageBubbleProps {
  message: ChatMessage;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex animate-fade-up justify-end" role="listitem">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[15px] text-primary-foreground sm:max-w-[75%]">
          <p className="whitespace-pre-wrap break-words">{message.content}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex animate-fade-up gap-3" role="listitem">
      <div
        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ai/15"
        aria-hidden="true"
      >
        <Sparkles size={14} className="text-ai" />
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="neurix-prose max-w-none break-words text-foreground">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
            {message.content}
          </ReactMarkdown>
        </div>
        <CopyButton text={message.content} className="-ml-2" />
      </div>
    </div>
  );
}

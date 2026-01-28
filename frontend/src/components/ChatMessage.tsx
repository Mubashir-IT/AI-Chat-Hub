import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Sparkles, Copy, Check } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  userAvatar?: string | null;
  userName?: string | null;
}

export function ChatMessage({ role, content, userAvatar, userName }: ChatMessageProps) {
  const isAI = role === "assistant";
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn(
      "w-full py-4 transition-colors",
      isAI ? "bg-background" : "bg-background"
    )}>
      <div className={cn(
        "max-w-4xl mx-auto px-4 flex gap-4 md:gap-6 items-start",
        !isAI && "flex-row-reverse text-right"
      )}>
        {/* Avatar */}
        <div className="shrink-0">
          <Avatar className={cn(
            "h-9 w-9 border shadow-sm",
            isAI ? "bg-primary text-primary-foreground border-primary" : "bg-background border-border"
          )}>
            {isAI ? (
              <AvatarFallback className="bg-primary text-primary-foreground">
                <Sparkles className="w-4 h-4" />
              </AvatarFallback>
            ) : (
              <>
                <AvatarImage src={userAvatar || undefined} />
                <AvatarFallback className="bg-muted">
                  <User className="w-4 h-4" />
                </AvatarFallback>
              </>
            )}
          </Avatar>
        </div>

        {/* Content Wrapper */}
        <div className={cn(
          "flex flex-col min-w-0 max-w-[85%] md:max-w-[70%]",
          !isAI && "items-end"
        )}>
          {/* Label */}
          <div className="text-xs font-semibold mb-1 text-muted-foreground uppercase tracking-wider">
            {isAI ? "AI Assistant" : (userName || "You")}
          </div>
          
          {/* Message Bubble */}
          <div className={cn(
            "relative group p-4 rounded-2xl",
            isAI 
              ? "bg-card text-card-foreground rounded-tl-none border-border" 
              : "bg-secondary text-secondary-foreground rounded-tr-none border-border"
          )}>
            <div className={cn(
              "prose prose-sm md:prose-base max-w-none break-words dark:prose-invert",
              !isAI && "text-left"
            )}>
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  code({node, inline, className, children, ...props}: any) {
                    return !inline ? (
                      <div className="relative">
                        <pre className={cn("bg-zinc-950 text-zinc-50 rounded-lg p-3 my-2 overflow-x-auto text-xs", className)}>
                          <code {...props}>{children}</code>
                        </pre>
                      </div>
                    ) : (
                      <code className={cn("bg-muted/50 px-1 py-0.5 rounded text-xs font-mono", className)} {...props}>
                        {children}
                      </code>
                    )
                  }
                }}
              >
                {content}
              </ReactMarkdown>
            </div>

            {/* Actions overlay */}
            <div className={cn(
              "absolute -bottom-8 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1",
              isAI ? "left-0" : "right-0"
            )}>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 text-muted-foreground hover:text-foreground bg-background/50 backdrop-blur"
                onClick={handleCopy}
              >
                {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

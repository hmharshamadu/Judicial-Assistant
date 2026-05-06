"use client";

import { useRef, useState } from "react";
import { ArrowUp, AudioLines } from "lucide-react";

import { useAppDispatch } from "@/lib/store";
import { sendMessage, resolveThinking } from "@/lib/store/chatSlice";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  className?: string;
}

const MOCK_REPLY =
  "I'm reviewing the case file and relevant precedents. Here's a structured summary based on the information available - let me know if you'd like me to dig deeper into any section.";

export function ChatInput({ className }: ChatInputProps) {
  const dispatch  = useAppDispatch();
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    dispatch(sendMessage({ content: trimmed }));
    setValue("");
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    setTimeout(() => {
      dispatch(resolveThinking({ threadId: "", content: MOCK_REPLY }));
    }, 1500);
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
    // Auto-grow
    const el = e.target;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  };

  return (
    <div
      className={cn(
        "flex items-center gap-2 w-full border border-border bg-card px-4 py-3",
        "shadow-[0_4px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.3)]",
        "focus-within:border-[hsl(var(--brand-purple)/0.4)] focus-within:shadow-[0_4px_24px_hsl(var(--brand-purple)/0.12)]",
        "transition-all duration-200",
        className
      )}
      style={{ borderRadius: "var(--radius)" }}
    >
      {/* Textarea — auto-grows, single line by default */}
      <textarea
        ref={textareaRef}
        rows={1}
        placeholder="Ask anything about your case…"
        value={value}
        onChange={handleInput}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
        className="flex-1 resize-none border-0 bg-transparent text-sm leading-relaxed placeholder:text-muted-foreground focus:outline-none"
        style={{ maxHeight: "160px", overflowY: "auto" }}
      />

      {/* Action buttons */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          aria-label="Voice input"
          className="flex h-8 w-8 items-center justify-center text-muted-foreground transition hover:bg-accent hover:text-foreground"
          style={{ borderRadius: "calc(var(--radius) * 0.75)" }}
        >
          <AudioLines className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleSend}
          aria-label="Send"
          disabled={!value.trim()}
          className={cn(
            "flex h-8 w-8 items-center justify-center transition",
            value.trim()
              ? "bg-primary text-primary-foreground hover:opacity-90 active:scale-95"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          )}
          style={{ borderRadius: "calc(var(--radius) * 0.75)" }}
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

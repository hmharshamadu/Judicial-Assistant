"use client";

import { useRef, useState } from "react";
import { ArrowUp, AudioLines } from "lucide-react";

import { useAppDispatch } from "@/lib/store";
import { sendMessage, resolveThinking, PdfAttachment } from "@/lib/store/chatSlice";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  className?: string;
}

/* ── Mock PDF document ── */
const PDF_URL = "https://mozilla.github.io/pdf.js/web/compressed.tracemonkey-pldi-09.pdf";
const PDF_FILENAME = "Case Analysis Report.pdf";
const PDF_PAGES = 14;

/* ── Universal response: always attach the PDF, highlight the user's exact query ── */
function getMockResponse(question: string): { reply: string; attachment: PdfAttachment } {
  const trimmed = question.trim();
  const label   = trimmed.length > 60 ? trimmed.slice(0, 57) + "…" : trimmed;

  return {
    reply: `I've searched the case file for "${label}" and highlighted every match found in the document.`,
    attachment: {
      url:       PDF_URL,
      filename:  PDF_FILENAME,
      pageCount: PDF_PAGES,
      // Single highlight — the viewer will find it on every page it appears
      highlights: [
        { page: 1, text: trimmed, label },
      ],
    },
  };
}

export function ChatInput({ className }: ChatInputProps) {
  const dispatch = useAppDispatch();
  const [value, setValue] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSend = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    dispatch(sendMessage({ content: trimmed }));
    setValue("");
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    const response = getMockResponse(trimmed);

    setTimeout(() => {
      dispatch(resolveThinking({
        threadId:   "",
        content:    response.reply,
        attachment: response.attachment,
      }));
    }, 1500);
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setValue(e.target.value);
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

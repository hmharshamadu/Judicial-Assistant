"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, ThumbsDown, ThumbsUp, Hash } from "lucide-react";

import { useAppSelector } from "@/lib/store";
import { ChatInput } from "@/components/chat/ChatInput";
import { Logo } from "@/components/common/Logo";
import { PdfCard } from "@/components/chat/PdfCard";
import { PdfPreviewModal } from "@/components/chat/PdfPreviewModal";
import { cn } from "@/lib/utils";
import { ChatMessage } from "@/lib/store/chatSlice";

/** Count non-overlapping occurrences of needle in haystack (case-insensitive). */
function countOccurrences(haystack: string, needle: string): number {
  if (!needle) return 0;
  const h = haystack.toLowerCase();
  const n = needle.toLowerCase();
  let count = 0;
  let pos = 0;
  while (true) {
    pos = h.indexOf(n, pos);
    if (pos === -1) break;
    count++;
    pos += n.length;
  }
  return count;
}

/**
 * Shows a small badge with how many times the search term from the PDF
 * attachment appears in the message content.
 */
function WordCountBadge({ message }: { message: ChatMessage }) {
  const searchTerm = message.attachment?.highlights?.[0]?.text;
  if (!searchTerm) return null;

  const count = countOccurrences(message.content, searchTerm);
  if (count === 0) return null;

  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-blue-100 dark:bg-blue-500/15 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:text-blue-300 ml-1.5 align-middle"
      title={`"${searchTerm}" appears ${count} time${count !== 1 ? "s" : ""} in this message`}
    >
      <Hash className="h-2.5 w-2.5" />
      {count} {count === 1 ? "match" : "matches"}
    </span>
  );
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1.5 px-1 py-0.5">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-2 w-2 rounded-full bg-muted-foreground/50 animate-thinking-dot"
          style={{ animationDelay: `${i * 0.2}s` }}
        />
      ))}
    </div>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={copy}
      className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground"
      aria-label="Copy"
    >
      {copied
        ? <Check className="h-3.5 w-3.5 text-emerald-500" />
        : <Copy className="h-3.5 w-3.5" />}
    </button>
  );
}

function AssistantActions({ text }: { text: string }) {
  const [vote, setVote] = useState<"up" | "down" | null>(null);
  return (
    <div className="mt-1.5 flex items-center gap-0.5">
      <CopyButton text={text} />
      <button
        onClick={() => setVote(vote === "up" ? null : "up")}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-md transition hover:bg-accent",
          vote === "up" ? "text-emerald-500" : "text-muted-foreground hover:text-foreground"
        )}
        aria-label="Thumbs up"
      >
        <ThumbsUp className="h-3.5 w-3.5" />
      </button>
      <button
        onClick={() => setVote(vote === "down" ? null : "down")}
        className={cn(
          "flex h-7 w-7 items-center justify-center rounded-md transition hover:bg-accent",
          vote === "down" ? "text-rose-500" : "text-muted-foreground hover:text-foreground"
        )}
        aria-label="Thumbs down"
      >
        <ThumbsDown className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function ChatThreadView() {
  const activeId   = useAppSelector((s) => s.chat.activeThreadId);
  const thread     = useAppSelector((s) => s.chat.threads.find((t) => t.id === activeId));
  const isThinking = useAppSelector((s) => s.chat.isThinking);
  const user       = useAppSelector((s) => s.auth.user);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [thread?.messages.length, isThinking]);

  if (!thread) return null;

  return (
    <div className="relative flex h-full w-full flex-col">

      {/* ── Scrollable messages ── */}
      <div className="scrollbar-thin flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-2xl space-y-5 px-4 pb-40 pt-8">
          {thread.messages.map((m) => (
            <div
              key={m.id}
              className={`flex animate-message-in ${
                m.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              {/* ── Assistant message ── */}
              {m.role === "assistant" && (
                <div className="flex items-start gap-2.5 max-w-[80%]">
                  <div className="mt-1 shrink-0">
                    <Logo showText={false} size="sm" />
                  </div>
                  <div>
                    <div
                      className="px-4 py-2.5 text-sm leading-relaxed bg-card border border-border"
                      style={{
                        borderRadius: "var(--radius)",
                        borderBottomLeftRadius: "calc(var(--radius) * 0.25)",
                      }}
                    >
                      {m.content}
                      {m.attachment && (
                        <>
                          <WordCountBadge message={m} />
                          <PdfCard attachment={m.attachment} />
                        </>
                      )}
                    </div>
                    <AssistantActions text={m.content} />
                  </div>
                </div>
              )}

              {/* ── User message ── */}
              {m.role === "user" && (
                <div className="flex items-start gap-2 max-w-[80%]">
                  {/* Copy on hover */}
                  <div className="mt-1 opacity-0 group-hover:opacity-100 transition">
                    <CopyButton text={m.content} />
                  </div>
                  <div className="group flex flex-col items-end gap-1.5">
                    <div
                      className="px-4 py-2.5 text-sm leading-relaxed bg-primary text-primary-foreground"
                      style={{
                        borderRadius: "var(--radius)",
                        borderBottomRightRadius: "calc(var(--radius) * 0.25)",
                      }}
                    >
                      {m.content}
                    </div>
                    {/* Copy button below user bubble */}
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition">
                      <CopyButton text={m.content} />
                    </div>
                  </div>
                  <div className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-200 to-orange-300 text-xs font-semibold text-amber-900">
                    {(user?.name ?? "U").charAt(0)}
                  </div>
                </div>
              )}
            </div>
          ))}

          {/* Thinking */}
          {isThinking && (
            <div className="flex items-start gap-2.5 justify-start animate-message-in">
              <div className="mt-1 shrink-0">
                <Logo showText={false} size="sm" />
              </div>
              <div
                className="border border-border bg-card px-4 py-3"
                style={{
                  borderRadius: "var(--radius)",
                  borderBottomLeftRadius: "calc(var(--radius) * 0.25)",
                }}
              >
                <ThinkingDots />
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* ── Pinned input bar ── */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/95 to-transparent pb-5 pt-8 px-4">
        <div className="mx-auto w-full max-w-2xl">
          <ChatInput />
          <p className="mt-2 text-center text-[11px] text-muted-foreground/60">
            AI outputs may be inaccurate - verify critical information.
          </p>
        </div>
      </div>

      <PdfPreviewModal />
    </div>
  );
}

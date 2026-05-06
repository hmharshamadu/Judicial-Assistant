"use client";

import { useAppDispatch, useAppSelector } from "@/lib/store";
import { sendMessage, resolveThinking } from "@/lib/store/chatSlice";
import { ChatInput } from "@/components/chat/ChatInput";
import { Orb } from "@/components/common/Orb";

const MOCK_REPLY =
  "I'm reviewing the case file and relevant precedents. Here's a structured summary based on the information available — let me know if you'd like me to dig deeper into any section.";

const suggestions = [
  {
    label: "Summarise this case",
    prompt: "Can you summarise the key facts and charges in this case?",
  },
  {
    label: "What are the charges?",
    prompt: "What are the charges filed in this case and their legal definitions?",
  },
  {
    label: "Maximum sentence",
    prompt: "What is the maximum sentence for the primary charge in this case?",
  },
  {
    label: "Key legal arguments",
    prompt: "What are the strongest legal arguments for the defence in this case?",
  },
  {
    label: "Draft a motion",
    prompt: "Draft a motion to dismiss based on the available case facts.",
  },
  {
    label: "Case timeline",
    prompt: "Create a chronological timeline of events in this case.",
  },
];

export function WelcomeScreen() {
  const dispatch   = useAppDispatch();
  const isThinking = useAppSelector((s) => s.chat.isThinking);

  const handleSuggestion = (prompt: string) => {
    dispatch(sendMessage({ content: prompt }));
    setTimeout(() => {
      dispatch(resolveThinking({ threadId: "", content: MOCK_REPLY }));
    }, 1500);
  };

  return (
    <div className="relative flex h-full w-full flex-col">

      {/* ── Centered hero ── */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 pb-44">
        <Orb size={100} speaking={isThinking} />

        <div className="mt-1 text-center">
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome to Judicial Assistant
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {isThinking
              ? "Thinking…"
              : "Ask anything about your case. Get structured, decision-ready insights."}
          </p>
        </div>

        {/* Suggestion chips */}
        <div className="mt-8 flex w-full max-w-2xl flex-wrap justify-center gap-2">
          {suggestions.map((s) => (
            <button
              key={s.label}
              onClick={() => handleSuggestion(s.prompt)}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground/80 transition hover:border-[hsl(var(--brand-purple)/0.4)] hover:bg-[hsl(var(--brand-purple)/0.06)] hover:text-foreground"
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* ── Pinned input ── */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-background via-background/95 to-transparent pb-5 pt-8 px-4">
        <div className="mx-auto w-full max-w-2xl">
          <ChatInput />
          <p className="mt-2 text-center text-[11px] text-muted-foreground/60">
            AI outputs may be inaccurate — verify critical information.
          </p>
        </div>
      </div>
    </div>
  );
}

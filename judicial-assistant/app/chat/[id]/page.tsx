"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ChevronDown, Palette, Plus } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/lib/store";
import { setActiveCase } from "@/lib/store/casesSlice";
import { newThread } from "@/lib/store/chatSlice";
import { togglePanel } from "@/lib/store/themeSlice";
import { ChatSidebar } from "@/components/layout/ChatSidebar";
import { ChatThreadView } from "@/components/chat/ChatThreadView";
import { WelcomeScreen } from "@/components/chat/WelcomeScreen";
import { Button } from "@/components/ui/button";

export default function ChatPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const dispatch = useAppDispatch();

  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const caseItem = useAppSelector((s) =>
    s.cases.items.find((c) => c.id === params.id)
  );
  const activeThreadId = useAppSelector((s) => s.chat.activeThreadId);
  const activeThread = useAppSelector((s) =>
    s.chat.threads.find((t) => t.id === activeThreadId)
  );

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
  }, [isAuthenticated, router]);

  useEffect(() => {
    if (params.id) dispatch(setActiveCase(params.id));
  }, [params.id, dispatch]);

  const showThread = activeThread && activeThread.messages.length > 0;

  return (
    <div className="flex h-screen w-full bg-shell">
      <ChatSidebar
        caseId={params.id}
        collapsed={sidebarCollapsed}
        onCollapse={() => setSidebarCollapsed(true)}
        onExpand={() => setSidebarCollapsed(false)}
      />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4">
          <div className="flex items-center gap-2">
            <button className="flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1.5 text-sm font-medium hover:bg-accent">
              Judicial Assistant <span className="text-muted-foreground">5.0</span>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
            {caseItem && (
              <span className="hidden items-center gap-1.5 rounded-md bg-accent/50 px-2.5 py-1.5 text-xs text-muted-foreground md:inline-flex">
                Case · <span className="font-medium text-foreground">{caseItem.caseNumber}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              size="icon"
              variant="ghost"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              onClick={() => dispatch(togglePanel())}
              aria-label="Customize theme"
            >
              <Palette className="h-4 w-4" />
            </Button>
            <Button onClick={() => dispatch(newThread())} size="sm" className="gap-1.5">
              <Plus className="h-3.5 w-3.5" />
              New Chat
            </Button>
          </div>
        </header>

        {/* Body */}
        <div className="relative flex-1 overflow-hidden">
          {showThread ? <ChatThreadView /> : <WelcomeScreen />}
        </div>
      </div>
    </div>
  );
}

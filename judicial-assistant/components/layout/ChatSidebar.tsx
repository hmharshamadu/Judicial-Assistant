"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronsUpDown, LogOut, MessageCircle, MessageSquare,
  PanelLeftClose, PanelLeftOpen, Pencil, Search, Settings, X,
} from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/lib/store";
import { logout } from "@/lib/store/authSlice";
import { newThread, selectThread } from "@/lib/store/chatSlice";
import { Logo } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

interface ChatSidebarProps {
  caseId: string;
  collapsed?: boolean;
  onCollapse?: () => void;
  onExpand?: () => void;
}

/* ── Search modal ── */
function SearchModal({ onClose }: { onClose: () => void }) {
  const dispatch = useAppDispatch();
  const threads  = useAppSelector((s) => s.chat.threads);
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { inputRef.current?.focus(); }, []);

  const filtered = threads.filter((t) =>
    t.title.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (id: string) => { dispatch(selectThread(id)); onClose(); };
  const handleNew    = () => { dispatch(newThread()); onClose(); };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg mx-4 bg-card border border-border shadow-2xl overflow-hidden"
        style={{ borderRadius: "var(--radius)" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats…"
            className="flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            onClick={onClose}
            className="flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* New chat */}
        <button
          onClick={handleNew}
          className="flex w-full items-center gap-3 px-4 py-3 text-sm transition hover:bg-accent border-b border-border"
        >
          <Pencil className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">New chat</span>
        </button>

        {/* Thread list */}
        <div className="max-h-80 overflow-y-auto">
          {filtered.length > 0 && (
            <p className="px-4 pt-3 pb-1 text-xs font-medium text-muted-foreground">
              {query ? "Results" : "Today"}
            </p>
          )}
          <ul className="pb-2">
            {filtered.map((t) => (
              <li key={t.id}>
                <button
                  onClick={() => handleSelect(t.id)}
                  className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-foreground/80 transition hover:bg-accent hover:text-foreground"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <span className="truncate">{t.title}</span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-muted-foreground">
                No chats found
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ── Collapsed mini sidebar ── */
function CollapsedSidebar({ onExpand }: { onExpand?: () => void }) {
  const dispatch       = useAppDispatch();
  const threads        = useAppSelector((s) => s.chat.threads);
  const activeThreadId = useAppSelector((s) => s.chat.activeThreadId);
  const user           = useAppSelector((s) => s.auth.user);

  const [popoverOpen, setPopoverOpen] = useState(false);
  const [searchOpen,  setSearchOpen]  = useState(false);

  const handleSelectThread = (id: string) => {
    dispatch(selectThread(id));
    setPopoverOpen(false);
  };

  return (
    <>
      {searchOpen && <SearchModal onClose={() => setSearchOpen(false)} />}

      <aside className="relative flex h-full w-14 flex-col items-center border-r border-border bg-card py-3 gap-1">

        {/* Expand sidebar */}
        <button
          onClick={onExpand}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground"
          aria-label="Expand sidebar"
        >
          <PanelLeftOpen className="h-4 w-4" />
        </button>

        {/* New chat */}
        <button
          onClick={() => dispatch(newThread())}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground"
          aria-label="New chat"
        >
          <Pencil className="h-4 w-4" />
        </button>

        {/* Search — opens modal */}
        <button
          onClick={() => setSearchOpen(true)}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground"
          aria-label="Search chats"
        >
          <Search className="h-4 w-4" />
        </button>

        {/* Recent chats popover */}
        <div className="relative">
          <button
            onClick={() => setPopoverOpen((v) => !v)}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-lg transition hover:bg-accent",
              popoverOpen ? "bg-accent text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
            aria-label="Recent chats"
          >
            <MessageSquare className="h-4 w-4" />
          </button>

          {popoverOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setPopoverOpen(false)} />
              <div
                className="absolute left-12 top-0 z-50 w-72 overflow-hidden border border-border bg-card shadow-xl"
                style={{ borderRadius: "var(--radius)" }}
              >
                <div className="px-4 py-3 border-b border-border">
                  <p className="text-sm font-semibold">Recents</p>
                </div>
                <ul className="max-h-[60vh] overflow-y-auto py-1.5">
                  {threads.map((t) => (
                    <li key={t.id}>
                      <button
                        onClick={() => handleSelectThread(t.id)}
                        className={cn(
                          "block w-full px-4 py-2.5 text-left text-sm transition",
                          activeThreadId === t.id
                            ? "bg-accent text-foreground font-medium"
                            : "text-foreground/80 hover:bg-accent/60 hover:text-foreground"
                        )}
                      >
                        {t.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>

        {/* User avatar */}
        <div className="mt-auto flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-200 to-orange-300 text-xs font-semibold text-amber-900">
          {(user?.name ?? "U").charAt(0)}
        </div>
      </aside>
    </>
  );
}

/* ── Full sidebar ── */
export function ChatSidebar({ caseId, collapsed = false, onCollapse, onExpand }: ChatSidebarProps) {
  const dispatch       = useAppDispatch();
  const router         = useRouter();
  const threads        = useAppSelector((s) => s.chat.threads);
  const activeThreadId = useAppSelector((s) => s.chat.activeThreadId);
  const user           = useAppSelector((s) => s.auth.user);

  if (collapsed) {
    return <CollapsedSidebar onExpand={onExpand} />;
  }

  return (
    <aside className="relative flex h-full w-64 flex-col overflow-hidden border-r border-border bg-card">
      <div className="pointer-events-none absolute -top-10 -left-10 h-40 w-40 rounded-full bg-blue-600/10 blur-3xl dark:bg-blue-500/20" />

      {/* Brand row */}
      <div className="relative z-10 flex items-center justify-between px-4 pt-4">
        <button onClick={() => router.push("/cases")} className="flex items-center">
          <Logo />
        </button>
        <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground" onClick={onCollapse} aria-label="Collapse sidebar">
          <PanelLeftClose className="h-4 w-4" />
        </Button>
      </div>

      {/* Search */}
      <div className="relative z-10 px-4 pt-4">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-muted-foreground" />
          <input
            placeholder="Search Chat"
            className="h-9 w-full border border-border bg-secondary pl-8 pr-14 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            style={{ borderRadius: "var(--radius)" }}
          />
          <span className="absolute right-2 bg-card px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
            style={{ borderRadius: "calc(var(--radius) * 0.5)" }}>
            ⌘K
          </span>
        </div>
      </div>

      {/* Recent chats */}
      <div className="scrollbar-thin relative z-10 mt-4 flex-1 overflow-y-auto px-2">
        <p className="px-3 text-xs font-medium text-muted-foreground">Recent Chat</p>
        <ul className="mt-1.5 space-y-0.5">
          {threads.map((t) => (
            <li key={t.id}>
              <button
                onClick={() => dispatch(selectThread(t.id))}
                className={cn(
                  "block w-full truncate rounded-md px-3 py-2 text-left text-sm transition",
                  activeThreadId === t.id ? "bg-accent text-foreground" : "text-foreground/90 hover:bg-accent/60"
                )}
              >
                {t.title}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* User profile dropdown */}
      <div className="relative z-10 m-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex w-full items-center gap-2.5 border border-border bg-card p-2 transition hover:bg-accent" style={{ borderRadius: "var(--radius)" }}>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-amber-200 to-orange-300 text-sm">
                <span className="font-semibold text-amber-900">{(user?.name ?? "U").charAt(0)}</span>
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p className="truncate text-sm font-semibold">{user?.name ?? "Guest"}</p>
                <p className="truncate text-xs text-muted-foreground">Administrator</p>
              </div>
              <ChevronsUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-56 mb-1">
            <DropdownMenuItem>
              <Settings className="mr-2 h-4 w-4" />Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="text-destructive focus:text-destructive"
              onClick={() => { dispatch(logout()); router.push("/login"); }}>
              <LogOut className="mr-2 h-4 w-4" />Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );
}

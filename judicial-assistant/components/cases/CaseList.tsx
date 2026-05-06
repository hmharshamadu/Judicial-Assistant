"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronRight, Clock, Folder, MoreVertical, Plus, Search } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/lib/store";
import { setActiveCase, type Case } from "@/lib/store/casesSlice";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const folderColorMap: Record<Case["colorKey"], { bg: string; stroke: string; ring: string }> = {
  purple: { bg: "bg-violet-100 dark:bg-violet-500/15",  stroke: "text-violet-500 dark:text-violet-400",  ring: "ring-violet-200 dark:ring-violet-500/20" },
  green:  { bg: "bg-emerald-100 dark:bg-emerald-500/15",stroke: "text-emerald-500 dark:text-emerald-400",ring: "ring-emerald-200 dark:ring-emerald-500/20" },
  orange: { bg: "bg-orange-100 dark:bg-orange-500/15",  stroke: "text-orange-500 dark:text-orange-400",  ring: "ring-orange-200 dark:ring-orange-500/20" },
  blue:   { bg: "bg-sky-100 dark:bg-sky-500/15",        stroke: "text-sky-500 dark:text-sky-400",        ring: "ring-sky-200 dark:ring-sky-500/20" },
  pink:   { bg: "bg-pink-100 dark:bg-pink-500/15",      stroke: "text-pink-500 dark:text-pink-400",      ring: "ring-pink-200 dark:ring-pink-500/20" },
};

const tagColorMap: Record<string, string> = {
  "UX Research": "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  Product:       "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  Feedback:      "bg-orange-100 text-orange-700 dark:bg-orange-500/15 dark:text-orange-300",
  Research:      "bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300",
  Strategy:      "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
  Litigation:    "bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300",
};

export function CaseList() {
  const router   = useRouter();
  const dispatch = useAppDispatch();
  const cases    = useAppSelector((s) => s.cases.items);

  const [query,      setQuery]      = useState("");
  const [caseNumber, setCaseNumber] = useState("");

  const filtered = cases.filter((c) =>
    c.title.toLowerCase().includes(query.toLowerCase()) ||
    c.caseNumber.toLowerCase().includes(query.toLowerCase())
  );

  const openCase = (id: string) => {
    dispatch(setActiveCase(id));
    router.push(`/chat/${id}`);
  };

  const handleManualOpen = () => {
    const trimmed = caseNumber.trim();
    if (!trimmed) return;
    const found = cases.find((c) => c.caseNumber === trimmed);
    openCase(found?.id ?? cases[0]?.id ?? "new");
  };

  return (
    <div className="space-y-6">

      {/* ── Open a case ── */}
      <section className="border border-border bg-card p-5 shadow-sm" style={{ borderRadius: "var(--radius)" }}>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold">Open a case</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Enter a case number to start or resume a conversation.
            </p>
          </div>
        </div>
        <div className="mt-3 flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <input
              placeholder="e.g. 2025-CV-04821"
              value={caseNumber}
              onChange={(e) => setCaseNumber(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleManualOpen()}
              className="h-9 w-full border border-border bg-background pl-8 pr-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 transition"
              style={{ borderRadius: "var(--radius)" }}
            />
          </div>
          <Button onClick={handleManualOpen} size="sm" className="h-9 gap-1.5 px-4 shrink-0">
            <Plus className="h-3.5 w-3.5" />
            Open
          </Button>
        </div>
      </section>

      {/* ── Recent cases ── */}
      <section>
        {/* Section header */}
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Recent Cases</h2>
          <Button variant="ghost" size="sm" className="h-7 gap-1 rounded-full text-xs text-muted-foreground hover:text-foreground">
            View All
            <ChevronRight className="h-3 w-3" />
          </Button>
        </div>

        {/* Search filter */}
        <div className="relative mb-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            placeholder="Filter cases…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-8 w-full border border-border bg-card pl-8 pr-3 text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring/40 transition"
            style={{ borderRadius: "var(--radius)" }}
          />
        </div>

        {/* Case cards */}
        <ul className="space-y-2">
          {filtered.map((c, idx) => {
            const folder = folderColorMap[c.colorKey];
            const tag    = tagColorMap[c.category] ?? "bg-muted text-muted-foreground";
            return (
              <li
                key={c.id}
                onClick={() => openCase(c.id)}
                className={cn(
                  "group relative flex cursor-pointer items-center gap-3.5 border border-border bg-card px-4 py-3.5",
                  "transition-all duration-150",
                  "hover:border-[hsl(var(--brand-purple)/0.35)] hover:shadow-[0_2px_16px_hsl(var(--brand-purple)/0.08)]",
                  "hover:-translate-y-[1px]",
                )}
                style={{ borderRadius: "var(--radius)", animationDelay: `${idx * 40}ms` }}
              >
                {/* Folder icon */}
                <div className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center ring-1",
                  folder.bg, folder.ring
                )} style={{ borderRadius: "var(--radius)" }}>
                  <Folder className={cn("h-4 w-4", folder.stroke)} />
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="truncate text-sm font-semibold">{c.title}</h3>
                    <span className={cn(
                      "hidden shrink-0 items-center rounded-md px-1.5 py-0.5 text-[10px] font-medium sm:inline-flex",
                      tag
                    )}>
                      {c.category}
                    </span>
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 shrink-0" />
                    <span>{c.lastUpdated}</span>
                    <span className="text-foreground/25">·</span>
                    <span className="font-mono text-[10px] opacity-60">{c.caseNumber}</span>
                  </div>
                </div>

                {/* Arrow hint on hover */}
                <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/40 transition group-hover:text-[hsl(var(--brand-purple))] group-hover:translate-x-0.5" />

                {/* Options menu */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-10 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:bg-accent hover:text-foreground"
                      aria-label="Case options"
                    >
                      <MoreVertical className="h-3.5 w-3.5" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-36">
                    <DropdownMenuItem onClick={() => openCase(c.id)}>Open</DropdownMenuItem>
                    <DropdownMenuItem>Rename</DropdownMenuItem>
                    <DropdownMenuItem>Archive</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            );
          })}

          {filtered.length === 0 && (
            <li className="rounded-xl border border-dashed border-border py-10 text-center text-sm text-muted-foreground">
              No cases match &ldquo;{query}&rdquo;
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import {
  X,
  ZoomIn,
  ZoomOut,
  FileText,
  ChevronRight,
  ExternalLink,
  Loader2,
  ChevronLeft,
  Search,
  ChevronUp,
  ChevronDown,
} from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/lib/store";
import { closePreview } from "@/lib/store/chatSlice";
import { cn } from "@/lib/utils";
import { usePdfDocument } from "./pdf/usePdfDocument";
import { usePdfSearch } from "./pdf/usePdfSearch";
import { PdfPage } from "./pdf/PdfPage";

/** One resolved occurrence: the text label, which page it's on, and its DOM id. */
interface OccurrenceCard {
  label: string;
  page: number;       // 1-based
  domId: string;      // id of the highlight overlay div
}

/* ── Sidebar occurrence card ── */
function HighlightCard({
  occurrence,
  index,
  active,
  onClick,
}: {
  occurrence: OccurrenceCard;
  index: number;
  active: boolean;
  onClick: () => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (active && cardRef.current) {
      cardRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [active]);

  return (
    <button
      ref={cardRef}
      onClick={onClick}
      className={cn(
        "group w-full text-left px-3 py-3 rounded-xl border transition-all duration-150",
        active
          ? "border-amber-400/60 bg-amber-50 dark:bg-amber-500/10 shadow-sm"
          : "border-transparent hover:border-border hover:bg-accent"
      )}
    >
      <div className="flex items-start gap-2.5">
        <div
          className={cn(
            "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold",
            active
              ? "bg-amber-400 text-amber-900"
              : "bg-muted text-muted-foreground group-hover:bg-amber-100 group-hover:text-amber-700"
          )}
        >
          {index + 1}
        </div>
        <div className="min-w-0 flex-1">
          <p
            className={cn(
              "text-xs leading-relaxed break-words line-clamp-3",
              active ? "text-amber-800 dark:text-amber-300" : "text-foreground/80"
            )}
          >
            <span
              className={cn(
                "mr-0.5 font-serif text-sm leading-none",
                active ? "text-amber-500" : "text-muted-foreground/40"
              )}
            >
              &quot;
            </span>
            {occurrence.label}
            <span
              className={cn(
                "ml-0.5 font-serif text-sm leading-none",
                active ? "text-amber-500" : "text-muted-foreground/40"
              )}
            >
              &quot;
            </span>
          </p>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                active
                  ? "bg-amber-200/60 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300"
                  : "bg-muted text-muted-foreground"
              )}
            >
              Page {occurrence.page}
            </span>
            {active && (
              <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">
                ↑ Viewing
              </span>
            )}
          </div>
        </div>
        <ChevronRight
          className={cn(
            "mt-1 h-3.5 w-3.5 shrink-0 transition-transform",
            active
              ? "text-amber-500 translate-x-0.5"
              : "text-muted-foreground/30 group-hover:text-muted-foreground"
          )}
        />
      </div>
    </button>
  );
}

export function PdfPreviewModal() {
  const dispatch = useAppDispatch();
  const attachment = useAppSelector((s) => s.chat.previewAttachment);

  const [zoom, setZoom] = useState(1.4);
  const [curPage, setCurPage] = useState(1);
  const [activeHL, setActiveHL] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const pageRefs = useRef<(HTMLDivElement | null)[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Load PDF pages
  const { pages, pdfPages, loading, error } = usePdfDocument(
    attachment?.url,
    attachment?.highlights ?? [],
    zoom
  );

  // Search across all pages
  const {
    query,
    setQuery,
    searchRectsByPage,
    activeMatchIndex,
    totalMatches,
    goNext,
    goPrev,
    activeMatchPage,
  } = usePdfSearch(pages, pdfPages);

  // Scroll to active search match
  useEffect(() => {
    if (totalMatches === 0) return;
    const pageIdx = activeMatchPage();
    // Scroll the page into view
    pageRefs.current[pageIdx]?.scrollIntoView({ behavior: "smooth", block: "center" });
    setCurPage(pageIdx + 1);
    // Then scroll the specific highlight element into view
    setTimeout(() => {
      const el = document.getElementById(`search-match-${activeMatchIndex}`);
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 120);
  }, [activeMatchIndex, totalMatches, activeMatchPage]);

  // Automatically scroll to the first AI highlight when loaded
  useEffect(() => {
    if (pages.length > 0 && attachment?.highlights && attachment.highlights.length > 0) {
      if (activeHL === null) {
        setActiveHL(0);
        setTimeout(() => {
          // Scroll to the first rendered rect (page may differ from hl[0].page)
          const firstRect = document.getElementById("highlight-0-0");
          if (firstRect) {
            firstRect.scrollIntoView({ behavior: "smooth", block: "center" });
          } else {
            pageRefs.current[0]?.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }, 120);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pages]);

  // Page tracker for intersection observer
  useEffect(() => {
    if (!containerRef.current || !pages.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const i = pageRefs.current.indexOf(e.target as HTMLDivElement);
            if (i >= 0) setCurPage(i + 1);
          }
        });
      },
      { root: containerRef.current, rootMargin: "-45% 0px -45% 0px" }
    );
    pageRefs.current.forEach((el) => el && obs.observe(el));
    return () => obs.disconnect();
  }, [pages]);

  // Keyboard shortcut: Ctrl/Cmd+F focuses search
  // Must be declared before any conditional return
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "f") {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
      if (e.key === "Escape" && document.activeElement === searchInputRef.current) {
        setQuery("");
        searchInputRef.current?.blur();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [setQuery]);

  // All hooks are above this line — safe to conditionally return now
  if (!attachment) return null;

  const hl = attachment.highlights ?? [];
  const total = pages.length || attachment.pageCount || 1;

  // Build a flat list of every individual rect occurrence across all pages.
  // Each entry maps to one amber highlight overlay in the PDF.
  const occurrences: OccurrenceCard[] = [];
  pages.forEach((pg, pageIdx) => {
    pg.rects.forEach((r, rectIdx) => {
      const hlDef = hl[r.hlIndex];
      const label = hlDef?.text ?? hlDef?.label ?? `Match ${occurrences.length + 1}`;
      occurrences.push({
        label,
        page: pageIdx + 1,
        domId: `highlight-${r.hlIndex}-${rectIdx}`,
      });
    });
  });

  const close = () => dispatch(closePreview());

  const goToPage = (p: number) => {
    pageRefs.current[p - 1]?.scrollIntoView({ behavior: "smooth", block: "start" });
    setCurPage(p);
  };

  const goToOccurrence = (occIdx: number) => {
    setActiveHL(occIdx);
    const occ = occurrences[occIdx];
    if (!occ) return;
    setTimeout(() => {
      const el = document.getElementById(occ.domId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      } else {
        pageRefs.current[occ.page - 1]?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setCurPage(occ.page);
    }, 50);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative flex h-[90vh] w-[90vw] max-w-6xl overflow-hidden rounded-2xl bg-background shadow-2xl ring-1 ring-border/50 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button — top-right corner of the whole modal */}
        <button
          onClick={close}
          className="absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
        {/* Main Content Area */}
        <div className="flex flex-1 flex-col border-r border-border min-w-0">
          {/* Header */}
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-muted/30 px-4 gap-2">
            <div className="flex items-center gap-2.5 min-w-0 shrink-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <FileText className="h-4 w-4" />
              </div>
              <div className="min-w-0 hidden sm:block">
                <h2 className="truncate text-sm font-semibold leading-none text-foreground max-w-[160px]">
                  {attachment.filename}
                </h2>
              </div>
            </div>

            {/* Search Bar */}
            <div className="flex flex-1 items-center gap-1 rounded-lg border border-border bg-background px-2 py-1 mx-2 min-w-0 max-w-xs focus-within:border-blue-400/60 focus-within:ring-1 focus-within:ring-blue-400/30 transition-all">
              <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.shiftKey ? goPrev() : goNext();
                  }
                }}
                placeholder="Search in PDF…"
                className="flex-1 bg-transparent text-xs outline-none placeholder:text-muted-foreground/60 min-w-0"
              />
              {/* Match count */}
              {query.trim() && (
                <span className="shrink-0 text-[10px] font-medium tabular-nums text-muted-foreground whitespace-nowrap">
                  {totalMatches === 0
                    ? "No results"
                    : `${activeMatchIndex + 1} / ${totalMatches}`}
                </span>
              )}
              {/* Prev / Next */}
              {totalMatches > 0 && (
                <>
                  <button
                    onClick={goPrev}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground transition"
                    aria-label="Previous match"
                  >
                    <ChevronUp className="h-3 w-3" />
                  </button>
                  <button
                    onClick={goNext}
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground transition"
                    aria-label="Next match"
                  >
                    <ChevronDown className="h-3 w-3" />
                  </button>
                </>
              )}
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground transition"
                  aria-label="Clear search"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Pagination Controls */}
            {pages.length > 0 && (
              <div className="hidden sm:flex items-center gap-1 rounded-lg border border-border bg-background px-1 py-1 shrink-0">
                <button
                  onClick={() => goToPage(Math.max(1, curPage - 1))}
                  disabled={curPage <= 1}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-[4.5rem] text-center text-xs font-medium tabular-nums">
                  {curPage} / {total}
                </span>
                <button
                  onClick={() => goToPage(Math.min(total, curPage + 1))}
                  disabled={curPage >= total}
                  className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent disabled:opacity-40"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 rounded-lg border border-border bg-background px-1 py-1 shrink-0">
              <button
                onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))}
                disabled={zoom <= 0.6}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent disabled:opacity-40"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[3.5rem] text-center text-xs font-medium tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                onClick={() => setZoom((z) => Math.min(3, +(z + 0.2).toFixed(1)))}
                disabled={zoom >= 3}
                className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition hover:bg-accent disabled:opacity-40"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>

            <a
              href={attachment.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-foreground"
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          {/* Body */}
          <div className="flex flex-1 overflow-hidden">
            <div
              ref={containerRef}
              className="scrollbar-thin flex-1 overflow-y-auto bg-[hsl(220_13%_16%)] py-4"
            >
              {loading && (
                <div className="flex h-full min-h-[50vh] flex-col items-center justify-center gap-3 text-white/50">
                  <Loader2 className="h-6 w-6 animate-spin" />
                  <p className="text-sm font-medium">Rendering PDF securely...</p>
                </div>
              )}

              {error && (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-white/50 px-8 text-center">
                  <div className="rounded-full bg-red-500/10 p-3 text-red-400">
                    <ExternalLink className="h-6 w-6" />
                  </div>
                  <p className="text-sm font-medium text-red-200">{error}</p>
                </div>
              )}

              {!loading && !error && pages.map((pg, i) => {
                // Which occurrence (if any) is active on this page?
                const activeOcc = activeHL !== null ? occurrences[activeHL] : null;
                // The hlIndex of the active occurrence (for amber glow on PdfPage)
                const activeHlIndex = activeOcc
                  ? parseInt(activeOcc.domId.split("-")[1])
                  : null;
                // The text to natively select
                const activeText = activeHlIndex !== null
                  ? hl[activeHlIndex]?.text
                  : undefined;

                return (
                  <div
                    key={i}
                    ref={(el) => { pageRefs.current[i] = el; }}
                    className="mx-auto mb-6 flex justify-center bg-white shadow-xl transition-transform"
                    style={{ width: pg.cssW }}
                  >
                    <PdfPage
                      page={pg}
                      activeHL={activeHlIndex}
                      activeText={activeText}
                      activeRectId={activeOcc?.domId}
                      onHit={(rectHlIndex) => {
                        // Find the first occurrence on this page matching this hlIndex
                        const occIdx = occurrences.findIndex(
                          (o) => o.page === i + 1 &&
                            o.domId.startsWith(`highlight-${rectHlIndex}-`)
                        );
                        if (occIdx >= 0) {
                          setActiveHL(occIdx);
                          setCurPage(i + 1);
                        }
                      }}
                      searchRects={searchRectsByPage[i] ?? []}
                      activeSearchIndex={activeMatchIndex}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar — one card per occurrence */}
        {(hl.length > 0 || occurrences.length > 0) && (
          <div className="flex w-80 shrink-0 flex-col bg-muted/10">
            <div className="flex h-14 shrink-0 items-center border-b border-border px-4">
              <h3 className="text-sm font-semibold tracking-tight text-foreground">
                AI References
              </h3>
              {occurrences.length > 0 && (
                <span className="ml-2 inline-flex items-center justify-center rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-500/20 dark:text-amber-400">
                  {occurrences.length} Match{occurrences.length === 1 ? "" : "es"}
                </span>
              )}
            </div>
            <ul className="scrollbar-thin flex-1 overflow-y-auto p-3 space-y-2">
              {occurrences.map((occ, i) => (
                <li key={i}>
                  <HighlightCard
                    occurrence={occ}
                    index={i}
                    active={activeHL === i}
                    onClick={() => goToOccurrence(i)}
                  />
                </li>
              ))}
              {occurrences.length === 0 && loading && (
                <li className="px-3 py-4 text-xs text-muted-foreground text-center">
                  Loading matches…
                </li>
              )}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

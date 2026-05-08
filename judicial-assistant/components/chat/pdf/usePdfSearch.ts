import { useCallback, useEffect, useRef, useState } from "react";
import { findTextRects } from "@/lib/pdfSearch";
import { PageData } from "./usePdfDocument";

export interface SearchMatch {
  pageIndex: number; // 0-based
  rectIndex: number; // index within that page's searchRects
  globalIndex: number; // overall match index
}

export interface SearchRect {
  x: number;
  y: number;
  width: number;
  height: number;
  globalIndex: number;
}

/**
 * Runs a text search across all rendered PDF pages and returns
 * per-page rect arrays plus navigation helpers.
 */
export function usePdfSearch(pages: PageData[], pdfPages: any[]) {
  const [query, setQuery] = useState("");
  const [searchRectsByPage, setSearchRectsByPage] = useState<SearchRect[][]>([]);
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);
  const [totalMatches, setTotalMatches] = useState(0);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Run search whenever query or pages change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (!query.trim() || pdfPages.length === 0) {
      setSearchRectsByPage([]);
      setTotalMatches(0);
      setActiveMatchIndex(0);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      let globalIdx = 0;
      const byPage: SearchRect[][] = [];

      for (let i = 0; i < pdfPages.length; i++) {
        const pg = pdfPages[i];
        if (!pg) {
          byPage.push([]);
          continue;
        }
        try {
          const rects = await findTextRects(pg, query);
          const mapped: SearchRect[] = rects.map((r) => ({
            ...r,
            globalIndex: globalIdx++,
          }));
          byPage.push(mapped);
        } catch {
          byPage.push([]);
        }
      }

      setSearchRectsByPage(byPage);
      setTotalMatches(globalIdx);
      setActiveMatchIndex(0);
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, pdfPages.length]);

  const goNext = useCallback(() => {
    if (totalMatches === 0) return;
    setActiveMatchIndex((i) => (i + 1) % totalMatches);
  }, [totalMatches]);

  const goPrev = useCallback(() => {
    if (totalMatches === 0) return;
    setActiveMatchIndex((i) => (i - 1 + totalMatches) % totalMatches);
  }, [totalMatches]);

  /** Returns the page index (0-based) that contains the active match */
  const activeMatchPage = useCallback((): number => {
    for (let p = 0; p < searchRectsByPage.length; p++) {
      for (const r of searchRectsByPage[p]) {
        if (r.globalIndex === activeMatchIndex) return p;
      }
    }
    return 0;
  }, [searchRectsByPage, activeMatchIndex]);

  return {
    query,
    setQuery,
    searchRectsByPage,
    activeMatchIndex,
    totalMatches,
    goNext,
    goPrev,
    activeMatchPage,
  };
}

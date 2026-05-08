import { useEffect, useState } from "react";
import { Highlight, setResolvedMatchCount } from "@/lib/store/chatSlice";
import { buildTextItems, findTextRects, ResolvedRect, TextItem } from "@/lib/pdfSearch";
import { useAppDispatch } from "@/lib/store";

export interface PageData {
  canvas: HTMLCanvasElement;
  cssW: number;
  cssH: number;
  rects: ResolvedRect[];
  textItems: TextItem[];
}

export function usePdfDocument(
  url: string | undefined,
  highlights: Highlight[],
  zoom: number
) {
  const dispatch = useAppDispatch();
  const [pages, setPages] = useState<PageData[]>([]);
  // Raw pdfjs page objects — used by usePdfSearch for text search
  const [pdfPages, setPdfPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!url) {
      setPages([]);
      setPdfPages([]);
      return;
    }

    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      setPages([]);
      setPdfPages([]);

      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

        const doc = await pdfjs.getDocument({ url, withCredentials: false }).promise;
        const rendered: PageData[] = [];
        const rawPages: any[] = [];

        for (let i = 1; i <= doc.numPages; i++) {
          if (cancelled) break;
          const pg = await doc.getPage(i);
          rawPages.push(pg);

          const viewport = pg.getViewport({ scale: zoom });
          const vpScale1 = pg.getViewport({ scale: 1 });
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          
          const canvas = document.createElement("canvas");
          canvas.width = Math.floor(viewport.width * dpr);
          canvas.height = Math.floor(viewport.height * dpr);
          const ctx = canvas.getContext("2d")!;
          ctx.scale(dpr, dpr);
          
          await pg.render({ canvasContext: ctx, viewport }).promise;

          // Build selectable text items
          const textContent = await pg.getTextContent();
          const textItems = buildTextItems(textContent, vpScale1, zoom);

          // Resolve highlight rects — search every page for text matches
          const rects: ResolvedRect[] = [];
          for (let hi = 0; hi < highlights.length; hi++) {
            const hl = highlights[hi];
            if (hl.text) {
              // Search this page regardless of hl.page
              const found = await findTextRects(pg, hl.text);
              for (const r of found) rects.push({ hlIndex: hi, ...r });
            } else if (hl.x !== undefined && hl.page === i) {
              // Manual coords only apply to their specified page
              rects.push({
                hlIndex: hi,
                x: hl.x!,
                y: hl.y!,
                width: hl.width!,
                height: hl.height!,
              });
            }
          }

          rendered.push({
            canvas,
            cssW: viewport.width,
            cssH: viewport.height,
            rects,
            textItems,
          });
        }

        if (!cancelled) {
          setPages(rendered);
          setPdfPages(rawPages);
          // Tally all found rects and persist to Redux so PdfCard can show the real count
          const totalRects = rendered.reduce((sum, pg) => sum + pg.rects.length, 0);
          if (url && totalRects > 0) {
            dispatch(setResolvedMatchCount({ url, count: totalRects }));
          }
        }
      } catch (err) {
        if (!cancelled) {
          console.error("PDF render error:", err);
          setError("Could not render PDF. Click the external link to open it.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [url, zoom, highlights]);

  return { pages, pdfPages, loading, error };
}

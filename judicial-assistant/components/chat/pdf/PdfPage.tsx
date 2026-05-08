"use client";

import React, { useEffect, useRef, useState } from "react";
import { ResolvedRect, TextItem } from "@/lib/pdfSearch";
import { SearchRect } from "./usePdfSearch";
import { cn } from "@/lib/utils";

interface PageData {
  canvas: HTMLCanvasElement;
  cssW: number;
  cssH: number;
  rects: ResolvedRect[];
  textItems: TextItem[];
}

export function PdfPage({
  page,
  activeHL,
  activeText,
  onHit,
  searchRects = [],
  activeSearchIndex = -1,
  activeRectId,
}: {
  page: PageData;
  activeHL: number | null;
  activeText?: string;
  onHit: (i: number) => void;
  /** Search-bar matches for this page */
  searchRects?: SearchRect[];
  /** The globally active search match index */
  activeSearchIndex?: number;
  /** The DOM id of the specific active amber rect (e.g. "highlight-0-3") */
  activeRectId?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textLayerRef = useRef<HTMLDivElement>(null);

  // 1. Draw PDF image onto canvas
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ctx = el.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, el.width, el.height);
    ctx.drawImage(page.canvas, 0, 0, el.width, el.height);
  }, [page.canvas]);

  // 2. Natively select precise words when AI highlight becomes active
  useEffect(() => {
    if (activeHL === null || !textLayerRef.current || !activeText) return;

    const activeRects = page.rects.filter((r) => r.hlIndex === activeHL);
    if (!activeRects.length) return;

    let fullText = "";
    const charToItem: number[] = [];
    const charToOffset: number[] = [];
    page.textItems.forEach((item, i) => {
      for (let c = 0; c < item.str.length; c++) {
        fullText += item.str[c];
        charToItem.push(i);
        charToOffset.push(c);
      }
    });

    const needle = activeText.trim().toLowerCase().replace(/\s+/g, "");
    let haystackNoSpaces = "";
    const noSpaceToOrig: number[] = [];

    for (let i = 0; i < fullText.length; i++) {
      const char = fullText[i].toLowerCase();
      if (!/\s/.test(char)) {
        haystackNoSpaces += char;
        noSpaceToOrig.push(i);
      }
    }

    let pos = 0;
    while (true) {
      pos = haystackNoSpaces.indexOf(needle, pos);
      if (pos === -1) break;

      const startOrig = noSpaceToOrig[pos];
      const startItemIdx = charToItem[startOrig];
      const item = page.textItems[startItemIdx];

      const inRect = activeRects.some(
        (r) =>
          item.nx >= r.x - 0.01 &&
          item.nx <= r.x + r.width + 0.01 &&
          item.ny >= r.y - 0.01 &&
          item.ny <= r.y + r.height + 0.01
      );

      if (inRect) {
        const endOrig = noSpaceToOrig[pos + needle.length - 1];
        const endItemIdx = charToItem[endOrig];

        const spans = textLayerRef.current.children;
        const startSpan = spans[startItemIdx];
        const endSpan = spans[endItemIdx];

        if (startSpan && endSpan && startSpan.firstChild && endSpan.firstChild) {
          const startTextNode = startSpan.firstChild as Text;
          const endTextNode = endSpan.firstChild as Text;

          const range = document.createRange();
          range.setStart(
            startTextNode,
            Math.min(charToOffset[startOrig], startTextNode.length)
          );
          range.setEnd(
            endTextNode,
            Math.min(charToOffset[endOrig] + 1, endTextNode.length)
          );
          const sel = window.getSelection();
          sel?.removeAllRanges();
          sel?.addRange(range);
        }
        break;
      }
      pos += needle.length;
    }
  }, [page, activeHL, activeText]);

  // 3. Click on page -> check highlight hit
  const [mouseDownPos, setMouseDownPos] = useState<{ x: number; y: number } | null>(null);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setMouseDownPos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!mouseDownPos) return;
    const dx = e.clientX - mouseDownPos.x;
    const dy = e.clientY - mouseDownPos.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    setMouseDownPos(null);

    // If user dragged more than 5 pixels, treat as text selection
    if (dist > 5) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const hit = page.rects.findIndex(
      (r) =>
        nx >= r.x - 0.008 &&
        nx <= r.x + r.width + 0.008 &&
        ny >= r.y - 0.008 &&
        ny <= r.y + r.height + 0.008
    );
    if (hit >= 0) onHit(page.rects[hit].hlIndex);
  };

  return (
    <div
      className="relative"
      style={{ width: page.cssW, maxWidth: "100%" }}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
    >
      {/* Layer 1: PDF Render */}
      <canvas
        ref={canvasRef}
        width={page.canvas.width}
        height={page.canvas.height}
        className="block w-full"
        style={{ width: page.cssW, height: page.cssH, maxWidth: "100%" }}
      />

      {/* Layer 2a: AI Highlight Overlays (amber) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden mix-blend-multiply">
        {page.rects.map((r, i) => {
          const domId = `highlight-${r.hlIndex}-${i}`;
          // Active = either this specific rect is selected, or (no specific rect) the hlIndex matches
          const isActive = activeRectId
            ? domId === activeRectId
            : activeHL === r.hlIndex;
          const pad = 2;
          return (
            <div
              key={`ai-${i}`}
              id={domId}
              className={cn(
                "absolute rounded-sm transition-all duration-200",
                isActive
                  ? "bg-amber-500/50 border-2 border-amber-600 shadow-[0_0_0_3px_rgba(234,88,12,0.22)]"
                  : "bg-yellow-300/40 border border-yellow-500/90"
              )}
              style={{
                left: r.x * page.cssW - pad,
                top: r.y * page.cssH - pad,
                width: r.width * page.cssW + pad * 2,
                height: r.height * page.cssH + pad * 2,
                boxSizing: "border-box",
              }}
            />
          );
        })}
      </div>

      {/* Layer 2b: Search Highlight Overlays (blue) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden mix-blend-multiply">
        {searchRects.map((r, i) => {
          const isActive = r.globalIndex === activeSearchIndex;
          const pad = 2;
          return (
            <div
              key={`search-${i}`}
              id={`search-match-${r.globalIndex}`}
              className={cn(
                "absolute rounded-sm transition-all duration-200",
                isActive
                  ? "bg-blue-500/60 border-2 border-blue-600 shadow-[0_0_0_3px_rgba(37,99,235,0.25)]"
                  : "bg-blue-300/40 border border-blue-400/80"
              )}
              style={{
                left: r.x * page.cssW - pad,
                top: r.y * page.cssH - pad,
                width: r.width * page.cssW + pad * 2,
                height: r.height * page.cssH + pad * 2,
                boxSizing: "border-box",
              }}
            />
          );
        })}
      </div>

      {/* Layer 3: Transparent text layer for native selection/copy */}
      <div
        ref={textLayerRef}
        aria-hidden="false"
        className="absolute inset-0 overflow-hidden select-text selection:bg-amber-500/40 selection:text-transparent"
        style={{ width: page.cssW, height: page.cssH }}
      >
        {page.textItems.map((item, idx) => (
          <span
            key={idx}
            className="pdf-text-layer-span"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              whiteSpace: "pre",
              transformOrigin: "0% 0%",
              transform: item.transform,
              fontSize: `${item.height}px`,
              fontFamily: item.fontName,
              width: `${item.width}px`,
              height: `${item.height}px`,
              lineHeight: 1,
              color: "transparent",
              cursor: "text",
              WebkitUserSelect: "text",
              userSelect: "text",
            }}
          >
            {item.str}
          </span>
        ))}
      </div>
    </div>
  );
}

export interface ResolvedRect {
  hlIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TextItem {
  str: string;
  transform: string;
  width: number;
  height: number;
  fontName: string;
  nx: number;
  ny: number;
}

/**
 * Builds a full concatenated string with char→item mapping,
 * then does indexOf so phrases spanning many chunks are found.
 */
export async function findTextRects(pdfPage: any, searchText: string) {
  const content = await pdfPage.getTextContent();
  const viewport = pdfPage.getViewport({ scale: 1 });

  interface Item {
    str: string;
    x: number;
    y: number;
    w: number;
    h: number;
  }
  const items: Item[] = [];

  for (const raw of content.items) {
    if (!("str" in raw) || !raw.str) continue;
    const [, , , scaleY, originX, originY] = raw.transform as number[];
    const h = Math.abs(scaleY) / viewport.height;
    const x = originX / viewport.width;
    const y = 1 - originY / viewport.height - h;
    const w = ((raw.width as number) ?? 0) / viewport.width;
    items.push({ str: raw.str as string, x, y, w, h });
  }

  let fullText = "";
  const charToItem: number[] = [];
  const charToItemCharIdx: number[] = [];

  for (let i = 0; i < items.length; i++) {
    if (fullText.length > 0) {
      fullText += " ";
      charToItem.push(-1);
      charToItemCharIdx.push(-1);
    }
    for (let c = 0; c < items[i].str.length; c++) {
      fullText += items[i].str[c];
      charToItem.push(i);
      charToItemCharIdx.push(c);
    }
  }

  const needle = searchText.trim().toLowerCase().replace(/\s+/g, "");

  let haystackNoSpaces = "";
  const noSpaceToChar: number[] = [];

  for (let i = 0; i < fullText.length; i++) {
    const char = fullText[i].toLowerCase();
    if (!/\s/.test(char)) {
      haystackNoSpaces += char;
      noSpaceToChar.push(i);
    }
  }

  const results: { x: number; y: number; width: number; height: number }[] = [];

  let from = 0;
  while (from < haystackNoSpaces.length) {
    const pos = haystackNoSpaces.indexOf(needle, from);
    if (pos === -1) break;
    
    // Track the start and end character indices for each item
    const itemBounds: Record<number, { start: number; end: number }> = {};

    for (let c = pos; c < pos + needle.length; c++) {
      const origIndex = noSpaceToChar[c];
      const itemIndex = charToItem[origIndex];
      const charIdx = charToItemCharIdx[origIndex];
      
      if (itemIndex >= 0) {
        if (!itemBounds[itemIndex]) {
          itemBounds[itemIndex] = { start: charIdx, end: charIdx };
        } else {
          itemBounds[itemIndex].start = Math.min(itemBounds[itemIndex].start, charIdx);
          itemBounds[itemIndex].end = Math.max(itemBounds[itemIndex].end, charIdx);
        }
      }
    }

    const hitItems = Object.keys(itemBounds).length;
    if (hitItems > 0) {
      // Calculate specific x/w for the exact matched substring
      const substringRects = Object.entries(itemBounds).map(([idxStr, bounds]) => {
        const itemIdx = parseInt(idxStr, 10);
        const item = items[itemIdx];
        const charWidth = item.w / Math.max(1, item.str.length);
        
        const subX = item.x + bounds.start * charWidth;
        const subW = (bounds.end - bounds.start + 1) * charWidth;
        
        return {
          x: subX,
          y: item.y,
          w: subW,
          h: item.h,
        };
      });

      // Group by line (y coordinate) to avoid giant boxes
      const lines: typeof substringRects[] = [];
      substringRects.forEach((r) => {
        const line = lines.find((l) => Math.abs(l[0].y - r.y) < 0.01);
        if (line) line.push(r);
        else lines.push([r]);
      });

      lines.forEach((lineRects) => {
        results.push({
          x: Math.min(...lineRects.map((r) => r.x)),
          y: Math.min(...lineRects.map((r) => r.y)),
          width:
            Math.max(...lineRects.map((r) => r.x + r.w)) -
            Math.min(...lineRects.map((r) => r.x)),
          height:
            Math.max(...lineRects.map((r) => r.y + r.h)) -
            Math.min(...lineRects.map((r) => r.y)),
        });
      });
    }
    from = pos + needle.length;
  }
  return results;
}

/**
 * Converts PDF text content into positioned spans.
 * Uses the same matrix math as PDF.js's official text layer.
 */
export function buildTextItems(content: any, viewport: any, zoom: number): TextItem[] {
  const items: TextItem[] = [];
  const vp = viewport; // scale=1 viewport for coordinate math

  for (const raw of content.items) {
    if (!("str" in raw) || !raw.str.trim()) continue;

    // raw.transform = [a, b, c, d, e, f] — PDF text matrix
    const [a, b, c, d, e, f] = raw.transform as number[];

    // Font height in PDF units
    const fontHeight = Math.sqrt(b * b + d * d);
    // Scale to CSS pixels at current zoom
    const pxHeight = fontHeight * zoom;

    // Convert PDF origin (bottom-left) to CSS origin (top-left)
    const vpH = vp.height;
    const cssX = e * zoom;
    const cssY = (vpH - f) * zoom - pxHeight;

    // Horizontal scale factor (stretch/compress text to match width)
    const scaleX =
      ((raw.width as number) ?? 0) > 0
        ? ((raw.width as number) * zoom) / (raw.str.length * pxHeight * 0.55 || 1)
        : 1;

    const transform = `matrix(${a / fontHeight}, ${-b / fontHeight}, ${
      -c / fontHeight
    }, ${d / fontHeight}, ${cssX}, ${cssY}) scaleX(${scaleX})`;

    items.push({
      str: raw.str as string,
      transform,
      width: ((raw.width as number) ?? 0) * zoom,
      height: pxHeight,
      fontName: (raw.fontName as string) ?? "sans-serif",
      nx: e / vp.width,
      ny: 1 - f / vp.height - fontHeight / vp.height,
    });
  }
  return items;
}

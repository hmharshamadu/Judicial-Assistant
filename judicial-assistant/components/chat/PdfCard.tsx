"use client";

import { FileText, Eye } from "lucide-react";
import { useAppDispatch } from "@/lib/store";
import { openPreview, PdfAttachment } from "@/lib/store/chatSlice";
import { cn } from "@/lib/utils";

interface PdfCardProps {
  attachment: PdfAttachment;
}

export function PdfCard({ attachment }: PdfCardProps) {
  const dispatch = useAppDispatch();

  const handleOpen = () => dispatch(openPreview(attachment));

  return (
    <button
      onClick={handleOpen}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleOpen()}
      className={cn(
        "mt-3 flex w-full items-center gap-3 rounded-xl border border-border bg-background/60 p-3 text-left",
        "transition-all duration-200 hover:border-[hsl(var(--brand-purple)/0.5)] hover:shadow-[0_2px_12px_hsl(var(--brand-purple)/0.12)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      )}
      aria-label={`Open PDF: ${attachment.filename}`}
    >
      {/* Thumbnail or icon */}
      {attachment.thumbnailUrl ? (
        <img
          src={attachment.thumbnailUrl}
          alt=""
          className="h-14 w-10 shrink-0 rounded-md border border-border object-cover"
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      ) : (
        <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded-md bg-[hsl(var(--brand-purple)/0.1)]">
          <FileText className="h-6 w-6 text-[hsl(var(--brand-purple))]" />
        </div>
      )}

      {/* Info */}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{attachment.filename}</p>
        <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
          <span>{attachment.pageCount} pages</span>
          {attachment.highlights && attachment.highlights.length > 0 && (() => {
            const count = attachment.resolvedMatchCount ?? attachment.highlights.length;
            const label = attachment.resolvedMatchCount != null
              ? `${count} match${count !== 1 ? "es" : ""}`
              : `${count} highlight${count !== 1 ? "s" : ""}`;
            return (
              <>
                <span className="text-foreground/25">·</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[hsl(var(--brand-purple)/0.12)] px-2 py-0.5 text-[hsl(var(--brand-purple))] font-medium">
                  {label}
                </span>
              </>
            );
          })()}
        </div>
      </div>

      {/* Open hint */}
      <Eye className="h-4 w-4 shrink-0 text-muted-foreground/50" />
    </button>
  );
}

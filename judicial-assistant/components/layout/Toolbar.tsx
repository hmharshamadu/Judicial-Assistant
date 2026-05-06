"use client";

import { Palette } from "lucide-react";

import { useAppDispatch } from "@/lib/store";
import { togglePanel } from "@/lib/store/themeSlice";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ToolbarProps {
  className?: string;
}

export function Toolbar({ className }: ToolbarProps) {
  const dispatch = useAppDispatch();

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <TooltipProvider delayDuration={150}>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              size="icon"
              variant="outline"
              aria-label="Customize theme"
              onClick={() => dispatch(togglePanel())}
              className="h-9 w-9 rounded-full"
            >
              <Palette className="h-4 w-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Customize theme</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
}

"use client";

import { Check, Moon, RotateCcw, Sun } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/lib/store";
import {
  colorPresets,
  fontFamilyOptions,
  resetTheme,
  setColorPreset,
  setFontFamily,
  setFontSize,
  setMode,
  setPanelOpen,
  setRadius,
} from "@/lib/store/themeSlice";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export function ThemePanel() {
  const dispatch = useAppDispatch();
  const theme    = useAppSelector((s) => s.theme);
  const active   = colorPresets.find((p) => p.id === theme.colorPresetId);

  return (
    <Sheet open={theme.panelOpen} onOpenChange={(open) => dispatch(setPanelOpen(open))}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-[380px]"
      >
        {/* Header */}
        <SheetHeader className="border-b border-border px-5 py-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-base font-semibold">Customize Theme</SheetTitle>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
              onClick={() => dispatch(resetTheme())}
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">Changes apply instantly across the app.</p>
        </SheetHeader>

        <div className="scrollbar-thin flex-1 overflow-y-auto">

          {/* ── Color Theme ── */}
          <section className="px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Color Theme</p>
              <span className="text-xs font-medium text-foreground">{active?.label}</span>
            </div>

            {/* Light / Dark mode row */}
            <div className="mb-3 grid grid-cols-2 gap-2">
              {([
                { mode: "light" as const, icon: Sun,  label: "Light" },
                { mode: "dark"  as const, icon: Moon, label: "Dark"  },
              ]).map(({ mode: m, icon: Icon, label }) => (
                <button
                  key={m}
                  onClick={() => dispatch(setMode(m))}
                  className={cn(
                    "flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-sm font-medium transition",
                    theme.mode === m
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card hover:bg-accent"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              ))}
            </div>

            {/* Color swatches — 4 per row */}
            <div className="grid grid-cols-4 gap-2">
              {colorPresets.map((preset) => {
                const isActive = theme.colorPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => dispatch(setColorPreset(preset.id))}
                    title={preset.label}
                    aria-label={preset.label}
                    className={cn(
                      "group relative flex flex-col items-center gap-1.5 rounded-xl border-2 p-2 transition",
                      isActive
                        ? "border-foreground shadow-sm"
                        : "border-transparent hover:border-border"
                    )}
                  >
                    <div
                      className="h-10 w-full rounded-lg shadow-sm"
                      style={{
                        background: `linear-gradient(135deg, hsl(${preset.brandBlue}) 0%, hsl(${preset.brandPurple}) 60%, hsl(${preset.brandPink}) 100%)`,
                      }}
                    >
                      {isActive && (
                        <div className="flex h-full items-center justify-center">
                          <Check className="h-4 w-4 text-white drop-shadow" />
                        </div>
                      )}
                    </div>
                    <span className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground">
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <Separator />

          {/* ── Font Family ── */}
          <section className="px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Font Family</p>
            <div className="grid grid-cols-2 gap-2">
              {fontFamilyOptions.map((f) => (
                <button
                  key={f.id}
                  onClick={() => dispatch(setFontFamily(f.id))}
                  className={cn(
                    "flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm transition",
                    theme.fontFamilyId === f.id
                      ? "border-primary bg-primary/8 font-medium"
                      : "border-border hover:bg-accent"
                  )}
                  style={{ fontFamily: f.value }}
                >
                  <span className="truncate">{f.label}</span>
                  {theme.fontFamilyId === f.id && (
                    <Check className="ml-1 h-3.5 w-3.5 shrink-0 text-primary" />
                  )}
                </button>
              ))}
            </div>
          </section>

          <Separator />

          {/* ── Font Size ── */}
          <section className="px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Font Size</p>
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "S",  size: 12, desc: "Small"   },
                { label: "M",  size: 14, desc: "Medium"  },
                { label: "L",  size: 16, desc: "Large"   },
                { label: "XL", size: 18, desc: "X-Large" },
              ].map(({ label, size, desc }) => (
                <button
                  key={size}
                  onClick={() => dispatch(setFontSize(size))}
                  className={cn(
                    "flex flex-col items-center gap-1 rounded-xl border py-3 transition",
                    theme.fontSize === size
                      ? "border-primary bg-primary/8 text-foreground"
                      : "border-border hover:bg-accent text-muted-foreground"
                  )}
                >
                  <span className="font-semibold" style={{ fontSize: `${size}px`, lineHeight: 1 }}>{label}</span>
                  <span className="text-[10px]">{desc}</span>
                </button>
              ))}
            </div>
          </section>

          <Separator />

          {/* ── Border Radius ── */}
          <section className="px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Border Radius</p>
              <span className="text-xs font-medium text-foreground">{theme.radius}rem</span>
            </div>
            <Slider
              min={0}
              max={1.5}
              step={0.05}
              value={[theme.radius]}
              onValueChange={(v) => dispatch(setRadius(Number(v[0].toFixed(2))))}
              className="mb-3"
            />
            <div className="grid grid-cols-4 gap-2">
              {[
                { label: "None",   r: 0    },
                { label: "Small",  r: 0.375 },
                { label: "Medium", r: 0.625 },
                { label: "Full",   r: 1.25  },
              ].map(({ label, r }) => (
                <button
                  key={r}
                  onClick={() => dispatch(setRadius(r))}
                  className={cn(
                    "flex flex-col items-center gap-1.5 border py-2.5 text-[10px] transition hover:bg-accent",
                    theme.radius === r ? "border-primary bg-primary/8" : "border-border"
                  )}
                  style={{ borderRadius: `${Math.max(r, 0.25)}rem` }}
                >
                  <div
                    className="h-5 w-5 border-2 border-current opacity-60"
                    style={{ borderRadius: `${r}rem` }}
                  />
                  {label}
                </button>
              ))}
            </div>
          </section>

          <Separator />

          {/* ── Preview ── */}
          <section className="px-5 py-4">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Preview</p>
            <div className="space-y-3 rounded-xl border border-border bg-card p-4">
              <p className="text-sm leading-relaxed">
                AI-powered legal research -{" "}
                <span className="gradient-text font-semibold">Judicial Assistant</span>.
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" className="h-7 text-xs">Primary</Button>
                <Button size="sm" variant="outline" className="h-7 text-xs">Outline</Button>
                <Button size="sm" variant="ghost" className="h-7 text-xs">Ghost</Button>
              </div>
              <div className="flex gap-2">
                <div className="h-2 flex-1 rounded-full bg-primary/20">
                  <div className="h-2 w-2/3 rounded-full bg-primary" />
                </div>
              </div>
            </div>
          </section>

        </div>
      </SheetContent>
    </Sheet>
  );
}

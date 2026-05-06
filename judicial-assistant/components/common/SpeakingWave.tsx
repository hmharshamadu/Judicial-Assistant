"use client";

import { useEffect, useRef } from "react";
import { useAppSelector } from "@/lib/store";
import { colorPresets } from "@/lib/store/themeSlice";
import { cn } from "@/lib/utils";

interface SpeakingWaveProps {
  active?: boolean;
  className?: string;
  barCount?: number;
}

function parseHue(hsl: string): number {
  return parseFloat(hsl.split(" ")[0]);
}

export function SpeakingWave({ active = false, className, barCount = 24 }: SpeakingWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const activeRef = useRef(active);
  const theme     = useAppSelector((s) => s.theme);

  useEffect(() => { activeRef.current = active; }, [active]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W   = canvas.offsetWidth  || 200;
    const H   = canvas.offsetHeight || 48;
    canvas.width  = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    /* Resolve hues from theme */
    const preset = colorPresets.find((p) => p.id === theme.colorPresetId) ?? colorPresets[0];
    const h1 = parseHue(preset.brandBlue);
    const h2 = parseHue(preset.brandPurple);
    const h3 = parseHue(preset.brandPink);
    const sat = 82;
    const lig = 65;

    const barW = W / barCount;
    const gap  = barW * 0.38;
    const bw   = barW - gap;
    const maxH = H * 0.88;
    const minH = H * 0.08;

    let t    = 0;
    let lerp = 0;

    function frame() {
      ctx.clearRect(0, 0, W, H);

      lerp += ((activeRef.current ? 1 : 0) - lerp) * 0.06;

      for (let i = 0; i < barCount; i++) {
        const x = i * barW + gap / 2;

        /* Idle: gentle breathing */
        const idleH = minH + maxH * 0.10 * (0.5 + 0.5 * Math.sin(t * 1.1 + i * 0.45));

        /* Speaking: multi-freq wave */
        const speakH =
          minH +
          maxH * 0.52 * Math.abs(
            Math.sin(t * 3.8 + i * 0.55) * 0.55 +
            Math.sin(t * 5.5 + i * 0.90) * 0.28 +
            Math.sin(t * 2.2 + i * 1.25) * 0.17
          );

        const h     = idleH + (speakH - idleH) * lerp;
        const y     = (H - h) / 2;
        const alpha = 0.32 + lerp * 0.58;

        /* Colour shifts across bars */
        const f  = i / barCount;
        const hh = h1 + (h2 - h1) * f + (h3 - h2) * Math.max(0, f - 0.5) * 2;

        const grad = ctx.createLinearGradient(x, y, x, y + h);
        grad.addColorStop(0,   `hsla(${h1}, ${sat}%, ${lig + 8}%, ${(alpha * 0.75).toFixed(3)})`);
        grad.addColorStop(0.5, `hsla(${hh.toFixed(0)}, ${sat}%, ${lig}%, ${alpha.toFixed(3)})`);
        grad.addColorStop(1,   `hsla(${h3}, ${sat}%, ${lig - 5}%, ${(alpha * 0.65).toFixed(3)})`);

        ctx.fillStyle   = grad;
        ctx.shadowColor = `hsla(${h2}, ${sat}%, ${lig}%, ${(lerp * 0.5).toFixed(3)})`;
        ctx.shadowBlur  = lerp * 8;

        const radius = bw / 2;
        ctx.beginPath();
        ctx.roundRect(x, y, bw, h, radius);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      t += 0.022;
      rafRef.current = requestAnimationFrame(frame);
    }

    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [barCount, theme.colorPresetId]);

  return (
    <canvas
      ref={canvasRef}
      className={cn("w-full", className)}
      style={{ height: 48 }}
    />
  );
}

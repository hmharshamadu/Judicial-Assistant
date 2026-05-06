"use client";

import { useEffect, useRef } from "react";
import { useAppSelector } from "@/lib/store";
import { colorPresets } from "@/lib/store/themeSlice";
import { cn } from "@/lib/utils";

interface OrbProps {
  className?: string;
  size?: number;
  speaking?: boolean;
}

function parseHSL(hsl: string) {
  const [h, s, l] = hsl.split(" ").map(parseFloat);
  return { h, s, l };
}

export function Orb({ className, size = 200, speaking = false }: OrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef    = useRef<number>(0);
  const speakRef  = useRef(speaking);
  const theme     = useAppSelector((s) => s.theme);

  useEffect(() => { speakRef.current = speaking; }, [speaking]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W   = size * 2.6;
    canvas.width  = W * dpr;
    canvas.height = W * dpr;
    canvas.style.width  = `${W}px`;
    canvas.style.height = `${W}px`;
    ctx.scale(dpr, dpr);

    const cx = W / 2;
    const cy = W / 2;
    const R  = size * 0.72;

    const preset = colorPresets.find((p) => p.id === theme.colorPresetId) ?? colorPresets[0];
    const isDark = theme.mode === "dark";

    const pu = parseHSL(preset.brandPurple);
    const bl = parseHSL(preset.brandBlue);
    const pk = parseHSL(preset.brandPink);

    /* Higher saturation + darker lightness in light mode = visible particles */
    const sat  = isDark ? 95 : 82;
    const ligP = isDark ? 64 : 50;
    const ligB = isDark ? 68 : 53;
    const ligK = isDark ? 72 : 58;

    /* ── Dense particle field on sphere surface ── */
    const PARTICLES = 1200;
    type Particle = { phi: number; theta: number; size: number; speed: number; phase: number };
    const particles: Particle[] = Array.from({ length: PARTICLES }, () => {
      const u     = Math.random();
      const v     = Math.random();
      const phi   = Math.acos(2 * u - 1);
      const theta = 2 * Math.PI * v;
      return {
        phi,
        theta,
        size:  0.55 + Math.random() * 1.25,
        speed: 0.3  + Math.random() * 0.7,
        phase: Math.random() * Math.PI * 2,
      };
    });

    let t         = 0;
    let speakLerp = 0;
    let rotY      = 0;
    let rotX      = 0;

    /* ── MORPHING WAVES — amplitudes wax and wane, phases drift, so the
       surface pattern keeps changing rather than just translating ── */
    function disp(phi: number, theta: number, time: number, sp: number): number {
      // Slow envelopes (different periods so they never sync up)
      const e1 = 0.55 + 0.45 * Math.sin(time * 0.11);
      const e2 = 0.55 + 0.45 * Math.sin(time * 0.17 + 1.3);
      const e3 = 0.55 + 0.45 * Math.sin(time * 0.09 + 2.4);
      const e4 = 0.55 + 0.45 * Math.sin(time * 0.23 + 0.6);
      // Drifting phases — pattern mutates, not just orbits
      const d1 = time * 0.55 + Math.sin(time * 0.07)        * 1.4;
      const d2 = time * 0.45 + Math.sin(time * 0.13 + 1.0)  * 1.2;
      const d3 = time * 0.70 + Math.cos(time * 0.10 + 0.5)  * 1.1;
      const d4 = time * 0.95 + Math.sin(time * 0.19)        * 0.9;

      return (
        Math.sin(phi   * 3.0 + d1)                  * 0.105 * e1 +
        Math.sin(theta * 2.5 + d2)                  * 0.085 * e2 +
        Math.sin(phi   * 2.0 + theta * 3.0 + d3)    * 0.070 * e3 +
        Math.sin(phi   * 4.5 + theta * 1.8 + d4)    * 0.050 * e4 +
        Math.sin(phi   * 5.5 + time * 1.6)   * 0.06 * sp +
        Math.sin(theta * 6.0 + time * 2.0)   * 0.05 * sp
      );
    }

    /* 3D → 2D with Y-spin + X-tilt */
    function project(px: number, py: number, pz: number) {
      // Rotate around Y (vertical axis)
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const ax   = px * cosY - pz * sinY;
      const az   = px * sinY + pz * cosY;
      // Then rotate around X (tilt forward/back)
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const ay2  = py * cosX - az * sinX;
      const az2  = py * sinX + az * cosX;
      const fov  = W * 1.8;
      const d    = fov / (fov + az2);
      return { sx: cx + ax * d, sy: cy - ay2 * d, z: az2, d };
    }

    /* Latitude-based color: blue → purple → pink top to bottom */
    function latColor(phi: number, alpha: number): string {
      const f = phi / Math.PI;
      let h: number, l: number;
      if (f < 0.5) {
        const m = f * 2;
        h = bl.h + (pu.h - bl.h) * m;
        l = ligB + (ligP - ligB) * m;
      } else {
        const m = (f - 0.5) * 2;
        h = pu.h + (pk.h - pu.h) * m;
        l = ligP + (ligK - ligP) * m;
      }
      return `hsla(${h.toFixed(0)},${sat}%,${l.toFixed(0)}%,${alpha.toFixed(3)})`;
    }

    function frame() {
      ctx.clearRect(0, 0, W, W);

      speakLerp += ((speakRef.current ? 1 : 0) - speakLerp) * 0.045;
      const sp = speakLerp;
      // Variable Y-spin: speed undulates, occasionally drifts negative for a brief reverse
      const ySpeed = 0.0055 + Math.sin(t * 0.13) * 0.0040 + Math.sin(t * 0.07) * 0.0018 + sp * 0.0035;
      rotY += ySpeed;
      // Gentle X-tilt: composite of two slow oscillators so the bob isn't a clean sine
      rotX  = Math.sin(t * 0.09) * 0.28 + Math.sin(t * 0.21 + 1.2) * 0.08;

      /* ── 1. Ambient glow ── */
      const glowR = R * (1.55 + sp * 0.20);
      const glow  = ctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, glowR);
      glow.addColorStop(0,    `hsla(${pu.h},${sat}%,${ligP}%,${isDark ? 0.28 : 0.10})`);
      glow.addColorStop(0.45, `hsla(${bl.h},${sat}%,${ligB}%,${isDark ? 0.14 : 0.05})`);
      glow.addColorStop(1,    "transparent");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, glowR, 0, Math.PI * 2);
      ctx.fill();

      /* ── 2. Render particles directly (no sort — depth via alpha) ── */
      const baseAlpha = isDark ? 0.95 : 0.88;
      for (let i = 0; i < particles.length; i++) {
        const p  = particles[i];
        const n  = disp(p.phi, p.theta + t * p.speed * 0.08, t, sp);
        const r2 = R * (1 + n + 0.01 * Math.sin(t * p.speed + p.phase));
        const x3 = r2 * Math.sin(p.phi) * Math.cos(p.theta);
        const y3 = r2 * Math.cos(p.phi);
        const z3 = r2 * Math.sin(p.phi) * Math.sin(p.theta);
        const pr = project(x3, y3, z3);

        const depth = (pr.z / R + 1) * 0.5;
        if (depth < 0.04) continue;

        const twinkle = 0.55 + 0.45 * Math.sin(t * p.speed + p.phase);
        const alpha   = baseAlpha * (0.22 + 0.78 * depth) * twinkle;
        const ps      = p.size * (0.45 + depth * 1.0) * (1 + sp * 0.35);

        ctx.beginPath();
        ctx.arc(pr.sx, pr.sy, ps, 0, Math.PI * 2);
        ctx.fillStyle = latColor(p.phi, alpha);
        if (isDark && depth > 0.65) {
          ctx.shadowColor = latColor(p.phi, alpha * 0.4);
          ctx.shadowBlur  = 3;
        }
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      /* ── 5. Speaking ripples ── */
      if (sp > 0.02) {
        for (let i = 0; i < 4; i++) {
          const phase = (t * 0.25 + i * 0.25) % 1;
          const rr    = R * (1.04 + phase * 1.1);
          const a     = Math.sin(phase * Math.PI) * 0.55 * sp;
          if (a < 0.01) continue;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.strokeStyle = `hsla(${bl.h},${sat}%,${ligB}%,${a.toFixed(3)})`;
          ctx.lineWidth   = 1.5 - phase * 0.8;
          ctx.shadowColor = `hsla(${bl.h},${sat}%,${ligB}%,${(a * 0.5).toFixed(3)})`;
          ctx.shadowBlur  = 10;
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }

      t += 0.010 + sp * 0.006;
      rafRef.current = requestAnimationFrame(frame);
    }

    rafRef.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafRef.current);
  }, [size, theme.colorPresetId, theme.mode]);

  return (
    <div
      className={cn("relative flex items-center justify-center select-none", className)}
      style={{ width: size * 2.6, height: size * 2.6 }}
    >
      <canvas ref={canvasRef} />
    </div>
  );
}
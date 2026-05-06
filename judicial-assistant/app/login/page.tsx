"use client";

import { Sun, Moon, Shield, Rocket, BarChart3 } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/lib/store";
import { setMode } from "@/lib/store/themeSlice";
import { Logo } from "@/components/common/Logo";
import { Orb } from "@/components/common/Orb";
import { LoginForm } from "@/components/login/LoginForm";
import { Toolbar } from "@/components/layout/Toolbar";

const features = [
  { icon: Shield,    title: "Secure & Private",        description: "Your data is protected with enterprise-grade security." },
  { icon: Rocket,    title: "AI-Powered Productivity",  description: "Save time and make smarter decisions every day." },
  { icon: BarChart3, title: "Seamless Experience",      description: "Access all your tools and workspaces in one place." },
];

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const mode     = useAppSelector((s) => s.theme.mode);
  const isDark   = mode === "dark";

  return (
    /* Page shell */
    <div className={`
      flex min-h-screen w-full items-center justify-center p-4 sm:p-8 transition-colors duration-500
      ${isDark ? "bg-[hsl(224_20%_5%)]" : "bg-[hsl(210_30%_92%)]"}
    `}>

      {/* ── Outer card ── */}
      <div
        className={`
          relative w-full max-w-5xl overflow-hidden rounded-3xl transition-colors duration-500
          ${isDark
            ? "bg-[hsl(228_22%_11%)] shadow-[0_24px_80px_rgba(0,0,0,0.55)]"
            : "bg-white shadow-[0_20px_80px_rgba(0,0,0,0.11)]"
          }
        `}
        data-animate="scale-in"
        data-delay="1"
      >
        <div className="grid min-h-[620px] grid-cols-1 lg:grid-cols-2">

          {/* ══════════════ LEFT PANEL ══════════════ */}
          <div className="relative flex flex-col overflow-hidden">

            {/* ── LIGHT background ── */}
            {!isDark && (
              <>
                <div className="absolute inset-0 bg-gradient-to-br from-[hsl(250_100%_99%)] via-[hsl(240_80%_97%)] to-[hsl(220_60%_95%)]" />
                <div className="pointer-events-none absolute -top-20 -left-20 h-64 w-64 rounded-full bg-violet-300/30 blur-3xl" />
                <div className="pointer-events-none absolute bottom-0 right-0 h-56 w-56 rounded-full bg-blue-300/25 blur-3xl" />
                <div className="pointer-events-none absolute top-[42%] left-[28%] h-44 w-44 -translate-y-1/2 rounded-full bg-pink-200/20 blur-2xl" />
              </>
            )}

            {/* ── DARK background — deep navy with blue/violet glow ── */}
            {isDark && (
              <>
                {/* Base deep navy */}
                <div className="absolute inset-0 bg-[hsl(228_30%_9%)]" />
                {/* Blue glow top-left */}
                <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-blue-600/20 blur-3xl" />
                {/* Violet glow center */}
                <div className="pointer-events-none absolute top-1/2 left-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/15 blur-3xl" />
                {/* Cyan accent bottom-right */}
                <div className="pointer-events-none absolute bottom-0 right-0 h-60 w-60 rounded-full bg-cyan-500/10 blur-3xl" />
                {/* Subtle grid overlay */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-[0.04]"
                  style={{
                    backgroundImage:
                      "linear-gradient(hsl(210 100% 70%) 1px, transparent 1px), linear-gradient(90deg, hsl(210 100% 70%) 1px, transparent 1px)",
                    backgroundSize: "40px 40px",
                  }}
                />
              </>
            )}

            {/* Logo */}
            <div className="relative z-10 px-8 pt-7" data-animate="fade-left" data-delay="2">
              <Logo size="md" textClassName={isDark ? "text-white" : undefined} />
            </div>

            {/* Heading */}
            <div className="relative z-10 mt-7 px-8" data-animate="fade-left" data-delay="3">
              <h1 className={`text-[1.75rem] font-bold leading-snug tracking-tight ${isDark ? "text-white" : "text-foreground"}`}>
                Welcome back<br />
                to{" "}
                <span className="text-[hsl(var(--brand-purple))]">Judicial Assistant</span>
              </h1>
              <p className={`mt-2.5 text-sm leading-relaxed ${isDark ? "text-white/50" : "text-muted-foreground"}`}>
                Login to continue your journey and<br />
                unlock the power of AI.
              </p>
            </div>

            {/* Orb */}
            <div
              className="relative z-10 flex flex-1 items-center justify-center py-2"
              data-animate="scale-in"
              data-delay="3"
            >
              <Orb size={145} />
            </div>

            {/* Feature rows */}
            <ul className="relative z-10 space-y-3.5 px-8 pb-8">
              {features.map(({ icon: Icon, title, description }, i) => (
                <li
                  key={title}
                  className="flex items-start gap-3"
                  data-animate="fade-left"
                  data-delay={String(4 + i) as "4" | "5" | "6"}
                >
                  <span className={`
                    flex h-8 w-8 shrink-0 items-center justify-center rounded-xl
                    text-[hsl(var(--brand-purple))]
                    ${isDark
                      ? "bg-white/[0.08] border border-white/10 backdrop-blur-sm"
                      : "bg-white/70 border border-white/60 shadow-sm backdrop-blur-sm"
                    }
                  `}>
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <p className={`text-sm font-semibold ${isDark ? "text-white/85" : ""}`}>{title}</p>
                    <p className={`text-xs ${isDark ? "text-white/40" : "text-muted-foreground"}`}>{description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* ══════════════ RIGHT PANEL ══════════════ */}
          <div className={`
            relative flex flex-col
            ${isDark ? "border-l border-white/[0.08]" : "border-l border-border/60"}
          `}>
            {/* Top-right controls */}
            <div
              className="flex items-center justify-end px-8 py-6"
              data-animate="fade-up"
              data-delay="2"
            >
              <div className="flex items-center gap-2">
                <button
                  onClick={() => dispatch(setMode(isDark ? "light" : "dark"))}
                  className={`
                    flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-sm transition
                    ${isDark
                      ? "border-white/[0.12] bg-white/[0.08] text-white/70 hover:bg-white/[0.14]"
                      : "border-border bg-background text-foreground hover:bg-accent"
                    }
                  `}
                  aria-label="Toggle theme"
                >
                  {isDark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
                  <span>{isDark ? "Light" : "Dark"}</span>
                </button>
                <Toolbar />
              </div>
            </div>

            {/* Form */}
            <div className="flex flex-1 items-center justify-center px-8 pb-8">
              <LoginForm />
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

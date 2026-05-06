"use client";

import { useEffect } from "react";
import { useAppSelector } from "@/lib/store";
import { colorPresets, fontFamilyOptions } from "@/lib/store/themeSlice";

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useAppSelector((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;

    // Light / dark / black
    root.classList.toggle("dark",  theme.mode === "dark");
    root.classList.toggle("black", theme.mode === "black");

    // Color preset → primary, ring, brand accents
    const preset =
      colorPresets.find((p) => p.id === theme.colorPresetId) ?? colorPresets[0];
    root.style.setProperty("--primary", preset.primary);
    root.style.setProperty("--ring", preset.ring);
    root.style.setProperty("--brand-purple", preset.brandPurple);
    root.style.setProperty("--brand-blue", preset.brandBlue);
    root.style.setProperty("--brand-pink", preset.brandPink);

    // Font family
    const font =
      fontFamilyOptions.find((f) => f.id === theme.fontFamilyId) ?? fontFamilyOptions[0];
    root.style.setProperty("--font-sans", font.value);

    // Font size & radius
    root.style.setProperty("--font-size-base", `${theme.fontSize}px`);
    root.style.setProperty("--radius", `${theme.radius}rem`);
  }, [theme]);

  return <>{children}</>;
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Palette, Settings, Sparkles } from "lucide-react";

import { useAppDispatch, useAppSelector } from "@/lib/store";
import { logout } from "@/lib/store/authSlice";
import { togglePanel } from "@/lib/store/themeSlice";
import { Logo } from "@/components/common/Logo";
import { CaseList } from "@/components/cases/CaseList";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function CasesPage() {
  const router   = useRouter();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((s) => s.auth.isAuthenticated);
  const user            = useAppSelector((s) => s.auth.user);

  useEffect(() => {
    if (!isAuthenticated) router.replace("/login");
  }, [isAuthenticated, router]);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="min-h-screen bg-shell">

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-card/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <Logo />

          {/* User avatar dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-200 to-orange-300 text-xs font-semibold text-amber-900 transition hover:ring-2 hover:ring-border">
                {(user?.name ?? "U").charAt(0)}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <div className="px-2 py-1.5">
                <p className="text-sm font-semibold">{user?.name ?? "Guest"}</p>
                <p className="text-xs text-muted-foreground">{user?.email ?? ""}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => dispatch(togglePanel())}>
                <Palette className="mr-2 h-4 w-4" />
                Customize theme
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Settings className="mr-2 h-4 w-4" />
                Settings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => { dispatch(logout()); router.replace("/login"); }}
              >
                <LogOut className="mr-2 h-4 w-4" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10 space-y-8">

        {/* ── Hero greeting ── */}
        <div className="flex flex-col gap-1">
          <p className="text-sm text-muted-foreground">{greeting},</p>
          <h1 className="text-2xl font-bold tracking-tight">{firstName} 👋</h1>
        </div>


        {/* ── Case list ── */}
        <CaseList />

      </main>
    </div>
  );
}

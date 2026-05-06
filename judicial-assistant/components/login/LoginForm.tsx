"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";

import { useAppDispatch } from "@/lib/store";
import { login } from "@/lib/store/authSlice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function LoginForm() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    dispatch(login({ email: email || "user@judicial.app" }));
    router.push("/cases");
  };

  return (
    <div className="w-full max-w-[360px]">

      {/* Heading */}
      <div className="mb-6" data-animate="fade-up" data-delay="3">
        <h2 className="text-xl font-bold tracking-tight">Login to your account</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Enter your credentials to access your workspace.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Email */}
        <div className="space-y-1.5" data-animate="fade-up" data-delay="4">
          <Label htmlFor="email" className="text-sm font-medium">Email address</Label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="h-10 pl-9 bg-white dark:bg-background transition-shadow focus:shadow-[0_0_0_3px_hsl(var(--ring)/0.15)]"
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5" data-animate="fade-up" data-delay="4">
          <Label htmlFor="password" className="text-sm font-medium">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPw ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="h-10 pl-9 pr-10 bg-white dark:bg-background transition-shadow focus:shadow-[0_0_0_3px_hsl(var(--ring)/0.15)]"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition hover:text-foreground"
              aria-label={showPw ? "Hide password" : "Show password"}
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Forgot */}
        <div className="flex justify-end" data-animate="fade-up" data-delay="4">
          <button
            type="button"
            className="text-xs font-medium text-[hsl(var(--brand-purple))] transition hover:underline"
          >
            Forgot password?
          </button>
        </div>

        {/* Submit */}
        <div data-animate="fade-up" data-delay="5">
          <Button
            type="submit"
            className={cn(
              "w-full h-10 gap-2 text-sm font-semibold transition-all duration-200",
              "hover:opacity-90 active:scale-[0.98]",
              loading && "cursor-not-allowed opacity-70"
            )}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                Signing in…
              </>
            ) : (
              "Login"
            )}
          </Button>
        </div>
      </form>

      {/* Divider */}
      <div className="my-5 flex items-center gap-3" data-animate="fade-up" data-delay="5">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs text-muted-foreground">or</span>
        <div className="h-px flex-1 bg-border" />
      </div>

      {/* Google */}
      <div data-animate="fade-up" data-delay="6">
        <Button
          type="button"
          variant="outline"
          className="w-full h-10 gap-2.5 bg-background font-medium transition-all hover:bg-accent active:scale-[0.98]"
        >
          <GoogleMark />
          Continue with Google
        </Button>
      </div>

      {/* Sign up */}
      <p className="mt-5 text-center text-sm text-muted-foreground" data-animate="fade-up" data-delay="7">
        Don&apos;t have an account?{" "}
        <button className="font-semibold text-[hsl(var(--brand-purple))] transition hover:underline">
          Sign up
        </button>
      </p>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden>
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.28 1.43-1.13 2.65-2.4 3.46v2.86h3.86c2.27-2.09 3.56-5.17 3.56-8.56z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.92l-3.86-2.86c-1.07.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.11C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.42c-.25-.72-.38-1.49-.38-2.42s.13-1.7.38-2.42V6.47H1.29C.47 8.09 0 9.99 0 12s.47 3.91 1.29 5.53l3.98-3.11z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.47l3.98 3.11C6.22 6.86 8.87 4.75 12 4.75z" />
    </svg>
  );
}

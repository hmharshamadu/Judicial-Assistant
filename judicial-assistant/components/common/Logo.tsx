import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  showText?: boolean;
  textClassName?: string;
  size?: "sm" | "md" | "lg";
}

export function Logo({ className, showText = true, textClassName, size = "md" }: LogoProps) {
  const iconSize = size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const textSize = size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-[15px]";

  return (
    <div className={cn("flex items-center gap-2", className)}>
      {/* Icon mark — gradient rounded square with a spark/bolt shape */}
      <div className={cn("relative shrink-0 rounded-xl", iconSize)}
        style={{
          background: "linear-gradient(135deg, hsl(var(--brand-blue)) 0%, hsl(var(--brand-purple)) 100%)",
          boxShadow: "0 2px 8px hsl(var(--brand-purple)/0.35)",
        }}
      >
        <svg
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="absolute inset-0 h-full w-full p-[22%]"
        >
          {/* Spark / lightning bolt — clean modern AI mark */}
          <path
            d="M18 3 L8 17 H15 L14 29 L24 15 H17 Z"
            fill="white"
            fillOpacity="0.95"
          />
        </svg>
      </div>

      {showText && (
        <span className={cn("font-semibold tracking-tight", textSize, textClassName)}>
          Judicial<span className="text-[hsl(var(--brand-purple))]">AI</span>
        </span>
      )}
    </div>
  );
}

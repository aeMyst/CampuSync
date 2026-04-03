import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

const glassNavClassName =
  "group inline-flex min-h-11 items-center justify-center gap-2.5 rounded-full border border-white/45 bg-white/12 px-9 py-3 text-sm font-semibold tracking-wide text-white shadow-[0_8px_32px_-8px_rgba(0,0,0,0.25)] backdrop-blur-md transition-all duration-300 ease-out will-change-transform hover:-translate-y-1 hover:scale-[1.02] hover:border-white/75 hover:bg-white/22 hover:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.35)] active:translate-y-0 active:scale-[0.98] active:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-university-accent aria-[current=page]:border-white/85 aria-[current=page]:bg-white/22";

export type GlassNavButtonProps =
  | {
      children: ReactNode;
      className?: string;
      current?: boolean;
      to: string;
    }
  | {
      children: ReactNode;
      className?: string;
      onClick: () => void;
    };

export function GlassNavButton(props: GlassNavButtonProps) {
  const { children, className } = props;
  const classes = cn(glassNavClassName, className);

  if ("to" in props) {
    const { to, current } = props;
    return (
      <Link
        to={to}
        className={classes}
        aria-current={current ? "page" : undefined}
      >
        {children}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={props.onClick}
      className={classes}
    >
      {children}
    </button>
  );
}

type BackNavButtonProps = {
  onClick: () => void;
  className?: string;
};

// back navigation button
export function BackNavButton({ onClick, className }: BackNavButtonProps) {
  return (
    <GlassNavButton
      onClick={onClick}
      className={className}
    >
      <ArrowLeft
        className="h-5 w-5 shrink-0 transition-transform duration-300 ease-out group-hover:-translate-x-1.5"
        aria-hidden
      />
      <span>Back</span>
    </GlassNavButton>
  );
}

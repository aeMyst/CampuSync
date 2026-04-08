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

const backNavOnLightClassName =
  "group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full border-2 border-university-accent/45 bg-gradient-to-b from-white to-[#fff0ee] px-10 py-3 text-sm font-semibold tracking-wide text-university-accent shadow-md shadow-university-accent/20 transition-all duration-300 ease-out hover:-translate-y-1 hover:scale-[1.02] hover:border-university-accent hover:from-[#fff8f7] hover:to-university-accent/10 hover:shadow-lg hover:shadow-university-accent/30 active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-university-accent/45 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type BackNavButtonProps = {
  onClick: () => void;
  className?: string;
};

// back navigation button
export function BackNavButton({ onClick, className }: BackNavButtonProps) {
  const icon = (
    <ArrowLeft
      className="h-5 w-5 shrink-0 transition-transform duration-300 ease-out group-hover:-translate-x-1.5"
      aria-hidden
    />
  );

  return (
    <button type="button" onClick={onClick} className={cn(backNavOnLightClassName, className)}>
      {icon}
      <span>Back</span>
    </button>
  );
}

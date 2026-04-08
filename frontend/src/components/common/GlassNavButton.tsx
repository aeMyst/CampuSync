import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/utils";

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

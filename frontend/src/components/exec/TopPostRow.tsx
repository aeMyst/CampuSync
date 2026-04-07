import { cn } from "@/lib/utils"
import { Heart, MessageCircle } from "lucide-react"

interface TopPostRowProps {
  rank: number
  title: string
  reactions: number
  comments: number
  onClick: () => void
  isLast?: boolean
}

function rankClassName(rank: number) {
  if (rank === 1) return "font-bold tabular-nums text-university-accent"
  const base = "font-semibold tabular-nums"
  if (rank <= 3) return `${base} text-university-accent/70`
  return `${base} text-gray-500`
}

export default function TopPostRow({
  rank,
  title,
  reactions,
  comments,
  onClick,
  isLast = false,
}: TopPostRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group/row flex w-full min-h-0 min-w-0 flex-1 items-center gap-3 px-4 py-2.5 text-left transition-all duration-200 ease-out",
        "motion-safe:hover:bg-university-accent/[0.07] active:bg-university-accent/10",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-university-accent/30 focus-visible:ring-inset",
        !isLast && "border-b border-gray-200",
      )}
    >
      <span className={cn("w-7 shrink-0 text-center text-base", rankClassName(rank))}>{rank}</span>
      <span className="min-w-0 flex-1 truncate text-base font-medium text-gray-900 transition-colors motion-safe:group-hover/row:text-university-accent">
        {title}
      </span>
      <span className="flex shrink-0 items-center gap-4 text-sm text-gray-600">
        <span className="flex items-center gap-1 transition-transform duration-200 motion-safe:group-hover/row:scale-105">
          <Heart className="h-4 w-4 shrink-0 text-university-accent/80 transition-colors motion-safe:group-hover/row:text-university-accent" aria-hidden />
          <span className="w-7 text-right tabular-nums">{reactions}</span>
        </span>
        <span className="flex items-center gap-1 transition-transform duration-200 motion-safe:group-hover/row:scale-105">
          <MessageCircle className="h-4 w-4 shrink-0 text-university-accent/80 transition-colors motion-safe:group-hover/row:text-university-accent" aria-hidden />
          <span className="w-7 text-right tabular-nums">{comments}</span>
        </span>
      </span>
    </button>
  )
}

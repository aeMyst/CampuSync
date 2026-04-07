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
  if (rank <= 3) return "font-semibold tabular-nums text-university-accent/70"
  return "font-semibold tabular-nums text-gray-500"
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
        "flex w-full min-h-0 min-w-0 flex-1 items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-university-accent/5",
        !isLast && "border-b border-gray-200",
      )}
    >
      <span className={cn("w-6 shrink-0 text-center text-sm", rankClassName(rank))}>{rank}</span>
      <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-900">{title}</span>
      <span className="flex shrink-0 items-center gap-4 text-xs text-gray-600">
        <span className="flex items-center gap-1">
          <Heart className="h-3.5 w-3.5 shrink-0 text-university-accent/80" aria-hidden />
          <span className="w-6 text-right tabular-nums">{reactions}</span>
        </span>
        <span className="flex items-center gap-1">
          <MessageCircle className="h-3.5 w-3.5 shrink-0 text-university-accent/80" aria-hidden />
          <span className="w-6 text-right tabular-nums">{comments}</span>
        </span>
      </span>
    </button>
  )
}

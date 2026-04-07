import ExecStatCard from "@/components/exec/ExecStatCard"
import { cn } from "@/lib/utils"
import { TrendingUp } from "lucide-react"

const PERIODS = ["7d", "30d", "90d"] as const

interface NewMembersStatCardProps {
  value: number
  period: "7d" | "30d" | "90d"
  onPeriodChange: (period: "7d" | "30d" | "90d") => void
}

export default function NewMembersStatCard({
  value,
  period,
  onPeriodChange,
}: NewMembersStatCardProps) {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border-2 border-university-accent bg-transparent shadow-sm">
      <div className="flex-1 [&>div[data-slot=card]]:h-full [&>div[data-slot=card]]:rounded-none [&>div[data-slot=card]]:border-0 [&>div[data-slot=card]]:shadow-none">
        <ExecStatCard
          icon={TrendingUp}
          label="New Members"
          value={value}
          variant="outlined"
        />
      </div>
      <div className="flex justify-center gap-1 border-t border-university-accent/20 px-2 pb-2 pt-1.5">
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => onPeriodChange(p)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-medium transition-colors",
              period === p
                ? "bg-university-accent text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200",
            )}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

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
    <div className="group/newmem flex h-full w-full flex-col overflow-hidden rounded-xl border-2 border-university-accent bg-transparent shadow-sm transition-all duration-300 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-lg motion-safe:hover:shadow-university-accent/15">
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
              "rounded-full px-3 py-1.5 text-sm font-medium transition-all duration-200 ease-out active:scale-95 motion-safe:hover:scale-105",
              period === p
                ? "bg-university-accent text-white shadow-sm ring-2 ring-university-accent/20"
                : "bg-gray-100 text-gray-600 motion-safe:hover:bg-university-accent/10 motion-safe:hover:text-university-accent",
            )}
          >
            {p}
          </button>
        ))}
      </div>
    </div>
  )
}

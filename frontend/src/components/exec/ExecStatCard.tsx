import type { LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface ExecStatCardProps {
  icon: LucideIcon
  label: string
  value: number | string
  variant: "filled" | "outlined"
}

export default function ExecStatCard({ icon: Icon, label, value, variant }: ExecStatCardProps) {
  return (
    <Card
      className={cn(
        "h-full w-full rounded-xl border-2 transition-all duration-200",
        variant === "filled" && "border-university-accent bg-university-accent shadow-md",
        variant === "outlined" && "border-university-accent bg-transparent shadow-sm",
      )}
    >
      <CardContent className="flex h-full items-center gap-4 px-4 py-3">
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full [&>svg]:h-5 [&>svg]:w-5",
            variant === "filled" && "bg-white/20 text-white",
            variant === "outlined" && "bg-university-accent/10 text-university-accent",
          )}
        >
          <Icon />
        </div>
        <div>
          <p
            className={cn(
              "text-sm font-semibold",
              variant === "filled" && "text-white",
              variant === "outlined" && "text-gray-600",
            )}
          >
            {label}
          </p>
          <p
            className={cn(
              "mt-1 text-3xl font-bold leading-none",
              variant === "filled" && "text-white",
              variant === "outlined" && "text-university-accent",
            )}
          >
            {value}
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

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
        "group/stat h-full w-full rounded-xl border-2 transition-all duration-300 ease-out motion-safe:hover:-translate-y-0.5",
        variant === "filled" &&
          "border-university-accent bg-university-accent shadow-md motion-safe:hover:shadow-xl motion-safe:hover:shadow-university-accent/25",
        variant === "outlined" &&
          "border-university-accent bg-transparent shadow-sm motion-safe:hover:border-university-accent motion-safe:hover:bg-university-accent/[0.04] motion-safe:hover:shadow-md",
      )}
    >
      <CardContent
        className={cn(
          "flex h-full items-center justify-center px-4 py-3",
          variant === "filled" && "gap-6",
          variant === "outlined" && "gap-8",
        )}
      >
        <div
          className={cn(
            "flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform duration-300 ease-out motion-safe:group-hover/stat:scale-110 [&>svg]:h-5 [&>svg]:w-5",
            variant === "filled" && "bg-white/20 text-white",
            variant === "outlined" && "bg-university-accent/10 text-university-accent",
          )}
        >
          <Icon />
        </div>
        <div className="text-left">
          <p
            className={cn(
              "text-base font-semibold leading-snug",
              variant === "filled" && "text-white",
              variant === "outlined" && "text-gray-600",
            )}
          >
            {label}
          </p>
          <p
            className={cn(
              "mt-1 text-4xl font-bold leading-none tracking-tight",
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

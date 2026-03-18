import type { LucideIcon } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number | string
}

export default function StatCard({ icon: Icon, label, value }: StatCardProps) {
  return (
    <Card className="rounded-lg border-2 border-coral bg-coral/20 shadow-none">
      <CardContent className="flex items-center gap-4 px-4 py-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-coral text-white [&>svg]:h-5 [&>svg]:w-5">
          <Icon />
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">{label}</p>
          <p className="text-3xl font-bold leading-none text-coral mt-1">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}
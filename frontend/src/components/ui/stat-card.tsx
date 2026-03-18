import type { LucideIcon } from "lucide-react"

interface StatCardProps {
  icon: LucideIcon
  label: string
  value: number | string
}

export default function StatCard({ icon: Icon, label, value }: StatCardProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border-2 border-coral bg-coral/15 p-6 text-center transition-all hover:border-coral hover:bg-coral/20 hover:shadow-md cursor-pointer">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-coral text-white [&>svg]:h-7 [&>svg]:w-7 transition-transform">
        <Icon />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-600">{label}</p>
        <p className="text-3xl font-bold text-coral">{value}</p>
      </div>
    </div>
  )
}
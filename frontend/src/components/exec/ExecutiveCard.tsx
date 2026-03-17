import { Card, CardContent } from "@/components/ui/card"
import type { Executive } from "@/types/user"

interface ExecutiveCardProps {
  executive: Executive
  isEditMode?: boolean
}

export function ExecutiveCard({ executive }: ExecutiveCardProps) {
  return (
    <Card className="rounded-lg border-university-accent/20 bg-white hover:shadow-md transition-shadow">
      <CardContent className="p-6 flex flex-col items-center text-center">
        <h3 className="font-semibold text-lg text-gray-900">{executive.name}</h3>
        <p className="text-sm text-university-accent mt-1">{executive.position}</p>
      </CardContent>
    </Card>
  )
}
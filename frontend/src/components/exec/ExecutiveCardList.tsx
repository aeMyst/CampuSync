import type { Executive } from "@/types/user"
import { ExecutiveCard } from "./ExecutiveCard"

interface ExecutiveCardListProps {
  executives: Executive[]
  isEditMode?: boolean
  currentUserRole?: string
}

export function ExecutiveCardList({
  executives,
  isEditMode = false,
}: ExecutiveCardListProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {executives.map((executive) => (
          <ExecutiveCard
            key={executive.id}
            executive={executive}
            isEditMode={isEditMode}
          />
        ))}
      </div>
    </div>
  )
}
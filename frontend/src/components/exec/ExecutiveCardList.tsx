import type { Executive } from "@/types/user"
import { ExecutiveCard } from "./ExecutiveCard"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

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
      {isEditMode && (
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-900">Executives</h2>
          <Button size="sm" className="bg-university-accent hover:bg-university-accent/90">
            <Plus className="w-4 h-4 mr-2" />
            Add Executive
          </Button>
        </div>
      )}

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
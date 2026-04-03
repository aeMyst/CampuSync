import { ExecutiveCardList } from "@/components/exec/ExecutiveCardList"
import { mockExecutives } from "@/components/exec/mockExecutives"

export function ExecutiveCardDemo() {
  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto space-y-12">
        <section>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Regular View (Read-only)
          </h1>
          <ExecutiveCardList executives={mockExecutives} isEditMode={false} />
        </section>

        <section>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Executive View (Edit Mode)
          </h1>
          <ExecutiveCardList
            executives={mockExecutives}
            isEditMode={true}
            currentUserRole="CLUB_PRESIDENT"
          />
        </section>
      </div>
    </div>
  )
}
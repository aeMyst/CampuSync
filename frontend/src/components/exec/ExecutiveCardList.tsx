import type { Executive } from "@/types/user"
import { useMemo, useState } from "react"
import { ExecutiveCard, type ExecutivePosition } from "./ExecutiveCard"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search } from "lucide-react"

interface ExecutiveCardListProps {
  executives: Executive[]
  isEditMode?: boolean
  currentUserRole?: string
}

export function ExecutiveCardList({
  executives,
  isEditMode = false,
}: ExecutiveCardListProps) {
  const [managedExecutives, setManagedExecutives] = useState(executives)
  const [searchTerm, setSearchTerm] = useState("")

  const filteredExecutives = useMemo(() => {
    const query = searchTerm.trim().toLowerCase()
    if (!query) return managedExecutives
    return managedExecutives.filter((executive) =>
      executive.name.toLowerCase().includes(query) ||
      executive.position.toLowerCase().includes(query)
    )
  }, [managedExecutives, searchTerm])

  const updateExecutive = (id: string, updater: (executive: Executive) => Executive) => {
    setManagedExecutives((current) =>
      current.map((executive) => (executive.id === id ? updater(executive) : executive))
    )
  }

  const getAssignedPosition = (position: string): ExecutivePosition => {
    return position === "Executive Member" ? "Assign Role" : (position as ExecutivePosition)
  }

  return (
    <div className="space-y-4">
      {isEditMode && (
        <div className="flex flex-col sm:flex-row gap-2 sm:justify-between sm:items-center">
          <div className="relative max-w-sm w-full">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              type="text"
              value={searchTerm}
              placeholder="Search club executives"
              className="pl-9"
              aria-label="Search club executives"
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <Button size="sm" className="bg-university-accent hover:bg-university-accent/90">
            <Plus className="w-4 h-4 mr-2" />
            Add Executive
          </Button>
        </div>
      )}

      <div className={isEditMode ? "grid grid-cols-1 gap-3" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"}>
        {filteredExecutives.map((executive) => (
          <ExecutiveCard
            key={executive.id}
            executive={executive}
            isEditMode={isEditMode}
            assignedPosition={getAssignedPosition(executive.position)}
            onPositionChange={(position) =>
              updateExecutive(executive.id, (current) => ({
                ...current,
                position: position === "Assign Role" ? "Executive Member" : position,
              }))
            }
            onPermissionToggle={(key) =>
              updateExecutive(executive.id, (current) => ({
                ...current,
                permissions: {
                  canCreatePosts: current.permissions?.canCreatePosts ?? false,
                  canEditPosts: current.permissions?.canEditPosts ?? false,
                  [key]: !(current.permissions?.[key] ?? false),
                },
              }))
            }
          />
        ))}
      </div>
    </div>
  )
}
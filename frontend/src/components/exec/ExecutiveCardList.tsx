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

  const panelClassName = isEditMode
    ? "space-y-4 rounded-2xl border border-university-accent/35 bg-university-accent/10 p-4 shadow-sm sm:p-6"
    : "space-y-4 rounded-2xl border border-university-accent/20 bg-university-accent/5 p-4 shadow-sm sm:p-6"

  return (
    <div className={panelClassName}>
      {isEditMode && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-university-accent/60" />
            <Input
              type="text"
              value={searchTerm}
              placeholder="Search club executives"
              className="h-10 rounded-xl border-university-accent/20 bg-white pl-9 shadow-sm placeholder:text-gray-400 focus-visible:ring-university-accent/20"
              aria-label="Search club executives"
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <Button size="sm" className="h-10 rounded-xl bg-university-accent px-4 shadow-sm hover:bg-university-accent/90">
            <Plus className="w-4 h-4 mr-2" />
            Add Executive
          </Button>
        </div>
      )}

      <div className={isEditMode ? "grid grid-cols-1 gap-3" : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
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
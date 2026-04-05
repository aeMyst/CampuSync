import type { Executive } from "@/types/user"
import { useMemo, useState } from "react"
import { ExecutiveCard, executivePositionMeta, type ExecutivePosition } from "./ExecutiveCard"
import ConfirmationModal from "@/components/ui/confirmation-modal"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Plus, Search, Users } from "lucide-react"

interface ExecutiveCardListProps {
  executives: Executive[]
  isEditMode?: boolean
  listLayout?: boolean
  showSearch?: boolean
  currentUserRole?: string
}

export function ExecutiveCardList({
  executives,
  isEditMode = false,
  listLayout = false,
  showSearch = false,
}: ExecutiveCardListProps) {
  const [managedExecutives, setManagedExecutives] = useState(executives)
  const [isAddOpen, setIsAddOpen] = useState(false)
  const [executivePendingDelete, setExecutivePendingDelete] = useState<Executive | null>(null)
  const [newExecutiveEmail, setNewExecutiveEmail] = useState("")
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
    if (position in executivePositionMeta) return position as ExecutivePosition
    return "Assign Role"
  }

  const deriveNameFromEmail = (email: string) => {
    const localPart = email.split("@")[0] ?? ""
    return localPart
      .replace(/[._-]+/g, " ")
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1))
      .join(" ")
  }

  const handleAddExecutive = () => {
    const email = newExecutiveEmail.trim().toLowerCase()
    if (!email || !email.includes("@")) return
    const name = deriveNameFromEmail(email)
    if (!name) return
    setManagedExecutives((current) => [
      {
        id: `exec-${Date.now()}`,
        name,
        email,
        position: "Executive Member",
        role: "CLUB_EXEC",
        permissions: { canCreatePosts: false, canEditPosts: false },
        profileImageUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(email)}`,
      },
      ...current,
    ])
    setNewExecutiveEmail("")
    setIsAddOpen(false)
  }

  const handleConfirmDelete = () => {
    if (!executivePendingDelete) return
    setManagedExecutives((current) =>
      current.filter((executive) => executive.id !== executivePendingDelete.id)
    )
    setExecutivePendingDelete(null)
  }

  const panelClassName = isEditMode
    ? "space-y-4 rounded-2xl border border-university-accent/35 bg-university-accent/10 p-4 shadow-sm sm:p-6"
    : "space-y-4 rounded-2xl border border-university-accent/20 bg-university-accent/5 p-4 shadow-sm sm:p-6"

  const gridPanelClassName = isEditMode
    ? "rounded-2xl border border-university-accent/35 bg-university-accent/10 p-4 shadow-sm sm:p-6"
    : "rounded-2xl border border-university-accent/20 bg-university-accent/5 p-4 shadow-sm sm:p-6"

  return (
    <div className={listLayout ? "space-y-4" : panelClassName}>
      {isEditMode && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-university-accent/60" />
            <Input
              type="text"
              value={searchTerm}
              placeholder="Search club executives"
              className="h-10 rounded-xl border-university-accent/20 bg-white pl-9 text-sm shadow-sm placeholder:text-sm placeholder:text-gray-400 focus-visible:ring-university-accent/20"
              aria-label="Search club executives"
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
          <Button className="h-10 rounded-xl bg-university-accent px-4 text-sm shadow-sm hover:bg-university-accent/90" onClick={() => setIsAddOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Add Executive
          </Button>
        </div>
      )}

      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent className="rounded-2xl border-university-accent/20 bg-white p-6 shadow-lg sm:max-w-md">
          <DialogHeader className="space-y-1 text-left">
            <DialogTitle className="text-lg text-gray-900">Add executive member</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">Email</label>
              <p className="text-xs text-gray-500">
                This member will be added with the default executive role and permissions.
              </p>
            </div>
            <Input
              type="email"
              value={newExecutiveEmail}
              placeholder="Enter executive email"
              className="h-11 rounded-xl border-university-accent/20 bg-white px-4 text-sm shadow-sm placeholder:text-sm placeholder:text-gray-400 focus-visible:ring-university-accent/20"
              onChange={(event) => setNewExecutiveEmail(event.target.value)}
            />
          </div>
          <DialogFooter className="mt-2 gap-2 border-t border-university-accent/10 pt-4">
            <Button variant="outline" className="h-10 rounded-xl border-university-accent/20 px-4 text-sm" onClick={() => setIsAddOpen(false)}>
              Cancel
            </Button>
            <Button className="h-10 rounded-xl bg-university-accent px-4 text-sm shadow-sm hover:bg-university-accent/90" onClick={handleAddExecutive}>
              Add Member
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={Boolean(executivePendingDelete)}
        title="Remove executive member?"
        message={executivePendingDelete
          ? `This will remove ${executivePendingDelete.name} from the executive list.`
          : ""}
        confirmLabel="Remove"
        cancelLabel="Cancel"
        variant="danger"
        onCancel={() => setExecutivePendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      {listLayout ? (
        <>
          {showSearch && (
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-university-accent/60" />
              <Input
                type="text"
                value={searchTerm}
                placeholder="Search members"
                className="h-10 rounded-xl border-university-accent/20 bg-white pl-9 text-sm shadow-sm placeholder:text-sm placeholder:text-gray-400 focus-visible:ring-university-accent/20"
                aria-label="Search members"
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>
          )}
          <div className={gridPanelClassName}>
          {filteredExecutives.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
              <Users className="mb-3 h-10 w-10 opacity-30" />
              <p className="text-sm font-medium">No members found</p>
              {searchTerm && (
                <p className="mt-1 text-xs">Try a different search term</p>
              )}
            </div>
          )}
          <div className="grid grid-cols-1 gap-3">
            {filteredExecutives.map((executive) => (
              <ExecutiveCard
                key={executive.id}
                executive={executive}
                isEditMode={isEditMode}
                listLayout={true}
                onRemove={() => setExecutivePendingDelete(executive)}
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
        </>
      ) : (
        <>
          {filteredExecutives.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
              <Users className="mb-3 h-10 w-10 opacity-30" />
              <p className="text-sm font-medium">No members found</p>
              {searchTerm && (
                <p className="mt-1 text-xs">Try a different search term</p>
              )}
            </div>
          )}
          <div className={isEditMode ? "grid grid-cols-1 gap-3" : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
            {filteredExecutives.map((executive) => (
              <ExecutiveCard
                key={executive.id}
                executive={executive}
                isEditMode={isEditMode}
                listLayout={false}
                onRemove={() => setExecutivePendingDelete(executive)}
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
        </>
      )}
    </div>
  )
}
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenuItem,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Executive } from "@/types/user"
import { useState } from "react"
import { ChevronDown, X } from "lucide-react"

interface ExecutiveCardProps {
  executive: Executive
  isEditMode?: boolean
}

const executivePositionMeta = {
  "Assign Role": {
    label: "Assign Role",
    className: "bg-university-accent hover:bg-university-accent/90 text-white",
  },
  "VP Marketing": {
    label: "VP Marketing",
    className: "bg-pink-100 text-pink-700 hover:bg-pink-100",
  },
  "Tech Lead": {
    label: "Tech Lead",
    className: "bg-emerald-100 text-emerald-700 hover:bg-emerald-100",
  },
  "Events Lead": {
    label: "Events Lead",
    className: "bg-indigo-100 text-indigo-700 hover:bg-indigo-100",
  },
  "Finance Lead": {
    label: "Finance Lead",
    className: "bg-amber-100 text-amber-700 hover:bg-amber-100",
  },
  "Outreach Lead": {
    label: "Outreach Lead",
    className: "bg-sky-100 text-sky-700 hover:bg-sky-100",
  },
} as const

type ExecutivePosition = keyof typeof executivePositionMeta

const getInitialPosition = (position: string): ExecutivePosition => {
  return position in executivePositionMeta
    ? (position as ExecutivePosition)
    : "Assign Role"
}

export function ExecutiveCard({ executive, isEditMode = false }: ExecutiveCardProps) {
  const initials = executive.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
  const initialPosition = executive.role === "CLUB_EXEC"
    ? getInitialPosition(executive.position)
    : "Assign Role"
  const [assignedPosition, setAssignedPosition] = useState<ExecutivePosition>(initialPosition)
  const [permissions, setPermissions] = useState(
    executive.permissions ?? { canCreatePosts: false, canEditPosts: false }
  )
  const activePosition = executivePositionMeta[assignedPosition]
  const displayPosition = assignedPosition === "Assign Role" ? "Executive Member" : assignedPosition

  const togglePermission = (key: "canCreatePosts" | "canEditPosts") => {
    setPermissions((current) => ({ ...current, [key]: !current[key] }))
  }

  if (!isEditMode) {
    return (
      <Card className="rounded-lg border-university-accent/20 bg-white hover:shadow-md transition-shadow">
        <CardContent className="p-6 flex flex-col items-center text-center">
          <Avatar className="w-16 h-16 mb-4 border-2 border-university-accent/20">
            <AvatarImage src={executive.profileImageUrl} alt={executive.name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <h3 className="font-semibold text-lg text-gray-900">{executive.name}</h3>
          <p className="text-sm text-university-accent mt-1">{displayPosition}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="rounded-lg border-university-accent/20 bg-white hover:shadow-md transition-shadow">
      <CardContent className="p-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Avatar className="w-12 h-12 border-2 border-university-accent/20">
            <AvatarImage src={executive.profileImageUrl} alt={executive.name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h3 className="font-semibold text-base text-gray-900 truncate">{executive.name}</h3>
            <p className="text-sm text-gray-500 truncate">{displayPosition}</p>
          </div>
        </div>

        {isEditMode ? (
          <div className="flex items-center gap-2 shrink-0">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="text-xs">
                  Permissions
                  <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuCheckboxItem
                  checked={permissions.canCreatePosts}
                  onCheckedChange={() => togglePermission("canCreatePosts")}
                >
                  Create Posts
                </DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem
                  checked={permissions.canEditPosts}
                  onCheckedChange={() => togglePermission("canEditPosts")}
                >
                  Edit Posts
                </DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" className={`text-xs ${activePosition.className}`}>
                  {activePosition.label}
                  <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setAssignedPosition("Assign Role")}>
                  Assign Role
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAssignedPosition("VP Marketing")}>
                  VP Marketing
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAssignedPosition("Tech Lead")}>
                  Tech Lead
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAssignedPosition("Events Lead")}>
                  Events Lead
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAssignedPosition("Finance Lead")}>
                  Finance Lead
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setAssignedPosition("Outreach Lead")}>
                  Outreach Lead
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="ghost" size="icon-sm" className="text-gray-500">
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenuItem,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Executive } from "@/types/user"
import { AlertTriangle, Check, ChevronDown, X } from "lucide-react"

interface ExecutiveCardProps {
  executive: Executive
  isEditMode?: boolean
  listLayout?: boolean
  assignedPosition?: ExecutivePosition
  onPositionChange?: (position: ExecutivePosition) => void
  onPermissionToggle?: (key: "canCreatePosts" | "canEditPosts") => void
  onRemove?: () => void
}

export const executivePositionMeta = {
  "Assign Role": {
    label: "Assign Role",
    className: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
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

export type ExecutivePosition = keyof typeof executivePositionMeta

const getInitialPosition = (position: string): ExecutivePosition => {
  return position in executivePositionMeta
    ? (position as ExecutivePosition)
    : "Assign Role"
}

export function ExecutiveCard({
  executive,
  isEditMode = false,
  listLayout = false,
  assignedPosition,
  onPositionChange,
  onPermissionToggle,
  onRemove,
}: ExecutiveCardProps) {
  const actionButtonClassName = "h-10 rounded-xl px-4 text-sm shadow-none"
  const initials = executive.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
  const initialPosition = executive.role === "CLUB_EXEC"
    ? getInitialPosition(executive.position)
    : "Assign Role"
  const currentPosition = assignedPosition ?? initialPosition
  const permissions = executive.permissions ?? { canCreatePosts: false, canEditPosts: false }
  const activePosition = executivePositionMeta[currentPosition]
  const displayPosition = executive.role === "CLUB_MEMBER"
    ? "Member"
    : currentPosition === "Assign Role" ? "Executive Member" : currentPosition

  if (!isEditMode && listLayout) {
    return (
      <Card className="rounded-2xl border-university-accent/25 bg-white shadow-sm transition-all hover:shadow-md">
        <CardContent className="flex items-center gap-3 p-4">
          <Avatar className="h-12 w-12 shrink-0 border-2 border-university-accent/30 ring-2 ring-university-accent/10">
            <AvatarImage src={executive.profileImageUrl} alt={executive.name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-gray-900">{executive.name}</h3>
            <p className="truncate text-sm text-gray-500">{displayPosition}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!isEditMode) {
    return (
      <Card className="h-full rounded-2xl border-university-accent/15 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg">
        <CardContent className="flex h-full flex-col items-center justify-center p-6 text-center">
          <Avatar className="mb-4 h-18 w-18 border-2 border-university-accent/30 ring-4 ring-university-accent/10">
            <AvatarImage src={executive.profileImageUrl} alt={executive.name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <h3 className="text-lg font-semibold text-gray-900">{executive.name}</h3>
          <p className="mt-1 text-sm font-medium text-university-accent">{displayPosition}</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="rounded-2xl border-university-accent/25 bg-white shadow-sm transition-all hover:shadow-md">
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar className="h-12 w-12 border-2 border-university-accent/30 ring-2 ring-university-accent/10">
            <AvatarImage src={executive.profileImageUrl} alt={executive.name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold text-gray-900">{executive.name}</h3>
            <p className="truncate text-sm text-gray-500">{displayPosition}</p>
          </div>
        </div>

        {isEditMode ? (
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:justify-end">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className={`${actionButtonClassName} border-university-accent/20 bg-white text-gray-700 hover:bg-university-accent/5`}>
                  Permissions
                  <ChevronDown className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {currentPosition === "Assign Role" ? (
                  <div className="flex max-w-56 items-start gap-2 px-3 py-2 text-sm text-amber-700">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                    <p>Assign a role before giving permissions.</p>
                  </div>
                ) : (
                  <>
                    <DropdownMenuItem
                      className="gap-3 pl-2"
                      onSelect={(event) => {
                        event.preventDefault()
                        onPermissionToggle?.("canCreatePosts")
                      }}
                    >
                      <span className="flex h-4 w-4 items-center justify-center rounded-sm border border-university-accent/40 bg-university-accent/5">
                        {permissions.canCreatePosts ? <Check className="h-3 w-3 text-university-accent" /> : null}
                      </span>
                      Create Posts
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="gap-3 pl-2"
                      onSelect={(event) => {
                        event.preventDefault()
                        onPermissionToggle?.("canEditPosts")
                      }}
                    >
                      <span className="flex h-4 w-4 items-center justify-center rounded-sm border border-university-accent/40 bg-university-accent/5">
                        {permissions.canEditPosts ? <Check className="h-3 w-3 text-university-accent" /> : null}
                      </span>
                      Edit Posts
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button className={`${actionButtonClassName} min-w-[8.5rem] justify-between px-3 ${activePosition.className}`}>
                  <span className="truncate">{activePosition.label}</span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onPositionChange?.("Assign Role")}>
                  Assign Role
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onPositionChange?.("VP Marketing")}>
                  VP Marketing
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onPositionChange?.("Tech Lead")}>
                  Tech Lead
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onPositionChange?.("Events Lead")}>
                  Events Lead
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onPositionChange?.("Finance Lead")}>
                  Finance Lead
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onPositionChange?.("Outreach Lead")}>
                  Outreach Lead
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="ghost" className="h-10 w-10 rounded-xl p-0 text-gray-400 hover:bg-university-accent/5 hover:text-university-accent" onClick={onRemove}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}

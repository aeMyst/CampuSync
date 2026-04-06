import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenuItem,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import type { Executive } from "@/types/user"
import { ChevronDown, X } from "lucide-react"
import { useAuth } from "@/context/AuthContext"

interface ExecutiveCardProps {
  executive: Executive
  isEditMode?: boolean
  listLayout?: boolean
  assignedPosition?: ExecutivePosition
  currentUserRole?: string
  onPositionChange?: (position: ExecutivePosition) => void
  onRemove?: () => void
}

export const executivePositionMeta = {
  "President": {
    label: "President",
    className: "bg-pending-subtle text-pending-fg hover:bg-pending-border",
  },
  "Executive Member": {
    label: "Executive Member",
    className: "bg-university-accent/10 text-university-accent hover:bg-university-accent/15",
  },
} as const

export type ExecutivePosition = keyof typeof executivePositionMeta

export function ExecutiveCard({
  executive,
  isEditMode = false,
  listLayout = false,
  assignedPosition,
  currentUserRole,
  onPositionChange,
  onRemove,
}: ExecutiveCardProps) {
  const actionButtonClassName = "h-10 rounded-xl px-4 text-sm shadow-none"
  const { user } = useAuth()
  const isSelf = user?.userId === executive.id
  const isPresidentCard = executive.role === "CLUB_PRESIDENT"
  const callerIsExec = currentUserRole === "CLUB_EXEC"
  const isLockedDropdown = isSelf || (isPresidentCard && currentUserRole !== "CLUB_PRESIDENT")

  const dropdownTooltip = isSelf
    ? "You cannot change your own role"
    : isPresidentCard && callerIsExec
      ? "Only a president can change another president's role"
      : null
  const initials = executive.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
  const defaultPosition: ExecutivePosition = executive.role === "CLUB_PRESIDENT" ? "President" : "Executive Member"
  const currentPosition = assignedPosition ?? defaultPosition
  const activePosition = executivePositionMeta[currentPosition]
  const displayPosition = executive.role === "CLUB_MEMBER" ? "Member" : currentPosition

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
            {isLockedDropdown && dropdownTooltip ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex">
                    <Button
                      className={`${actionButtonClassName} min-w-[8.5rem] justify-between px-3 ${activePosition.className} opacity-50 cursor-not-allowed pointer-events-none`}
                      tabIndex={-1}
                      aria-disabled
                    >
                      <span className="truncate">{activePosition.label}</span>
                      <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>{dropdownTooltip}</TooltipContent>
              </Tooltip>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button className={`${actionButtonClassName} min-w-[8.5rem] justify-between px-3 ${activePosition.className}`}>
                    <span className="truncate">{activePosition.label}</span>
                    <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {currentUserRole === "CLUB_PRESIDENT" && (
                    <DropdownMenuItem onClick={() => onPositionChange?.("President")}>
                      President
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={() => onPositionChange?.("Executive Member")}>
                    Executive Member
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {!isPresidentCard && (
              <Button variant="ghost" className="h-10 w-10 rounded-xl p-0 text-gray-400 hover:bg-university-accent/5 hover:text-university-accent" onClick={onRemove}>
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}

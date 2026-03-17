import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { Executive } from "@/types/user"
import { ChevronDown, X } from "lucide-react"

interface ExecutiveCardProps {
  executive: Executive
  isEditMode?: boolean
}

export function ExecutiveCard({ executive, isEditMode = false }: ExecutiveCardProps) {
  const initials = executive.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()

  if (!isEditMode) {
    return (
      <Card className="rounded-lg border-university-accent/20 bg-white hover:shadow-md transition-shadow">
        <CardContent className="p-6 flex flex-col items-center text-center">
          <Avatar className="w-16 h-16 mb-4 border-2 border-university-accent/20">
            <AvatarImage src={executive.profileImageUrl} alt={executive.name} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <h3 className="font-semibold text-lg text-gray-900">{executive.name}</h3>
          <p className="text-sm text-university-accent mt-1">{executive.position}</p>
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
            <p className="text-sm text-gray-500 truncate">{executive.position}</p>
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
                <DropdownMenuCheckboxItem checked>Create Posts</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem>Edit Posts</DropdownMenuCheckboxItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button size="sm" className="bg-university-accent hover:bg-university-accent/90 text-xs">
              Assign Role
              <ChevronDown className="w-3.5 h-3.5" />
            </Button>

            <Button variant="ghost" size="icon-sm" className="text-gray-500">
              <X className="w-4 h-4" />
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
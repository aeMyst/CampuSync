import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar"
import type { Executive } from "@/types/user"

interface ExecutiveCardProps {
  executive: Executive
  isEditMode?: boolean
}

export function ExecutiveCard({ executive }: ExecutiveCardProps) {
  const initials = executive.name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()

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
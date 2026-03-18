import { Heart, MessageCircle, Check } from "lucide-react"
import EventCard from "@/components/common/EventCard"
import { Card, CardContent } from "@/components/ui/card"
import type { CalendarEvent } from "@/components/common/InteractiveCalendar"

interface UpcomingEventHighlightProps {
  event: CalendarEvent
  rsvpCount: number
  reactionsCount: number
  commentsCount: number
}

export default function UpcomingEventHighlight({
  event,
  rsvpCount,
  reactionsCount,
  commentsCount,
}: UpcomingEventHighlightProps) {
  return (
    <Card className="rounded-lg bg-coral/70 p-3 overflow-hidden border-0 shadow-none">
      {/* Image + Stats row */}
      <div className="flex gap-3">
        <div className="flex-1 rounded-lg bg-white/20 p-1">
          <EventCard event={event} showAddToCalendar={false} />
        </div>

        {/* Stacked stats */}
        <div className="flex flex-col gap-2 w-36 shrink-0 rounded-lg bg-coral/40 p-1">
          <div className="flex-1 rounded-lg bg-red-700/80 flex items-center gap-3 px-3 py-2 text-white">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
              <Check className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium">RSVPs</p>
              <span className="text-2xl font-bold leading-none">{rsvpCount}</span>
            </div>
          </div>
          <div className="flex-1 rounded-lg bg-red-800/80 flex items-center gap-3 px-3 py-2 text-white">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/25">
              <Heart className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium">Reactions</p>
              <span className="text-2xl font-bold leading-none">{reactionsCount}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 w-36 shrink-0">
            <Card className="flex-1 rounded-lg bg-red-700/80 border-0 shadow-none">
              <CardContent className="flex items-center gap-3 px-3 py-2 text-white">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <Check className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-medium">RSVPs</p>
                  <span className="text-2xl font-bold leading-none">{rsvpCount}</span>
                </div>
              </CardContent>
            </Card>
            <Card className="flex-1 rounded-lg bg-red-800/80 border-0 shadow-none">
              <CardContent className="flex items-center gap-3 px-3 py-2 text-white">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/25">
                  <Heart className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-medium">Reactions</p>
                  <span className="text-2xl font-bold leading-none">{reactionsCount}</span>
                </div>
              </CardContent>
            </Card>
            <Card className="flex-1 rounded-lg bg-red-600/80 border-0 shadow-none">
              <CardContent className="flex items-center gap-3 px-3 py-2 text-white">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
                  <MessageCircle className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-medium">Comments</p>
                  <span className="text-2xl font-bold leading-none">{commentsCount}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
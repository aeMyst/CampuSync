import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CalendarDays, MapPin } from "lucide-react"

export type UpcomingEventPreview = {
  id: string
  title: string
  date: string
  location: string | null
}

interface UpcomingEventsScrollProps {
  events?: UpcomingEventPreview[]
}

const MOCK_EVENTS: UpcomingEventPreview[] = [
  {
    id: "mock-ev-1",
    title: "Oshawott Meet and Greet",
    date: "Feb 27",
    location: "ENG 123",
  },
  {
    id: "mock-ev-2",
    title: "Pokemon Trading Night",
    date: "Mar 4",
    location: "Student Union Hall B",
  },
  {
    id: "mock-ev-3",
    title: "Shiny Hunt Watch Party",
    date: "Mar 9",
    location: null,
  },
  {
    id: "mock-ev-4",
    title: "Gym Leader Challenge",
    date: "Mar 14",
    location: "Quad Stage",
  },
  {
    id: "mock-ev-5",
    title: "Regional Dex Sprint",
    date: "Mar 21",
    location: "LIB 201",
  },
]

export default function UpcomingEventsScroll({
  events = MOCK_EVENTS,
}: UpcomingEventsScrollProps) {
  const isEmpty = events.length === 0

  return (
    <Card className="h-full w-full gap-0 overflow-hidden rounded-xl border-2 border-university-accent/30 bg-white py-0 shadow-sm">
      <CardHeader className="flex flex-row items-center gap-2 space-y-0 px-4 pb-1 pt-3">
        <CalendarDays className="h-5 w-5 shrink-0 text-university-accent" aria-hidden />
        <CardTitle className="text-base font-semibold text-gray-900">Upcoming Events</CardTitle>
      </CardHeader>
      <CardContent className="px-4 pb-3 pt-0">
        {isEmpty ? (
          <p className="py-4 text-center text-sm text-gray-400">No upcoming events</p>
        ) : (
          <div className="flex flex-nowrap gap-3 overflow-x-auto pb-1">
            {events.map((event) => (
              <div
                key={event.id}
                className="min-w-[190px] shrink-0 rounded-xl border border-university-accent/20 bg-university-accent/10 p-4"
              >
                <p className="truncate text-sm font-semibold text-gray-900">{event.title}</p>
                <p className="mt-1.5 text-xs font-medium text-university-accent">{event.date}</p>
                {event.location ? (
                  <p className="mt-1 flex min-w-0 items-center gap-1 text-xs text-gray-500">
                    <MapPin className="h-3 w-3 shrink-0 text-university-accent/70" aria-hidden />
                    <span className="min-w-0 truncate">{event.location}</span>
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

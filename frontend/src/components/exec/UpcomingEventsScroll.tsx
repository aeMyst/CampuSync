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
  onEventClick?: (id: string) => void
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
  onEventClick,
}: UpcomingEventsScrollProps) {
  return (
    <Card className="group/upcoming h-full w-full gap-0 rounded-xl border-2 border-university-accent/30 bg-white py-0 shadow-sm transition-shadow duration-300 motion-safe:hover:shadow-lg motion-safe:hover:shadow-university-accent/10">
      <CardHeader className="flex flex-row items-center gap-2 space-y-0 px-4 pb-1 pt-3">
        <CalendarDays
          className="h-6 w-6 shrink-0 text-university-accent transition-transform duration-300 ease-out motion-safe:group-hover/upcoming:scale-110 motion-safe:group-hover/upcoming:rotate-3"
          aria-hidden
        />
        <CardTitle className="text-lg font-semibold text-gray-900">Upcoming Events</CardTitle>
      </CardHeader>
      <CardContent className="overflow-visible px-4 pb-3 pt-0">
        {events.length === 0 ? (
          <p className="py-4 text-center text-base text-gray-400">No upcoming events</p>
        ) : (
          <div className="-mx-1 flex snap-x snap-mandatory flex-nowrap gap-3 overflow-x-auto overflow-y-visible scroll-smooth px-1 py-2 [scrollbar-width:thin] motion-safe:[&::-webkit-scrollbar]:h-1.5 motion-safe:[&::-webkit-scrollbar-thumb]:rounded-full motion-safe:[&::-webkit-scrollbar-thumb]:bg-university-accent/35">
            {events.map((event, index) => (
              <button
                key={event.id}
                type="button"
                style={{ animationDelay: `${index * 55}ms` }}
                onClick={() => onEventClick?.(event.id)}
                className="min-w-[200px] shrink-0 snap-start rounded-xl border border-university-accent/20 bg-university-accent/10 p-4 text-left transition-all duration-300 ease-out motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-2 motion-safe:fill-mode-both motion-safe:duration-500 motion-safe:hover:-translate-y-1 motion-safe:hover:border-university-accent/45 motion-safe:hover:bg-university-accent/[0.16] motion-safe:hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-university-accent/30 focus-visible:ring-offset-2 active:bg-university-accent/15"
              >
                <p className="truncate text-base font-semibold text-gray-900">{event.title}</p>
                <p className="mt-1.5 text-sm font-medium text-university-accent">{event.date}</p>
                {event.location ? (
                  <p className="mt-1 flex min-w-0 items-center gap-1 text-sm text-gray-500">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-university-accent/70" aria-hidden />
                    <span className="min-w-0 truncate">{event.location}</span>
                  </p>
                ) : null}
              </button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

import EventCard from "@/components/common/EventCard"
import type { CalendarEvent } from "@/components/common/InteractiveCalendar"

interface EventsSidebarProps {
  events: CalendarEvent[]
  onAddToCalendar?: (event: CalendarEvent) => void
  onEventClick?: (event: CalendarEvent) => void
}

export default function EventsSidebar({
  events,
  onAddToCalendar,
  onEventClick,
}: EventsSidebarProps) {
  const handleEventClick = (event: CalendarEvent) => {
    console.log("Event card clicked:", event)
    onEventClick?.(event)
  }

  return (
    <div className="rounded-lg border-2 border-coral bg-white p-4 space-y-4">
      <h3 className="text-sm font-bold text-gray-900">Upcoming</h3>
      <div className="space-y-3 max-h-96 overflow-y-auto">
        {events.map((event) => (
          <EventCard
            key={event.id}
            event={event}
            onAddToCalendar={onAddToCalendar}
            onClick={() => handleEventClick(event)}
          />
        ))}
      </div>
    </div>
  )
}
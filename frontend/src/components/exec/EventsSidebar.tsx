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
  return (
    <div className="rounded-lg border-2 border-coral bg-white p-4 space-y-4">
      <h3 className="text-sm font-bold text-gray-900">Upcoming</h3>
    </div>
  )
}
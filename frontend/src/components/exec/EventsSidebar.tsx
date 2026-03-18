import type { CalendarEvent } from "@/components/common/InteractiveCalendar"

interface EventsSidebarProps {
  events: CalendarEvent[]
  onAddToCalendar?: (event: CalendarEvent) => void
  onEventClick?: (event: CalendarEvent) => void
}
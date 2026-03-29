import { ChevronRight, ListFilter } from "lucide-react";
import EventCard from "@/components/common/calendar/EventCard";
import type { CalendarEvent } from "@/components/common/calendar/InteractiveCalendar";

interface EventsSidebarProps {
  events: CalendarEvent[];
  onAddToCalendar?: (event: CalendarEvent) => void;
  onEventClick?: (event: CalendarEvent) => void;
  onViewAll?: () => void;
}

export default function EventsSidebar({
  events,
  onAddToCalendar,
  onEventClick,
  onViewAll,
}: EventsSidebarProps) {
  const handleEventClick = (event: CalendarEvent) => {
    console.log("Event card clicked:", event);
    onEventClick?.(event);
  };

  return (
    <div className="rounded-lg border-2 border-coral bg-white p-4 space-y-4 flex flex-col">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-gray-900">Upcoming</h3>
        <button className="text-gray-400 hover:text-coral transition-colors">
          <ListFilter className="h-4 w-4" />
        </button>
      </div>
      <div className="space-y-3 max-h-96 overflow-y-auto flex-1">
        {events.length > 0 ? (
          events.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              onAddToCalendar={onAddToCalendar}
              onClick={() => handleEventClick(event)}
            />
          ))
        ) : (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-gray-500">No upcoming events</p>
            <p className="text-xs text-gray-400 mt-1">
              Events will appear here soon
            </p>
          </div>
        )}
      </div>
      <button
        onClick={onViewAll}
        className="mt-2 flex items-center justify-center gap-1 rounded-md border border-coral/30 bg-coral/5 px-3 py-2 text-sm font-medium text-coral hover:bg-coral/10 transition-colors"
      >
        View All Events
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

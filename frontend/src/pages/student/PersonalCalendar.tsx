import { useState } from "react";
import type { View } from "react-big-calendar";
import InteractiveCalendar, {
  type CalendarEvent,
} from "@/components/common/InteractiveCalendar";
import EventCard from "@/components/common/EventCard";

// TODO: replace with real user events from backend
const initialPersonalEvents: CalendarEvent[] = [];

function PersonalCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<View>("month");
  const [personalEvents, setPersonalEvents] = useState<CalendarEvent[]>(
    initialPersonalEvents,
  );
  const [selectedCalendarEvent, setSelectedCalendarEvent] =
    useState<CalendarEvent | null>(null);

  // Retrieve events for the day
  const eventsForDay = personalEvents.filter(
    (e) => e.start.toDateString() === selectedDate.toString(),
  );

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedCalendarEvent(event);
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Calendar</h1>
      </div>

      <div className="flex gap-6">
        <div className="flex-1">
          <div className="mb-2 flex items-center gap-2">
            <button
              onClick={() => setView("month")}
              className={`px-3 py-1 rounded ${view === "month" ? "bg-university-accent text-white" : "bg-white"}`}
            >
              Month
            </button>
            <button
              onClick={() => setView("week")}
              className={`px-3 py-1 rounded ${view === "week" ? "bg-university-accent text-white" : "bg-white"}`}
            >
              Week
            </button>
          </div>

          <InteractiveCalendar
            value={selectedDate}
            onChange={setSelectedDate}
            markedDates={personalEvents.map((e) => e.start)}
            events={personalEvents}
            onSelectEvent={handleSelectEvent}
            view={view}
            onViewChange={setView}
          />

          {/* Event detail popup */}
          {selectedCalendarEvent && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-96 shadow-lg">
                <h2 className="text-lg font-bold mb-2">
                  {selectedCalendarEvent.title}
                </h2>
                <p className="text-sm text-gray-600">
                  {selectedCalendarEvent.start.toLocaleString()} -{" "}
                  {selectedCalendarEvent.end.toLocaleString()}
                </p>
                {selectedCalendarEvent.desc && (
                  <p className="mt-2 text-sm">{selectedCalendarEvent.desc}</p>
                )}
              </div>
            </div>
          )}

          {/* Day detail panel */}
          <div className="mt-4 bg-white rounded-lg p-4 shadow-md">
            {eventsForDay.length === 0 ? (
              <p className="text-gray-500">No events for this day</p>
            ) : (
              <>
                <h3 className="font-semibold mb-2">
                  {eventsForDay.length} Event
                  {eventsForDay.length > 1 ? "s" : ""}
                </h3>
                <ul className="space-y-2">
                  {eventsForDay.map((e) => (
                    <li key={e.id} className="flex justify-between">
                      <span className="text-sm font-medium text-university-accent">
                        {e.start.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                      <span className="text-sm flex-1 ml-2">{e.title}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        {/* Side list */}
        <div className="w-64 space-y-4">
          <h2 className="font-semibold">My Events</h2>
          {personalEvents.length === 0 ? (
            <p className="text-sm text-gray-500">
              No events yet. Add one above.
            </p>
          ) : (
            personalEvents.map((e) => (
              <EventCard
                key={e.id}
                event={e}
                onAddToCalendar={() => {}} // not needed on personal calendar
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default PersonalCalendar;

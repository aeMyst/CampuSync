import { useState } from "react";
import type { View } from "react-big-calendar";
import InteractiveCalendar, {
  type CalendarEvent,
} from "@/components/common/InteractiveCalendar";

interface EventItem {
  id: string;
  title: string;
  date: Date;
  start: string;
  end: string;
  club: string;
  type: string;
}

// mock events on the right side(probably change lol)
const mockEvents: EventItem[] = [
  {
    id: "e1",
    title: "Mudkip Networking Event",
    date: new Date(2026, 3, 9),
    start: "17:00",
    end: "19:00",
    club: "CPSC",
    type: "Networking",
  },
  {
    id: "e2",
    title: "Oshawott Meet + Greet",
    date: new Date(2026, 3, 9),
    start: "12:00",
    end: "13:00",
    club: "CHEM",
    type: "Workshop",
  },
];

// mock data for tabs across the calendar
const sampleEvents: CalendarEvent[] = [
  {
    id: "1",
    title: "Club Meeting",
    start: new Date(2026, 2, 15, 10, 0), // March 15, 2026 at 10:00 AM
    end: new Date(2026, 2, 15, 11, 30), // 1.5 hours duration
    desc: "Monthly club meeting",
  },
  {
    id: "2",
    title: "Assignment Deadline",
    start: new Date(2026, 2, 20, 23, 59), // March 20, 2026 23:59
    end: new Date(2026, 2, 20, 23, 59),
    desc: "Submit final project",
  },
  {
    id: "3",
    title: "Study Session",
    start: new Date(2026, 2, 20, 14, 0), // March 20, 2026 at 2:00 PM
    end: new Date(2026, 2, 20, 16, 0), // 2 hours duration
    desc: "Group study for finals",
  },
  {
    id: "4",
    title: "Career Fair",
    start: new Date(2026, 2, 25, 9, 0), // March 25, 2026 at 9:00 AM
    end: new Date(2026, 2, 25, 17, 0), // All day event
    desc: "University career fair",
  },
];

function GlobalCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  // Used to switch calendar mode
  const [view, setView] = useState<View>("month");

  const eventsForDay = mockEvents.filter(
    (e) => e.date.toDateString() === selectedDate.toDateString(),
  );

  const [selectedCalendarEvent, setSelectedCalendarEvent] =
    useState<CalendarEvent | null>(null);

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedCalendarEvent(event);
  };

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Global Calendar</h1>
      <div className="flex gap-6">
        <div className="flex-1">
          <div className="mb-2 flex items-center gap-2">
            <button
              onClick={() => setView("month")}
              className={`px-3 py-1 rounded ${
                view === "month" ? "bg-coral text-white" : "bg-white"
              }`}
            >
              Month
            </button>
            <button
              onClick={() => setView("week")}
              className={`px-3 py-1 rounded ${
                view === "week" ? "bg-coral text-white" : "bg-white"
              }`}
            >
              Week
            </button>
          </div>

          {/* Calendar used from react-big-calendar: https://www.npmjs.com/package/@types/react-big-calendar  */}
          <InteractiveCalendar
            value={selectedDate}
            onChange={setSelectedDate}
            markedDates={mockEvents.map((e) => e.date)}
            events={sampleEvents}
            onSelectEvent={handleSelectEvent}
            view={view}
            onViewChange={setView}
          />

          {/* pop up appears when event is selected */}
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

                <button
                  onClick={() => setSelectedCalendarEvent(null)}
                  className="mt-4 px-3 py-1 bg-red-400 text-black rounded"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* day detail panel below calendar */}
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
                      <span className="text-sm font-medium text-coral">
                        {e.start}
                      </span>
                      <span className="text-sm flex-1 ml-2">{e.title}</span>
                      <span className="text-xs text-gray-400">{e.club}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
        {/* Side list of events on the right */}
        <div className="w-64 space-y-4">
          <h2 className="font-semibold">Events</h2>
          {mockEvents.map((e) => (
            <div
              key={e.id}
              className="bg-white rounded-lg p-3 shadow-sm hover:shadow-md cursor-pointer"
            >
              <div className="text-sm font-bold text-coral">{e.title}</div>
              <div className="text-xs text-gray-500">
                {e.date.toLocaleDateString(undefined, {
                  month: "short",
                  day: "numeric",
                })}{" "}
                · {e.start} - {e.end}
              </div>
              <button className="mt-2 px-2 py-1 bg-red-400 text-white text-xs rounded">
                Add to calendar
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default GlobalCalendar;

import { useState } from "react";
import type { View } from "react-big-calendar";
import InteractiveCalendar, {
  type CalendarEvent,
} from "@/components/common/calendar/InteractiveCalendar";
import EventCard from "@/components/common/calendar/EventCard";
import { usePersonalCalendar } from "@/context/PersonalCalendarContext";
import { findOverlappingEvents } from "@/utils/calendarUtils";
import CalendarFilter, {
  type FilterTag,
} from "@/components/common/calendar/CalendarFilter";

// mock data for tabs across the calendar
// !! sampleEvents is used inside filteredEvents, be careful when changing this
const sampleEvents: CalendarEvent[] = [
  {
    id: "1",
    title: "Club Meeting",
    start: new Date(2026, 2, 15, 10, 0), // March 15, 2026 at 10:00 AM
    end: new Date(2026, 2, 15, 11, 30), // 1.5 hours duration
    desc: "Monthly club meeting",
    type: "Social",
  },
  {
    id: "2",
    title: "Assignment Deadline",
    start: new Date(2026, 2, 20, 23, 59), // March 20, 2026 23:59
    end: new Date(2026, 2, 20, 23, 59),
    desc: "Submit final project",
    type: "Workshops",
  },
  {
    id: "3",
    title: "Study Session",
    start: new Date(2026, 2, 20, 14, 0), // March 20, 2026 at 2:00 PM
    end: new Date(2026, 2, 20, 16, 0), // 2 hours duration
    desc: "Group study for finals",
    type: "Workshops",
  },
  {
    id: "4",
    title: "Career Fair",
    start: new Date(2026, 2, 25, 9, 0), // March 25, 2026 at 9:00 AM
    end: new Date(2026, 2, 25, 17, 0), // All day event
    desc: "University career fair",
    type: "Network",
  },
  {
    id: "e1",
    title: "Oshawott Meet + Greet",
    start: new Date(2026, 2, 27, 12, 0),
    end: new Date(2026, 2, 27, 15, 0),
    desc: "Meet and Greet",
    type: "Social",
  },
];

function GlobalCalendar() {
  // selecting specific date
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  // Used to switch calendar mode
  const [view, setView] = useState<View>("month");

  // handle adding events from global calendar to personal
  const { personalEvents, addEvent } = usePersonalCalendar();
  const [conflictEvent, setConflictEvent] = useState<CalendarEvent | null>(
    null,
  );
  // for confimation popup
  const [confirmEvent, setConfirmEvent] = useState<CalendarEvent | null>(null);

  // adds events to the calendar
  const handleAddToCalendar = (event: CalendarEvent) => {
    const overlaps = findOverlappingEvents(event, personalEvents);
    if (overlaps.length > 0) {
      setConflictEvent(event); // show warning
    } else {
      setConfirmEvent(event); // show confirmation first
      addEvent(event);
    }
  };

  const [selectedCalendarEvent, setSelectedCalendarEvent] =
    useState<CalendarEvent | null>(null);

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedCalendarEvent(event);
  };

  // states for filtering
  const [activeFilters, setActiveFilters] = useState<FilterTag[]>([]);

  // use this to show events
  // if no filiters selcted just direct to the default list of events
  // !! When integrating to backend double check this
  const filteredEvents =
    activeFilters.length === 0
      ? sampleEvents
      : sampleEvents.filter(
          (e) => e.type && activeFilters.includes(e.type as FilterTag),
        );

  const eventsForDay = filteredEvents.filter(
    (e) => e.start.toDateString() === selectedDate.toDateString(),
  );

  return (
    <div className="p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Global Calendar</h1>
      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          {/* Calendar used from react-big-calendar: https://www.npmjs.com/package/@types/react-big-calendar  */}
          <InteractiveCalendar
            value={selectedDate}
            onChange={setSelectedDate}
            markedDates={filteredEvents.map((e) => e.start)}
            events={filteredEvents}
            onSelectEvent={handleSelectEvent}
            view={view}
            onViewChange={setView}
          />

          {/* pop up appears when event is selected */}
          {/* TODO take to event post w details? */}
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
                  className="mt-4 px-3 py-1 bg-university-accent text-white rounded cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Schedule Conflict Popup */}
          {conflictEvent && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-96 shadow-lg space-y-3">
                <h2 className="text-lg font-bold text-red-500">
                  Scheduling Conflict
                </h2>
                <p className="text-sm text-gray-600">
                  <span className="font-medium">{conflictEvent.title}</span>{" "}
                  overlaps with existing events on your calendar.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setConflictEvent(null)}
                    className="flex-1 py-2 bg-gray-100 text-sm rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      addEvent(conflictEvent);
                      setConflictEvent(null);
                    }}
                    className="flex-1 py-2 bg-red-400 text-white text-sm rounded-lg cursor-pointer"
                  >
                    Add Anyway
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Confirmation when adding event */}
          {confirmEvent && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-96 shadow-lg space-y-3">
                <h2 className="text-lg font-bold">Add to My Calendar?</h2>
                <p className="text-sm text-gray-600">
                  Add <span className="font-medium">{confirmEvent.title}</span>{" "}
                  to your personal calendar?
                </p>
                <p className="text-xs text-gray-400">
                  {confirmEvent.start.toLocaleDateString(undefined, {
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })}
                  {" · "}
                  {confirmEvent.start.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  {" – "}
                  {confirmEvent.end.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setConfirmEvent(null)}
                    className="flex-1 py-2 bg-gray-100 text-sm rounded-lg cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      addEvent(confirmEvent);
                      setConfirmEvent(null);
                    }}
                    className="flex-1 py-2 bg-university-accent text-white text-sm rounded-lg cursor-pointer"
                  >
                    Add
                  </button>
                </div>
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
        {/* Side list of events on the right */}
        <div className="w-full lg:w-64 space-y-4">
          <CalendarFilter
            selected={activeFilters}
            onChange={setActiveFilters}
          ></CalendarFilter>
          {/* If filter is selected, only show filtered ones on calendar  */}
          <h2 className="font-semibold">
            Events{" "}
            {activeFilters.length > 0 && (
              <span className="text-xs text-gray-400 font-normal">
                ({filteredEvents.length} shown)
              </span>
            )}
          </h2>

          {/* event cards: grid on mobile, stack on desktop */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
            {filteredEvents.map((e) => (
              <EventCard
                key={e.id}
                event={e}
                onAddToCalendar={handleAddToCalendar}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GlobalCalendar;

import { useState, useMemo } from "react";
import type { View } from "react-big-calendar";
import InteractiveCalendar, {
  type CalendarEvent,
} from "@/components/common/calendar/InteractiveCalendar";
import { useGlobalCalendarEvents } from "@/hooks/calendar/useGlobalCalendarEvents";
import { useCalendarEvents } from "@/hooks/calendar/useCalendarEvents";
import { useCreateEvent } from "@/hooks/calendar/useCalendarMutations";
import { useUserMemberships } from "@/hooks/user/useUserMemberships";
import { findOverlappingEvents } from "@/utils/calendarUtils";
import type { CreateEventRequest } from "@/types/calendar";

type GlobalEvent = CalendarEvent & {
  content: string;
  ownerType: string;
  ownerId: string;
  ownerName: string;
  location: string | null;
};

const COLOR_MEMBER     = "#39FF14"; // if user is apart of the club, display neon green
const COLOR_NON_MEMBER = "#FFD700"; // else, neon yellow

function GlobalCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<View>("month");
  const [selectedEvent, setSelectedEvent] = useState<GlobalEvent | null>(null);
  const [conflictEvent, setConflictEvent] = useState<GlobalEvent | null>(null);
  const [confirmEvent, setConfirmEvent] = useState<GlobalEvent | null>(null);

  const { data: globalEvents = [], isLoading, isError } = useGlobalCalendarEvents();
  const { data: personalEvents = [] } = useCalendarEvents();
  const { data: memberships } = useUserMemberships();
  const createEvent = useCreateEvent();

  const myClubIds = useMemo(
    () => new Set((memberships?.clubMemberships ?? []).map((c) => c.clubId)),
    [memberships],
  );

  const coloredEvents = useMemo(
    () =>
      globalEvents.map((e) => ({
        ...e,
        color: myClubIds.has((e as GlobalEvent).ownerId)
          ? COLOR_MEMBER
          : COLOR_NON_MEMBER,
      })),
    [globalEvents, myClubIds],
  );

  const eventsForDay = coloredEvents.filter(
    (e) => e.start.toDateString() === selectedDate.toDateString(),
  );

  const upcomingEvents = coloredEvents
    .filter((e) => e.start >= new Date())
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  const handleSelectEvent = (event: CalendarEvent) => {
    const full = coloredEvents.find((e) => e.id === event.id);
    setSelectedEvent((full ?? event) as GlobalEvent);
  };

  const handleAddToCalendar = (event: GlobalEvent) => {
    const overlaps = findOverlappingEvents(event, personalEvents);
    if (overlaps.length > 0) {
      setSelectedEvent(null);
      setConflictEvent(event);
    } else {
      setSelectedEvent(null);
      setConfirmEvent(event);
    }
  };

  const commitAddToCalendar = (event: GlobalEvent) => {
    const request: CreateEventRequest = {
      title: event.title,
      description: event.content,
      location: event.location ?? undefined,
      startAt: event.start.toISOString(),
      endAt: event.end.toISOString(),
      isRecurring: false,
    };
    createEvent.mutate(request);
    setConflictEvent(null);
    setConfirmEvent(null);
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Global Calendar</h1>
        {isLoading && (
          <span className="text-sm text-gray-400 animate-pulse">Loading events…</span>
        )}
        {isError && (
          <span className="text-sm text-red-400">Failed to load events. Please refresh.</span>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 text-xs text-gray-500">
        <div className="flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-full inline-block"
            style={{ backgroundColor: COLOR_MEMBER }}
          />
          Your clubs
        </div>
        <div className="flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-full inline-block"
            style={{ backgroundColor: COLOR_NON_MEMBER }}
          />
          Other clubs & SUs
        </div>
      </div>

      {/* Event detail popup */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold">{selectedEvent.title}</h2>
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
                {selectedEvent.ownerName}
              </span>
            </div>
            <p className="text-sm text-gray-600">
              {selectedEvent.start.toLocaleString()} – {selectedEvent.end.toLocaleString()}
            </p>
            <p className="text-sm text-gray-500 flex items-center gap-1">
              <span>📍</span>
              <span>{selectedEvent.location ?? "Unknown"}</span>
            </p>
            {selectedEvent.content && (
              <p className="text-sm text-gray-500">{selectedEvent.content}</p>
            )}
            <div className="flex gap-2 pt-1">
              <button
                onClick={() => setSelectedEvent(null)}
                className="flex-1 py-2 bg-gray-100 text-sm rounded-lg cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => handleAddToCalendar(selectedEvent)}
                disabled={createEvent.isPending}
                className="flex-1 py-2 bg-university-accent text-white text-sm rounded-lg cursor-pointer disabled:opacity-60"
              >
                Add to My Calendar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scheduling conflict popup */}
      {conflictEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg space-y-3">
            <h2 className="text-lg font-bold text-red-500">⚠ Scheduling Conflict</h2>
            <p className="text-sm text-gray-600">
              <span className="font-medium">{conflictEvent.title}</span> overlaps
              with an existing event on your calendar.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConflictEvent(null)}
                className="flex-1 py-2 bg-gray-100 text-sm rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => commitAddToCalendar(conflictEvent)}
                disabled={createEvent.isPending}
                className="flex-1 py-2 bg-red-400 text-white text-sm rounded-lg cursor-pointer disabled:opacity-60"
              >
                Add Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation popup */}
      {confirmEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg space-y-3">
            <h2 className="text-lg font-bold">Add to My Calendar?</h2>
            <p className="text-sm text-gray-600">
              Add <span className="font-medium">{confirmEvent.title}</span> to
              your personal calendar?
            </p>
            <p className="text-xs text-gray-400 flex items-center gap-1">
              <span>🏛</span>
              <span>{confirmEvent.ownerName}</span>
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
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <span>📍</span>
              <span>{confirmEvent.location ?? "Unknown"}</span>
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirmEvent(null)}
                className="flex-1 py-2 bg-gray-100 text-sm rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => commitAddToCalendar(confirmEvent)}
                disabled={createEvent.isPending}
                className="flex-1 py-2 bg-university-accent text-white text-sm rounded-lg cursor-pointer disabled:opacity-60"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Calendar */}
        <div className="flex-1">
          <InteractiveCalendar
            value={selectedDate}
            onChange={setSelectedDate}
            markedDates={coloredEvents.map((e) => e.start)}
            events={coloredEvents}
            onSelectEvent={handleSelectEvent}
            view={view}
            onViewChange={setView}
          />

          {/* Day detail panel */}
          <div className="mt-4 bg-white rounded-lg p-4 shadow-md">
            {eventsForDay.length === 0 ? (
              <p className="text-gray-500">No events for this day</p>
            ) : (
              <>
                <h3 className="font-semibold mb-2">
                  {eventsForDay.length} Event{eventsForDay.length > 1 ? "s" : ""}
                </h3>
                <ul className="space-y-2">
                  {eventsForDay.map((e) => (
                    <li
                      key={e.id}
                      className="flex justify-between cursor-pointer hover:opacity-80"
                      onClick={() => setSelectedEvent(e as GlobalEvent)}
                    >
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

        {/* Sidebar — upcoming global events */}
        <div className="w-full lg:w-72 lg:flex-shrink-0 flex flex-col">
          <h2 className="font-semibold mb-3">Upcoming Events</h2>
          {isLoading ? (
            <p className="text-sm text-gray-400 animate-pulse">Loading…</p>
          ) : upcomingEvents.length === 0 ? (
            <p className="text-sm text-gray-500">No upcoming events.</p>
          ) : (
            <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
              <div className="overflow-y-auto max-h-[600px] p-3 space-y-3">
                {upcomingEvents.map((e) => (
                  <div
                    key={e.id}
                    className="p-3 cursor-pointer hover:bg-gray-50 transition-colors border-l-4 rounded-lg border border-gray-100 shadow-sm"
                    style={{ borderLeftColor: e.color ?? COLOR_NON_MEMBER }}
                    onClick={() => setSelectedEvent(e as GlobalEvent)}
                  >
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-semibold text-gray-800 leading-tight">
                        {e.title}
                      </p>
                      <span className="text-xs text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded-full whitespace-nowrap flex-shrink-0">
                        {(e as GlobalEvent).ownerName}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mb-1">
                      {e.start.toLocaleDateString(undefined, {
                        weekday: "short",
                        month: "short",
                        day: "numeric",
                      })}
                      {" · "}
                      {e.start.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                      {" – "}
                      {e.end.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                    <p className="text-xs text-gray-500 mb-1 flex items-center gap-1">
                      <span>📍</span>
                      <span>{(e as GlobalEvent).location ?? "Unknown"}</span>
                    </p>
                    {(e as GlobalEvent).content && (
                      <p className="text-xs text-gray-400 whitespace-normal break-words">
                        {(e as GlobalEvent).content}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GlobalCalendar;
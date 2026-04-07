import { useState, useMemo } from "react";
import { X } from "lucide-react";
import type { View } from "react-big-calendar";
import InteractiveCalendar, {
  type CalendarEvent,
} from "@/components/common/calendar/InteractiveCalendar";
import EventCard from "@/components/common/calendar/EventCard";
import { useGlobalCalendarEvents } from "@/hooks/calendar/useGlobalCalendarEvents";
import type { GlobalCalendarEventExtended } from "@/hooks/calendar/useGlobalCalendarEvents";
import { useGlobalHolidays } from "@/hooks/calendar/useGlobalHolidays";
import { useCalendarEvents } from "@/hooks/calendar/useCalendarEvents";
import { useCreateEvent } from "@/hooks/calendar/useCalendarMutations";
import { useUserMemberships } from "@/hooks/user/useUserMemberships";
import { findOverlappingEvents } from "@/utils/calendarUtils";
import type { CreateEventRequest } from "@/types/calendar";
import PostModal from "@/components/common/post/PostModal";
import "@/components/common/calendar/fade.css";

type GlobalEvent = GlobalCalendarEventExtended & {
  content: string;
  ownerType: string;
  ownerId: string;
  ownerName: string;
  rawLocation: string | null;
};

const COLOR_MEMBER = "#7fb685"; // --color-mint
const COLOR_NON_MEMBER = "#f2c57c"; // --color-sand
const COLOR_HOLIDAY = "#ef4444"; // red-500 (matches event preset palette)

function isAlreadyInPersonal(
  event: GlobalEvent,
  personalEvents: CalendarEvent[],
  myClubIds: Set<string>,
): boolean {
  if (myClubIds.has(event.ownerId)) return true;
  return personalEvents.some(
    (p) =>
      p.title === event.title &&
      Math.abs(p.start.getTime() - event.start.getTime()) < 60_000,
  );
}

function GlobalCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<View>("month");
  const [selectedEvent, setSelectedEvent] = useState<GlobalEvent | null>(null);
  const [conflictEvent, setConflictEvent] = useState<GlobalEvent | null>(null);
  const [confirmEvent, setConfirmEvent] = useState<GlobalEvent | null>(null);
  const [postModalId, setPostModalId] = useState<string | null>(null);
  const [postModalOwnerName, setPostModalOwnerName] = useState<
    string | undefined
  >(undefined);

  const {
    data: globalEvents = [],
    isLoading,
    isError,
  } = useGlobalCalendarEvents();
  const { data: holidayEvents = [] } = useGlobalHolidays();
  const { data: personalEvents = [] } = useCalendarEvents();
  const { data: memberships } = useUserMemberships();
  const createEvent = useCreateEvent();

  const myClubIds = useMemo(
    () => new Set((memberships?.clubMemberships ?? []).map((c) => c.clubId)),
    [memberships],
  );

  const coloredEvents = useMemo(
    () => [
      ...globalEvents.map((e) => ({
        ...e,
        color: myClubIds.has((e as GlobalCalendarEventExtended).ownerId)
          ? COLOR_MEMBER
          : COLOR_NON_MEMBER,
      })),
      // Holidays are appended after club events; they carry their own color and
      // isHoliday flag, so they don't need the membership color logic above.
      ...holidayEvents,
    ],
    [globalEvents, holidayEvents, myClubIds],
  );

  const eventsForDay = coloredEvents.filter(
    (e) => e.start.toDateString() === selectedDate.toDateString(),
  );

  const now = new Date();
  const upcomingEvents = coloredEvents
    .filter((e) => e.start >= now)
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
      location: event.rawLocation ?? undefined,
      startAt: event.start.toISOString(),
      endAt: event.end.toISOString(),
      isRecurring: false,
    };
    createEvent.mutate(request);
    setConflictEvent(null);
    setConfirmEvent(null);
  };

  const handleSeePost = (event: GlobalEvent) => {
    setSelectedEvent(null);
    setPostModalId(String(event.postId));
    setPostModalOwnerName(event.ownerName);
  };

  // Derived outside the JSX so the holiday-specific popup branches read clearly.
  const selectedIsHoliday = !!(selectedEvent as { isHoliday?: boolean } | null)
    ?.isHoliday;

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Global Calendar</h1>
        {isLoading && (
          <span className="text-sm text-gray-400 animate-pulse">
            Loading events…
          </span>
        )}
        {isError && (
          <span className="text-sm text-red-400">
            Failed to load events. Please refresh.
          </span>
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
        <div className="flex items-center gap-1.5">
          <span
            className="w-3 h-3 rounded-full inline-block"
            style={{ backgroundColor: COLOR_HOLIDAY }}
          />
          Federal holidays
        </div>
      </div>

      {/* Event detail popup */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1">
                <h2 className="text-lg font-bold">{selectedEvent.title}</h2>
                {selectedIsHoliday ? (
                  <span
                    className="inline-block text-xs font-semibold px-3 py-1 rounded-full text-white"
                    style={{ backgroundColor: "#ef4444" }}
                  >
                    Federal Holiday
                  </span>
                ) : (
                  <span
                    className="inline-block text-xs font-semibold px-3 py-1 rounded-full text-white"
                    style={{
                      backgroundColor: selectedEvent.color ?? "#EF6F6C",
                    }}
                  >
                    {selectedEvent.ownerName}
                  </span>
                )}
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
              >
                <X size={16} className="text-gray-500" />
              </button>
            </div>
            <p className="text-sm text-gray-600">
              {selectedIsHoliday
                ? "All day"
                : `${selectedEvent.start.toLocaleString()} – ${selectedEvent.end.toLocaleString()}`}
            </p>
            {!selectedIsHoliday && (
              <p className="text-sm text-gray-500 flex items-center gap-1">
                <span>📍</span>
                <span>{selectedEvent.rawLocation ?? "Unknown"}</span>
              </p>
            )}
            {!selectedIsHoliday && selectedEvent.content && (
              <p className="text-sm text-gray-500 line-clamp-3">
                {selectedEvent.content}
              </p>
            )}
            {!selectedIsHoliday && (
              <div className="flex flex-col gap-2 pt-1">
                <button
                  onClick={() => handleSeePost(selectedEvent)}
                  className="w-full py-2 bg-university-accent text-white text-sm rounded-lg cursor-pointer hover:bg-university-accent/90"
                >
                  See Post
                </button>
                <div className="flex gap-2">
                  {isAlreadyInPersonal(
                    selectedEvent,
                    personalEvents,
                    myClubIds,
                  ) ? (
                    <div className="flex-1 py-2 bg-gray-100 text-gray-400 text-sm rounded-lg text-center">
                      ✓ Already in calendar
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAddToCalendar(selectedEvent)}
                      disabled={createEvent.isPending}
                      className="flex-1 py-2 bg-gray-800 text-white text-sm rounded-lg cursor-pointer disabled:opacity-60"
                    >
                      Add to Calendar
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Scheduling conflict popup */}
      {conflictEvent && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold text-red-500">
                ⚠ Scheduling Conflict
              </h2>
              <button
                onClick={() => setConflictEvent(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
              >
                <X size={16} className="text-gray-500" />
              </button>
            </div>
            <p className="text-sm text-gray-600">
              <span className="font-medium">{conflictEvent.title}</span>{" "}
              overlaps with an existing event on your calendar.
            </p>
            <div className="flex gap-2">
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
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold">Add to My Calendar?</h2>
              <button
                onClick={() => setConfirmEvent(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
              >
                <X size={16} className="text-gray-500" />
              </button>
            </div>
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
              <span>{confirmEvent.rawLocation ?? "Unknown"}</span>
            </p>
            <div className="flex gap-2">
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
        <div className="flex-1 min-w-0">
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
          <div className="mt-4 rounded-2xl overflow-hidden border-university-accent/20">
            <div className="relative px-4 py-3 flex items-center gap-3 overflow-hidden">
              <div className="absolute inset-0 bg-university-accent/35" />
              <h3 className="relative text-base font-bold text-university-accent">
                {selectedDate.toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </h3>
              <span className="relative text-sm text-university-accent/70 font-medium">
                {eventsForDay.length} Event
                {eventsForDay.length !== 1 ? "s" : ""}
              </span>
            </div>
            {eventsForDay.length === 0 ? (
              <div className="px-4 py-4 bg-white">
                <p className="text-sm text-gray-400">No events for this day.</p>
              </div>
            ) : (
              <ul className="bg-white divide-y divide-gray-50">
                {eventsForDay
                  .sort((a, b) => a.start.getTime() - b.start.getTime())
                  .map((e) => {
                    const ge = e as GlobalCalendarEventExtended;
                    return (
                      <li
                        key={e.id}
                        onClick={() => setSelectedEvent(e as GlobalEvent)}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors"
                      >
                        <div
                          className="flex-shrink-0 w-12 h-7 rounded-md flex items-center justify-center text-white text-xs font-bold"
                          style={{ backgroundColor: e.color ?? "#EF6F6C" }}
                        >
                          {(e as any).isHoliday
                            ? "🍁"
                            : ge.ownerName
                              ? ge.ownerName
                                  .split(" ")
                                  .map((w) => w[0])
                                  .join("")
                                  .toUpperCase()
                                  .slice(0, 4)
                              : e.title.slice(0, 4).toUpperCase()}
                        </div>
                        <span className="flex-1 text-sm font-semibold text-gray-800 truncate">
                          {e.title}
                        </span>
                        <span className="text-sm text-gray-500 flex-shrink-0">
                          {(e as any).isHoliday
                            ? "All day"
                            : `${e.start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })} - ${e.end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`}
                        </span>
                        {!(e as any).isHoliday &&
                          (e as GlobalEvent).rawLocation && (
                            <span className="text-xs text-gray-400 flex-shrink-0 hidden sm:block">
                              {(e as GlobalEvent).rawLocation}
                            </span>
                          )}
                      </li>
                    );
                  })}
              </ul>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-72 lg:flex-shrink-0 flex flex-col">
          <div className="flex flex-col h-64 lg:h-[600px]">
            <div className="flex items-center justify-between mb-2 flex-shrink-0">
              <h2 className="font-semibold">Upcoming Events</h2>
              <span className="text-xs text-gray-400">
                {upcomingEvents.length} event
                {upcomingEvents.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="scroll-fade-container flex-1 min-h-0">
              <div className="h-full overflow-y-auto pr-1">
                {isLoading ? (
                  <p className="text-sm text-gray-400 animate-pulse">
                    Loading…
                  </p>
                ) : upcomingEvents.length === 0 ? (
                  <p className="text-sm text-gray-500">No upcoming events.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                    {upcomingEvents.map((e) => (
                      <EventCard
                        key={e.id}
                        event={e}
                        onClick={() => handleSelectEvent(e)}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <PostModal
        postId={postModalId}
        ownerName={postModalOwnerName}
        onClose={() => {
          setPostModalId(null);
          setPostModalOwnerName(undefined);
        }}
      />
    </div>
  );
}

export default GlobalCalendar;

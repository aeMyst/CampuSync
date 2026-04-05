import { useState, useRef, useMemo } from "react";
import { X } from "lucide-react";
import type { View } from "react-big-calendar";
import InteractiveCalendar, {
  type CalendarEvent,
} from "@/components/common/calendar/InteractiveCalendar";
import EventCard from "@/components/common/calendar/EventCard";
import AddEventForm from "@/components/common/calendar/AddEventForm";
import UploadSchedule from "@/components/common/calendar/UploadSchedule";
import { findOverlappingEvents } from "@/utils/calendarUtils";
import { useCalendarEvents } from "@/hooks/calendar/useCalendarEvents";
import { useGlobalCalendarEvents } from "@/hooks/calendar/useGlobalCalendarEvents";
import type { GlobalCalendarEventExtended } from "@/hooks/calendar/useGlobalCalendarEvents";
import { useUserMemberships } from "@/hooks/user/useUserMemberships";
import {
  useCreateEvent,
  useUpdateEvent,
  useDeleteEvent,
  useDeleteSeries,
} from "@/hooks/calendar/useCalendarMutations";
import type { CreateEventRequest, UpdateEventRequest } from "@/types/calendar";
import PostModal from "@/components/common/post/PostModal";
import "@/components/common/calendar/fade.css";

const COLOR_CLUB_EVENT = "#39FF14";

function buildRrule(recurringType: "Daily" | "Weekly" | "Monthly"): string {
  switch (recurringType) {
    case "Daily":   return "FREQ=DAILY";
    case "Weekly":  return "FREQ=WEEKLY";
    case "Monthly": return "FREQ=MONTHLY";
  }
}

function toCreateRequest(event: CalendarEvent): CreateEventRequest {
  return {
    title: event.title,
    location: event.location,
    description: event.desc,
    startAt: event.start.toISOString(),
    endAt: event.end.toISOString(),
    color: event.color,
    isRecurring: event.recurring ?? false,
    rrule: event.recurring && event.recurringType
      ? buildRrule(event.recurringType)
      : undefined,
  };
}

function toUpdateRequest(event: CalendarEvent): UpdateEventRequest {
  return {
    title: event.title,
    location: event.location,
    description: event.desc,
    startAt: event.start.toISOString(),
    endAt: event.end.toISOString(),
    color: event.color,
  };
}

type EnrichedEvent = CalendarEvent & {
  isClubEvent?: boolean;
  ownerName?: string;
  postId?: string;
};

function PersonalCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<View>("month");
  const [selectedCalendarEvent, setSelectedCalendarEvent] =
    useState<EnrichedEvent | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [pendingEvent, setPendingEvent] = useState<CalendarEvent | null>(null);
  const [overlappingEvents, setOverlappingEvents] = useState<CalendarEvent[]>([]);
  const [sideTab, setSideTab] = useState<"Events" | "Add" | "Upload">("Events");
  const [deleteTarget, setDeleteTarget] = useState<CalendarEvent | null>(null);
  const [postModalId, setPostModalId] = useState<string | null>(null);
  const [postModalOwnerName, setPostModalOwnerName] = useState<string | undefined>(undefined);

  const addFormRef = useRef<HTMLDivElement>(null);

  const { data: personalEvents = [], isLoading, isError } = useCalendarEvents();
  const { data: globalEvents = [] } = useGlobalCalendarEvents();
  const { data: memberships } = useUserMemberships();

  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();
  const deleteSeries = useDeleteSeries();

  const myClubIds = useMemo(
    () => new Set((memberships?.clubMemberships ?? []).map((c) => c.clubId)),
    [memberships],
  );

  const clubEvents = useMemo((): EnrichedEvent[] => {
    return globalEvents
      .filter((e) => myClubIds.has((e as GlobalCalendarEventExtended).ownerId))
      .map((e) => {
        const ge = e as GlobalCalendarEventExtended;
        return {
          id: `club-${ge.id}`,
          title: ge.title,
          desc: ge.content,
          location: ge.rawLocation ?? undefined,
          start: ge.start,
          end: ge.end,
          color: COLOR_CLUB_EVENT,
          isClubEvent: true,
          ownerName: ge.ownerName,
          postId: String(ge.postId),
        } satisfies EnrichedEvent;
      });
  }, [globalEvents, myClubIds]);

  const allEvents = useMemo(
    () => [...personalEvents, ...clubEvents],
    [personalEvents, clubEvents],
  );

  const now = new Date();
  const oneWeekFromNow = new Date();
  oneWeekFromNow.setDate(now.getDate() + 7);

  const upcomingEvents = allEvents
    .filter((e) => e.start >= now && e.start <= oneWeekFromNow)
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  const eventsForDay = allEvents.filter(
    (e) => e.start.toDateString() === selectedDate.toDateString(),
  );

  const handleSelectEvent = (event: CalendarEvent) => {
    const full = allEvents.find((e) => e.id === event.id);
    setSelectedCalendarEvent((full ?? event) as EnrichedEvent);
  };

  const handleEditEvent = (event: CalendarEvent) => {
    setSelectedCalendarEvent(null);
    setEditingEvent(event);
    setSideTab("Add");
    setTimeout(() => {
      addFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
  };

  const handleDeleteEvent = (event: CalendarEvent) => {
    if (event.seriesId) {
      setSelectedCalendarEvent(null);
      setDeleteTarget(event);
    } else {
      deleteEvent.mutate(String(event.id));
      setSelectedCalendarEvent(null);
    }
  };

  const handleConfirmDeleteOne = () => {
    if (!deleteTarget) return;
    deleteEvent.mutate(String(deleteTarget.id));
    setDeleteTarget(null);
  };

  const handleConfirmDeleteSeries = () => {
    if (!deleteTarget) return;
    deleteSeries.mutate(String(deleteTarget.id));
    setDeleteTarget(null);
  };

  const commitEvent = (event: CalendarEvent) => {
    const isExisting = personalEvents.some((e) => e.id === event.id);

    if (isExisting) {
      const original = personalEvents.find((e) => e.id === event.id);
      const wasRecurring = !!original?.seriesId;
      const nowRecurring = event.recurring ?? false;

      if (!wasRecurring && nowRecurring) {
        deleteEvent.mutate(String(event.id), {
          onSuccess: () => {
            createEvent.mutate(toCreateRequest(event));
          },
        });
      } else {
        updateEvent.mutate({ id: String(event.id), body: toUpdateRequest(event) });
      }
    } else {
      createEvent.mutate(toCreateRequest(event));
    }

    setEditingEvent(null);
    setPendingEvent(null);
    setOverlappingEvents([]);
    setSideTab("Events");
  };

  const handleSaveEvent = (event: CalendarEvent) => {
    const overlaps = findOverlappingEvents(event, allEvents);
    if (overlaps.length > 0) {
      setPendingEvent(event);
      setOverlappingEvents(overlaps);
    } else {
      commitEvent(event);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Calendar</h1>
        {isLoading && (
          <span className="text-sm text-gray-400 animate-pulse">Loading events…</span>
        )}
        {isError && (
          <span className="text-sm text-red-400">Failed to load events. Please refresh.</span>
        )}
      </div>

      {/* Overlap warning popup */}
      {pendingEvent && overlappingEvents.length > 0 && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold text-red-500">⚠ Scheduling Conflict</h2>
              <button
                onClick={() => { setPendingEvent(null); setOverlappingEvents([]); }}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
              >
                <X size={16} className="text-gray-500" />
              </button>
            </div>
            <p className="text-sm text-gray-600">
              <span className="font-medium">{pendingEvent.title}</span> overlaps with:
            </p>
            <ul className="space-y-1">
              {overlappingEvents.map((e) => (
                <li
                  key={e.id}
                  className="text-sm px-3 py-2 rounded-lg text-white flex justify-between"
                  style={{ backgroundColor: e.color ?? "#EF6F6C" }}
                >
                  <span>{e.title}</span>
                  <span className="opacity-80">
                    {e.start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                    {" – "}
                    {e.end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-gray-400">
              You can go back and adjust the time, or save anyway.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => commitEvent(pendingEvent)}
                className="flex-1 py-2 bg-red-400 text-white text-sm rounded-lg cursor-pointer"
              >
                Save Anyway
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recurring delete confirmation popup */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-bold text-gray-800">Delete Recurring Event</h2>
              <button
                onClick={() => setDeleteTarget(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
              >
                <X size={16} className="text-gray-500" />
              </button>
            </div>
            <p className="text-sm text-gray-600">
              <span className="font-medium">{deleteTarget.title}</span> is part of a
              recurring series. What would you like to delete?
            </p>
            <div className="flex flex-col gap-2">
              <button
                onClick={handleConfirmDeleteOne}
                disabled={deleteEvent.isPending || deleteSeries.isPending}
                className="w-full py-2 bg-university-accent text-white text-sm rounded-lg cursor-pointer disabled:opacity-60"
              >
                Delete This Event Only
              </button>
              <button
                onClick={handleConfirmDeleteSeries}
                disabled={deleteEvent.isPending || deleteSeries.isPending}
                className="w-full py-2 bg-red-400 text-white text-sm rounded-lg cursor-pointer disabled:opacity-60"
              >
                Delete All Events in Series
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
          <InteractiveCalendar
            value={selectedDate}
            onChange={setSelectedDate}
            markedDates={allEvents.map((e) => e.start)}
            events={allEvents}
            onSelectEvent={handleSelectEvent}
            view={view}
            onViewChange={setView}
          />

          {/* Event detail popup */}
          {selectedCalendarEvent && (
            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
              <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold">{selectedCalendarEvent.title}</h2>
                    {selectedCalendarEvent.isClubEvent && selectedCalendarEvent.ownerName && (
                      <span className="inline-block text-xs font-semibold px-3 py-1 rounded-full text-white bg-green-500">
                        {selectedCalendarEvent.ownerName}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => setSelectedCalendarEvent(null)}
                    className="p-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer flex-shrink-0"
                  >
                    <X size={16} className="text-gray-500" />
                  </button>
                </div>
                <p className="text-sm text-gray-600">
                  {selectedCalendarEvent.start.toLocaleString()} -{" "}
                  {selectedCalendarEvent.end.toLocaleString()}
                </p>
                {selectedCalendarEvent.location && (
                  <p className="mt-1 text-sm text-gray-500">
                    📍 {selectedCalendarEvent.location}
                  </p>
                )}
                {selectedCalendarEvent.desc && (
                  <p className="mt-2 text-sm line-clamp-3">{selectedCalendarEvent.desc}</p>
                )}
                {selectedCalendarEvent.seriesId && (
                  <p className="mt-1 text-xs text-university-accent">↻ Recurring event</p>
                )}
                {selectedCalendarEvent.isClubEvent && (
                  <p className="mt-1 text-xs text-gray-400">
                    This is a club event — it cannot be edited or deleted here.
                  </p>
                )}
                <div className="mt-4 flex flex-col gap-2">
                  {selectedCalendarEvent.isClubEvent && selectedCalendarEvent.postId && (
                    <button
                      onClick={() => {
                        setPostModalId(selectedCalendarEvent.postId!);
                        setPostModalOwnerName(selectedCalendarEvent.ownerName);
                        setSelectedCalendarEvent(null);
                      }}
                      className="w-full py-2 bg-university-accent text-white text-sm rounded-lg cursor-pointer hover:bg-university-accent/90"
                    >
                      See Post
                    </button>
                  )}
                  {!selectedCalendarEvent.isClubEvent && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditEvent(selectedCalendarEvent)}
                        className="flex-1 px-3 py-1 bg-university-accent text-white text-sm rounded cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteEvent(selectedCalendarEvent)}
                        disabled={deleteEvent.isPending || deleteSeries.isPending}
                        className="flex-1 px-3 py-1 bg-red-400 text-white text-sm rounded cursor-pointer disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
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
                  {eventsForDay.length} Event{eventsForDay.length > 1 ? "s" : ""}
                </h3>
                <ul className="space-y-2">
                  {eventsForDay.map((e) => (
                    <li key={e.id} className="flex justify-between">
                      <span className="text-sm font-medium text-university-accent">
                        {e.start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                      </span>
                      <span className="text-sm flex-1 ml-2">{e.title}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="w-full lg:w-72 lg:flex-shrink-0 flex flex-col">
          {/* Tabs */}
          <div className="flex rounded-lg border overflow-hidden text-sm mb-3 flex-shrink-0">
            {(["Events", "Add", "Upload"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  if (tab === "Add") setEditingEvent(null);
                  setSideTab(tab);
                }}
                className={`flex-1 py-1.5 font-medium transition-colors ${
                  sideTab === tab
                    ? "bg-university-accent text-white"
                    : "text-university-accent hover:bg-university-accent/10 cursor-pointer"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Events Tab */}
          {sideTab === "Events" && (
            <div className="flex flex-col h-64 lg:h-[600px]">
              <div className="flex items-center justify-between mb-2 flex-shrink-0">
                <h2 className="font-semibold">Upcoming this Week</h2>
                <span className="text-xs text-gray-400">
                  {upcomingEvents.length} event{upcomingEvents.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="scroll-fade-container flex-1 min-h-0">
                <div className="h-full overflow-y-auto pr-1">
                  {isLoading ? (
                    <p className="text-sm text-gray-400 animate-pulse">Loading…</p>
                  ) : upcomingEvents.length === 0 ? (
                    <p className="text-sm text-gray-500">No events in the next 7 days.</p>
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
          )}

          {/* Add / Edit Form */}
          {sideTab === "Add" && (
            <div ref={addFormRef}>
              <AddEventForm
                key={editingEvent ? String(editingEvent.id) : "new"}
                initialEvent={editingEvent ?? undefined}
                onSave={handleSaveEvent}
                onCancel={() => { setEditingEvent(null); setSideTab("Events"); }}
              />
            </div>
          )}

          {/* ICS Upload */}
          {sideTab === "Upload" && <UploadSchedule />}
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

export default PersonalCalendar;
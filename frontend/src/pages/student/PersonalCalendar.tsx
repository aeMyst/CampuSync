import { useState } from "react";
import type { View } from "react-big-calendar";
import InteractiveCalendar, {
  type CalendarEvent,
} from "@/components/common/calendar/InteractiveCalendar";
import EventCard from "@/components/common/calendar/EventCard";
import AddEventForm from "@/components/common/calendar/AddEventForm";
import { findOverlappingEvents } from "@/utils/calendarUtils";
import { usePersonalCalendar } from "@/context/PersonalCalendarContext";
import UploadSchedule from "@/components/common/calendar/UploadSchedule";

// TODO: replace with real user events from backend
//const initialPersonalEvents: CalendarEvent[] = [];

function PersonalCalendar() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [view, setView] = useState<View>("month");
  const [selectedCalendarEvent, setSelectedCalendarEvent] =
    useState<CalendarEvent | null>(null);
  // Add event form states
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  // handle overlapping events
  const [pendingEvent, setPendingEvent] = useState<CalendarEvent | null>(null);
  const [overlappingEvents, setOverlappingEvents] = useState<CalendarEvent[]>(
    [],
  );

  // for filtering events on side bar to prioritze closest upcoming
  const now = new Date();
  const oneWeekFromNow = new Date();
  oneWeekFromNow.setDate(now.getDate() + 7);

  const { personalEvents, addEvent, updateEvent, deleteEvent } =
    usePersonalCalendar();

  const upcomingEvents = personalEvents
    .filter((e) => e.start >= now && e.start <= oneWeekFromNow)
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  const [sideTab, setSideTab] = useState<"Events" | "Add" | "Upload">("Events");

  // Retrieve events for the day
  const eventsForDay = personalEvents.filter(
    (e) => e.start.toDateString() === selectedDate.toDateString(),
  );

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedCalendarEvent(event);
  };

  const handleDeleteEvent = (id: string | number) => {
    deleteEvent(id);
    setSelectedCalendarEvent(null);
  };

  const handleEditEvent = (event: CalendarEvent) => {
    setSelectedCalendarEvent(null); // close popup
    setEditingEvent(event); // open form (pre-filled) to edit
    setSideTab("Add");
  };
  const commitEvent = (event: CalendarEvent) => {
    const exists = personalEvents.find((e) => e.id === event.id);

    if (exists) {
      updateEvent(event); // editing
    } else {
      addEvent(event); // new
    }
    setEditingEvent(null);
    setPendingEvent(null);
    setOverlappingEvents([]);
    setSideTab("Events");
  };

  // intercepts save — checks for overlaps first
  const handleSaveEvent = (event: CalendarEvent) => {
    const overlaps = findOverlappingEvents(event, personalEvents);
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
      </div>

      {/* Overlap warning popup */}
      {pendingEvent && overlappingEvents.length > 0 && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg space-y-3">
            <h2 className="text-lg font-bold text-red-500">
              ⚠ Scheduling Conflict
            </h2>
            <p className="text-sm text-gray-600">
              <span className="font-medium">{pendingEvent.title}</span> overlaps
              with:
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
                    {e.start.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    {" – "}
                    {e.end.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-gray-400">
              You can go back and adjust the time, or save anyway.
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setPendingEvent(null);
                  setOverlappingEvents([]);
                }}
                className="flex-1 py-2 bg-gray-100 text-sm rounded-lg cursor-pointer"
              >
                Go Back
              </button>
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

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1">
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
              <div className="bg-white rounded-xl p-6 w-full max-w-sm mx-4 shadow-lg">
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
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setSelectedCalendarEvent(null)}
                    className="px-3 py-1 bg-gray-100 text-black text-sm rounded cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => handleEditEvent(selectedCalendarEvent)}
                    className="px-3 py-1 bg-university-accent text-white text-sm rounded cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteEvent(selectedCalendarEvent.id)}
                    className="px-3 py-1 bg-red-400 text-white text-sm rounded cursor-pointer"
                  >
                    Delete
                  </button>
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

        {/* Scrollable Content on right side */}
        <div className="w-full lg:w-72 lg:flex-shrink-0 flex flex-col">
          {/* Tabs */}
          <div className="flex rounded-lg border overflow-hidden text-sm mb-3 flex-shrink-0">
            {(["Events", "Add", "Upload"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setSideTab(tab)}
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
                  {upcomingEvents.length} event
                  {upcomingEvents.length !== 1 ? "s" : ""}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto pr-1">
                {upcomingEvents.length === 0 ? (
                  <p className="text-sm text-gray-500">
                    No events in the next 7 days.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
                    {upcomingEvents.map((e) => (
                      <EventCard
                        key={e.id}
                        event={e}
                        onAddToCalendar={() => {}}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Add Events and Upload Schedule */}

          {sideTab === "Add" && (
            <AddEventForm
              initialEvent={editingEvent ?? undefined}
              onSave={(event) => {
                handleSaveEvent(event);
              }}
              onCancel={() => {
                setEditingEvent(null);
                setSideTab("Events");
              }}
            />
          )}

          {sideTab === "Upload" && (
            <UploadSchedule
              onUpload={(events) => {
                events.forEach((event) => handleSaveEvent(event));
                setSideTab("Events");
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default PersonalCalendar;

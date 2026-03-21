import { useState } from "react";
import type { View } from "react-big-calendar";
import InteractiveCalendar, {
  type CalendarEvent,
} from "@/components/common/InteractiveCalendar";
import EventCard from "@/components/common/EventCard";
import AddEventForm from "@/components/common/AddEventForm";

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

  // Add event form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    date: "",
    startTime: "",
    endTime: "",
    desc: "",
    location: "",
    recurring: false,
    recurringType: "Daily" as "Daily" | "Weekly" | "Monthly",
  });

  // Retrieve events for the day
  const eventsForDay = personalEvents.filter(
    (e) => e.start.toDateString() === selectedDate.toString(),
  );

  const handleSelectEvent = (event: CalendarEvent) => {
    setSelectedCalendarEvent(event);
  };

  const handleDeleteEvent = (id: string | number) => {
    setPersonalEvents((prev) => prev.filter((e) => e.id !== id));
    setSelectedCalendarEvent(null);
  };

  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

  const handleEditEvent = (event: CalendarEvent) => {
    setSelectedCalendarEvent(null); // close popup
    setEditingEvent(event); // open form (pre-filled) to edit
  };

  const handleUpdateEvent = (updated: CalendarEvent) => {
    setPersonalEvents((prev) =>
      prev.map((e) => (e.id === updated.id ? updated : e)),
    );
    setEditingEvent(null);
  };

  const handleAddEvent = () => {
    if (
      !newEvent.title ||
      !newEvent.date ||
      !newEvent.startTime ||
      !newEvent.endTime
    )
      return;

    const [year, month, day] = newEvent.date.split("-").map(Number);
    const [startHour, startMin] = newEvent.startTime.split(":").map(Number);
    const [endHour, endMin] = newEvent.endTime.split(":").map(Number);

    const event: CalendarEvent = {
      id: crypto.randomUUID(),
      title: newEvent.title,
      start: new Date(year, month - 1, day, startHour, startMin),
      end: new Date(year, month - 1, day, endHour, endMin),
      desc: newEvent.desc,
    };

    setPersonalEvents((prev) => [...prev, event]);
    setNewEvent({
      title: "",
      date: "",
      startTime: "",
      endTime: "",
      desc: "",
      location: "",
      recurring: false,
      recurringType: "Daily",
    });
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">My Calendar</h1>
        <button
          onClick={() => setShowAddForm((prev) => !prev)}
          className="px-3 py-1 rounded bg-university-accent text-white text-sm"
        >
          {showAddForm ? "Cancel" : "+ Add Event"}
        </button>
      </div>

      {/* Add event form */}
      {showAddForm && (
        <AddEventForm
          onSave={(event) => {
            setPersonalEvents((prev) => [...prev, event]);
            setShowAddForm(false);
          }}
          onCancel={() => setShowAddForm(false)}
        />
      )}

      {/* Edit event form */}
      {editingEvent && (
        <AddEventForm
          initialEvent={editingEvent}
          onSave={handleUpdateEvent}
          onCancel={() => setEditingEvent(null)}
        />
      )}

      <div className="flex gap-6">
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
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setSelectedCalendarEvent(null)}
                    className="px-3 py-1 bg-gray-100 text-black text-sm rounded"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => handleEditEvent(selectedCalendarEvent)}
                    className="px-3 py-1 bg-university-accent text-white text-sm rounded"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteEvent(selectedCalendarEvent.id)}
                    className="px-3 py-1 bg-red-400 text-white text-sm rounded"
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

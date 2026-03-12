import React, { useState } from "react";
import InteractiveCalendar, { Event } from "./InteractiveCalendar";

// Example usage of InteractiveCalendar with events
const CalendarExample: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Sample events data
  const sampleEvents: Event[] = [
    {
      id: "1",
      title: "Club Meeting",
      date: new Date(2026, 2, 15), // March 15, 2026
      description: "Monthly club meeting",
      type: "meeting",
      color: "#3498db",
    },
    {
      id: "2",
      title: "Assignment Deadline",
      date: new Date(2026, 2, 20), // March 20, 2026
      description: "Submit final project",
      type: "deadline",
      color: "#e74c3c",
    },
    {
      id: "3",
      title: "Study Session",
      date: new Date(2026, 2, 20), // March 20, 2026 (same day as deadline)
      description: "Group study for finals",
      type: "event",
      color: "#ff6b6b",
    },
    {
      id: "4",
      title: "Career Fair",
      date: new Date(2026, 2, 25), // March 25, 2026
      description: "University career fair",
      type: "event",
    },
  ];

  const handleEventClick = (event: Event) => {
    alert(
      `Event: ${event.title}\nDescription: ${event.description || "No description"}\nDate: ${event.date.toDateString()}`,
    );
  };

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">
        Interactive Calendar with Events
      </h2>
      <InteractiveCalendar
        value={selectedDate}
        onChange={setSelectedDate}
        events={sampleEvents}
        onEventClick={handleEventClick}
      />
      <p className="mt-4 text-sm text-gray-600">
        Selected date: {selectedDate.toDateString()}
      </p>
    </div>
  );
};

export default CalendarExample;

import { createContext, useContext, useState, type ReactNode } from "react";
import type { CalendarEvent } from "@/components/common/calendar/InteractiveCalendar";

interface PersonalCalendarContextType {
  personalEvents: CalendarEvent[];
  addEvent: (event: CalendarEvent) => void;
  updateEvent: (event: CalendarEvent) => void;
  deleteEvent: (id: string | number) => void;
}

const PersonalCalendarContext =
  createContext<PersonalCalendarContextType | null>(null);

export function PersonalCalendarProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [personalEvents, setPersonalEvents] = useState<CalendarEvent[]>([]);

  const addEvent = (event: CalendarEvent) => {
    setPersonalEvents((prev) => {
      const already = prev.find((e) => e.id === event.id);
      if (already) return prev;
      return [...prev, event];
    });
  };

  const updateEvent = (event: CalendarEvent) => {
    setPersonalEvents((prev) =>
      prev.map((e) => (e.id === event.id ? event : e)),
    );
  };

  const deleteEvent = (id: string | number) => {
    setPersonalEvents((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <PersonalCalendarContext.Provider
      value={{ personalEvents, addEvent, updateEvent, deleteEvent }}
    >
      {children}
    </PersonalCalendarContext.Provider>
  );
}

export function usePersonalCalendar() {
  const ctx = useContext(PersonalCalendarContext);
  if (!ctx)
    throw new Error(
      "usePersonalCalendar must be used within PersonalCalendarProvider",
    );
  return ctx;
}

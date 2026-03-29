// src/utils/calendarUtils.ts
import type { CalendarEvent } from "@/components/common/calendar/InteractiveCalendar";

export function findOverlappingEvents(
  newEvent: CalendarEvent,
  existingEvents: CalendarEvent[],
): CalendarEvent[] {
  return existingEvents.filter(
    (e) =>
      e.id !== newEvent.id && // ignore self when editing
      newEvent.start < e.end &&
      newEvent.end > e.start,
  );
}

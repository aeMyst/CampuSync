import { useQuery } from "@tanstack/react-query";
import { getCalendarEvents } from "@/api/calendar/calendarApi";
import type { CalendarEvent as UICalendarEvent } from "@/components/common/calendar/InteractiveCalendar";
import type { GetEventsParams } from "@/types/calendar";

// Query key factory
export const calendarKeys = {
    all: ["calendar", "events"] as const,
    filtered: (params: GetEventsParams) => [...calendarKeys.all, params] as const,
};

// useCalendarEvents
// Fetches events and converts ISO strings → Date objects to match UI shape.
export function useCalendarEvents(params?: GetEventsParams) {
    return useQuery({
        queryKey: params ? calendarKeys.filtered(params) : calendarKeys.all,
        queryFn: async () => {
            const raw = await getCalendarEvents(params);

            return raw.map((e): UICalendarEvent => ({
                id: e.eventId,
                title: e.title,
                desc: e.description,
                start: new Date(e.startAt),
                end: new Date(e.endAt),
                color: e.color,
            }));
        },
        staleTime: 1000 * 60 * 2, // 2 min
    });
}
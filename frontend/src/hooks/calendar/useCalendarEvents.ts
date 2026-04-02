import { useQuery } from "@tanstack/react-query";
import { getCalendarEvents } from "@/api/calendar/calendarApi";
import type { CalendarEvent as UICalendarEvent } from "@/components/common/calendar/InteractiveCalendar";
import type { GetEventsParams } from "@/types/calendar";

export const calendarKeys = {
    all: ["calendar", "events"] as const,
    filtered: (params: GetEventsParams) => [...calendarKeys.all, params] as const,
};

export function useCalendarEvents(params?: GetEventsParams) {
    return useQuery({
        queryKey: params ? calendarKeys.filtered(params) : calendarKeys.all,
        queryFn: async () => {
            const raw = await getCalendarEvents(params);

            return raw.map((e): UICalendarEvent => ({
                id: e.eventId,
                title: e.title,
                desc: e.description,
                location: e.location,
                start: new Date(e.startAt),
                end: new Date(e.endAt),
                color: e.color,
                seriesId: e.recurrenceGroupId ?? undefined,
                recurring: e.isRecurring,
            }));
        },
        staleTime: 1000 * 60 * 2,
    });
}
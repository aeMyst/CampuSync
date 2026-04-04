import { useQuery } from "@tanstack/react-query";
import { getGlobalCalendarEvents } from "@/api/calendar/globalCalendarApi";
import type { CalendarEvent } from "@/components/common/calendar/InteractiveCalendar";

export const globalCalendarKeys = {
  all: ["calendar", "global", "events"] as const,
};

export function useGlobalCalendarEvents() {
  return useQuery({
    queryKey: globalCalendarKeys.all,
    queryFn: async () => {
      const raw = await getGlobalCalendarEvents();

      return raw.map(
        (e): CalendarEvent & {
          postId: string;
          ownerType: string;
          content: string;
          location: string | null;
        } => ({
          id: e.postId,
          postId: e.postId,
          title: e.title,
          content: e.content,
          location: e.location,
          ownerType: e.ownerType,
          start: new Date(e.eventStartAt),
          end: new Date(e.eventEndAt),
        }),
      );
    },
    staleTime: 1000 * 60 * 5,   // request every 5 mins
  });
}
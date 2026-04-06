import { useQuery } from "@tanstack/react-query";
import { getGlobalHolidays } from "@/api/calendar/globalCalendarApi";
import type { CalendarEvent } from "@/components/common/calendar/InteractiveCalendar";

export const globalHolidayKeys = {
  all: ["calendar", "global", "holidays"] as const,
};

export interface HolidayCalendarEvent extends CalendarEvent {
  isHoliday: true;
  nameFr: string | null;
}

export function useGlobalHolidays() {
  return useQuery({
    queryKey: globalHolidayKeys.all,
    queryFn: async (): Promise<HolidayCalendarEvent[]> => {
      const raw = await getGlobalHolidays();
      return raw.map((h) => {
        // Append T00:00:00 to force local-time parsing. Without it, new Date("YYYY-MM-DD")
        // is treated as UTC midnight and shifts the date backward in negative-offset zones.
        const day = new Date(h.observedDate + "T00:00:00");
        return {
          id: h.id,
          title: `🍁 ${h.nameEn}`,
          start: day,
          end: day,
          allDay: true,
          // isHoliday is a discriminator used throughout the UI to suppress
          // post/location/add-to-calendar actions that don't apply to holidays.
          isHoliday: true as const,
          nameFr: h.nameFr ?? null,
          color: "#ef4444", // red-500 (matches event preset palette)
        };
      });
    },
    // Holiday data is stable for the entire calendar year — no need to refetch within a session.
    staleTime: 1000 * 60 * 60 * 24,
  });
}

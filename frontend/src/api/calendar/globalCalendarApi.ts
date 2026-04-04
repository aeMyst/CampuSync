import client from "@/api/client";
import type { GlobalCalendarEventsResponse } from "@/types/globalCalendar";

export async function getGlobalCalendarEvents(): Promise<GlobalCalendarEventsResponse> {
  const { data } = await client.get<GlobalCalendarEventsResponse>(
    "/calendar/global/events",
  );
  return data;
}
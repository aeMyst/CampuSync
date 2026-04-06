import client from "@/api/client";
import type { CanadaHolidaysResponse, GlobalCalendarEventsResponse } from "@/types/globalCalendar";

export async function getGlobalCalendarEvents(): Promise<GlobalCalendarEventsResponse> {
  const { data } = await client.get<GlobalCalendarEventsResponse>(
    "/calendar/global/events",
  );
  return data;
}

export async function getGlobalHolidays(): Promise<CanadaHolidaysResponse> {
  const { data } = await client.get<CanadaHolidaysResponse>(
    "/calendar/global/holidays",
  );
  return data;
}
export interface GlobalCalendarEvent {
  postId: string;
  ownerId: string;
  ownerType: "CLUB" | "SU";
  ownerName: string;
  title: string;
  content: string;
  location: string | null;
  eventStartAt: string;
  eventEndAt: string;
}

export type GlobalCalendarEventsResponse = GlobalCalendarEvent[]

export interface CanadaHoliday {
  id: string;
  nameEn: string;
  nameFr: string;
  date: string; // "YYYY-MM-DD"
  observedDate: string; // "YYYY-MM-DD"
}

export type CanadaHolidaysResponse = CanadaHoliday[]
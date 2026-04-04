export interface GlobalCalendarEvent {
  postId: string;
  ownerId: string;
  ownerType: "CLUB" | "SU";
  title: string;
  content: string;
  location: string | null;
  eventStartAt: string; // ISO-8601
  eventEndAt: string;   // ISO-8601
}

export type GlobalCalendarEventsResponse = GlobalCalendarEvent[];
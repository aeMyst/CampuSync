export interface GlobalCalendarEvent {
  postId: string;
  ownerId: string;
  ownerType: "CLUB" | "SU";
  title: string;
  content: string;
  eventStartAt: string; // ISO-8601
  eventEndAt: string;   // ISO-8601
}

export type GlobalCalendarEventsResponse = GlobalCalendarEvent[];
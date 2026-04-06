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
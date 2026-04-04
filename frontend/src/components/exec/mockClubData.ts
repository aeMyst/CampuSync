// TODO delete this file once we have real data from the backend. This is just mock data for development purposes.

import type { CalendarEvent } from "@/components/common/calendar/InteractiveCalendar";

export const mockClubStats = {
  followers: 118,
  members: 50,
};

export const mockUpcomingEvent = {
  title: "Oshawatt Meet + Greet",
  datetime: "Mar 20, 2026 · 6:00 PM - 8:00 PM",
  location: "MacHall Ballroom",
  imageUrl: "https://placehold.co/600x300/F9C6C5/EF6F6C?text=Event",
  rsvpCount: 54,
  reactionsCount: 74,
  commentsCount: 13,
};

export const mockUpcomingEvents: CalendarEvent[] = [
  {
    id: 1,
    title: "Oshawatt Meet + Greet",
    start: new Date(2026, 2, 20, 18, 0),
    end: new Date(2026, 2, 20, 20, 0),
    desc: "Join us for a casual hangout",
  },
  {
    id: 2,
    title: "Oshawatt Meet + Greet",
    start: new Date(2026, 2, 27, 18, 0),
    end: new Date(2026, 2, 27, 20, 0),
    desc: "Join us for a casual hangout",
  },
  {
    id: 3,
    title: "Oshawatt Meet + Greet",
    start: new Date(2026, 3, 3, 18, 0),
    end: new Date(2026, 3, 3, 20, 0),
    desc: "Join us for a casual hangout",
  },
  {
    id: 4,
    title: "Trivia Night",
    start: new Date(2026, 3, 10, 19, 0),
    end: new Date(2026, 3, 10, 21, 0),
    desc: "Fun trivia competition with prizes",
  },
];

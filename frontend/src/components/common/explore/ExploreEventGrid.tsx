import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type ExploreEvent = {
  id: string;
  title: string;
  date: string;
};

export type ExploreEventGridProps = {
  events?: ExploreEvent[];
  filter?: string;
  onSelect?: (id: string) => void;
};

const defaultEvents: ExploreEvent[] = [
  { id: "e1", title: "Event 1", date: "Sep 1" },
  { id: "e2", title: "Event 2", date: "Oct 12" },
  { id: "e3", title: "Event 3", date: "Nov 5" },
];

export function ExploreEventGrid({ events = defaultEvents, filter, onSelect }: ExploreEventGridProps) {
  const filteredEvents = React.useMemo(() => {
    if (!filter?.trim()) return events;
    const term = filter.trim().toLowerCase();
    return events.filter((event) => event.title.toLowerCase().includes(term));
  }, [events, filter]);

  return (
    <section className="mb-8">
      <h2 className="mb-4 text-lg font-semibold">Events</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredEvents.map((event) => (
          <Card
            key={event.id}
            onClick={() => onSelect?.(event.id)}
            className="cursor-pointer transition hover:shadow-md"
          >
            <CardHeader>
              <CardTitle>{event.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{event.date}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

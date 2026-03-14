import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type ExploreEvent = {
  id: string;
  title: string;
  date: string;
  categoryId?: string;
};

export type ExploreEventGridProps = {
  events?: ExploreEvent[];
  filter?: string;
  emptyMessage?: string;
  onSelect?: (id: string) => void;
};

export function ExploreEventGrid({
  events = [],
  filter,
  emptyMessage = "No events found.",
  onSelect,
}: ExploreEventGridProps) {
  const filteredEvents = filter?.trim()
    ? events.filter((event) => event.title.toLowerCase().includes(filter.trim().toLowerCase()))
    : events;

  return (
    <section className="mb-8">
      <h2 className="mb-4 text-lg font-semibold">Events</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredEvents.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-6 text-center text-sm text-muted-foreground">
              {emptyMessage}
            </CardContent>
          </Card>
        ) : (
          filteredEvents.map((event) => (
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
          ))
        )}
      </div>
    </section>
  );
}

import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { CalendarEvent } from "./InteractiveCalendar";

interface EventCardProps {
  event: CalendarEvent;
  onAddToCalendar?: (event: CalendarEvent) => void; // optional handler
  onClick?: () => void; // click handler for the card
}

export default function EventCard({ event, onAddToCalendar, onClick }: EventCardProps) {
  const dateLabel = event.start.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
  const startTime = event.start.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
  const endTime = event.end.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <>
      <Card className="shadow-sm hover:shadow-md cursor-pointer" onClick={onClick}>
        <CardHeader>
          <CardTitle className="text-sm font-bold text-coral">
            {event.title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-xs text-gray-500">
            {dateLabel} · {startTime} - {endTime}
          </p>
          {event.desc && (
            <p className="text-xs text-gray-400 mt-1">{event.desc}</p>
          )}
        </CardContent>
        <CardFooter>
          <button
            onClick={() => onAddToCalendar?.(event)}
            className="px-2 py-1 bg-red-400 text-white text-xs rounded"
          >
            Add to calendar
          </button>
        </CardFooter>
      </Card>
    </>
  );
}

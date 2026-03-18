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
  onClick?: () => void; 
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
          <Card className="shadow-sm hover:shadow-md hover:border-coral transition-all cursor-pointer" onClick={onClick}>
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
            className="px-3 py-1.5 bg-coral text-white text-xs font-medium rounded-md hover:bg-coral/90 transition-colors"
          >
            Add to calendar
          </button>
        </CardFooter>
      </Card>
    </>
  );
}

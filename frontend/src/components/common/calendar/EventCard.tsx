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
  showAddToCalendar?: boolean;
}

export default function EventCard({
  event,
  onAddToCalendar,
  onClick,
  showAddToCalendar = true,
}: EventCardProps) {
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
      <Card
        className="shadow-sm hover:shadow-md hover:border-coral transition-all cursor-pointer"
        onClick={onClick}
      >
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

          {event.tags && event.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {event.tags.map((tag, i) => (
                <span
                  key={i}
                  className="px-2 py-0.5 rounded-full text-white text-xs"
                  style={{ backgroundColor: tag.color }}
                >
                  {tag.name}
                </span>
              ))}
            </div>
          )}
        </CardContent>

        {showAddToCalendar ? (
          <CardFooter>
            <button
              onClick={() => onAddToCalendar?.(event)}
              className="px-3 py-1.5 rounded-md text-xs font-medium text-white bg-university-accent hover:opacity-70 cursor-pointer border-red-600 transition-colors"
            >
              Add to calendar
            </button>
          </CardFooter>
        ) : null}
      </Card>
    </>
  );
}

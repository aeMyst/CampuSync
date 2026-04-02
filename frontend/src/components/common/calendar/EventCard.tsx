import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import type { CalendarEvent } from "./InteractiveCalendar";

interface EventCardProps {
  event: CalendarEvent;
  onAddToCalendar?: (event: CalendarEvent) => void;
  onClick?: () => void;
}

export default function EventCard({ event, onClick }: EventCardProps) {
  const dateLabel = event.start.toLocaleDateString(undefined, {
    weekday: "short",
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
      <Card
          className="shadow-sm hover:shadow-md transition-all cursor-pointer border-l-4"
          style={{ borderLeftColor: event.color ?? "#EF6F6C" }}
          onClick={onClick}
      >
        <CardHeader className="pb-1 pt-3 px-3">
          <CardTitle className="text-sm font-bold" style={{ color: event.color ?? "#EF6F6C" }}>
            {event.title}
          </CardTitle>
          {event.seriesId && (
              <span className="text-xs text-gray-400">↻ Recurring</span>
          )}
        </CardHeader>

        <CardContent className="px-3 pb-3 space-y-1">
          {/* Date & time */}
          <p className="text-xs text-gray-500">
            {dateLabel} · {startTime} – {endTime}
          </p>

          {/* Location */}
          {event.location && (
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <span>📍</span>
                <span>{event.location}</span>
              </p>
          )}

          {/* Description */}
          {event.desc && (
              <p className="text-xs text-gray-400 line-clamp-2">{event.desc}</p>
          )}

          {/* Tags */}
          {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 pt-1">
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
      </Card>
  );
}
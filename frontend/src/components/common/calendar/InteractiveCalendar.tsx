import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import type { View, EventPropGetter } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./InteractiveCalendar.css";

export interface CalendarEvent {
  id: string | number;
  title: string;
  start: Date;
  end: Date;
  location?: string;
  desc?: string;
  color?: string;
  type?: string;
  seriesId?: string;
  recurring?: boolean;
  recurringType?: "Daily" | "Weekly" | "Monthly";
  ownerName?: string;
  isClubEvent?: boolean;
  isRsvped?: boolean;
}

function defaultCalendarEventPropGetter(
  event: CalendarEvent,
): ReturnType<EventPropGetter<CalendarEvent>> {
  return {
    style: {
      backgroundColor: event.color ?? "#EF6F6C",
      borderRadius: "4px",
      opacity: 0.8,
      color: "white",
      border: "0px",
      display: "block",
    },
  };
}

interface InteractiveCalendarProps {
  value: Date;
  onChange: (date: Date) => void;
  events?: CalendarEvent[];
  onSelectEvent?: (event: CalendarEvent) => void;
  markedDates?: Date[];
  view: View;
  onViewChange: (View: View) => void;
  eventPropGetter?: EventPropGetter<CalendarEvent>;
}

const locales = { "en-US": enUS };

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

const InteractiveCalendar: React.FC<InteractiveCalendarProps> = ({
  value,
  onChange,
  events = [],
  onSelectEvent,
  view,
  onViewChange,
  eventPropGetter,
}) => {
  const handleSelectSlot = ({ start }: { start: Date }) => {
    onChange(start);
  };

  const dayPropGetter = (date: Date) => {
    const isSelected = date.toDateString() === value.toDateString();
    if (isSelected) {
      return {
        style: {
          backgroundColor: "rgba(239, 111, 108, 0.15)",
          borderRadius: "4px",
        },
      };
    }
    return {};
  };

  return (
    <div className="w-full min-w-0 bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      <div
        className="interactive-calendar"
        style={{ width: "100%", maxWidth: "100%", overflow: "hidden" }}
      >
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          view={view}
          views={["month", "week", "day", "agenda"]}
          onView={onViewChange}
          style={{ height: view === "month" ? 750 : 650 }}
          date={value}
          onNavigate={onChange}
          onSelectSlot={handleSelectSlot}
          onSelectEvent={onSelectEvent}
          selectable
          popup
          eventPropGetter={eventPropGetter ?? defaultCalendarEventPropGetter}
          dayPropGetter={dayPropGetter}
        />
      </div>
    </div>
  );
};

export default InteractiveCalendar;

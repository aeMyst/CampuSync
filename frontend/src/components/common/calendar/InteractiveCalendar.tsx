import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import type { View } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./InteractiveCalendar.css";

// from react-big-calendar: https://www.npmjs.com/package/@types/react-big-calendar
// github repo: https://github.com/jquense/react-big-calendar/tree/master

export interface CalendarEvent {
  id: string | number;
  title: string;
  start: Date;
  end: Date;
  location?: string;
  desc?: string;
  tags?: Tag[];
  color?: string;
  type?: string;
  seriesId?: string;
}

const eventStyleGetter = (event: CalendarEvent) => {
  return {
    style: {
      backgroundColor: event.color ?? "#EF6F6C", // falls back to coral
      borderRadius: "4px",
      opacity: 0.8,
      color: "white",
      border: "0px",
      display: "block",
    },
  };
};

export interface Tag {
  name: string;
  color: string;
}

interface InteractiveCalendarProps {
  value: Date;
  onChange: (date: Date) => void;
  events?: CalendarEvent[];
  onSelectEvent?: (event: CalendarEvent) => void;
  markedDates?: Date[];

  view: View;
  onViewChange: (View: View) => void;
}

const locales = {
  "en-US": enUS,
};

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
    <div className="w-full bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      <div className="interactive-calendar h-[600px]">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          view={view}
          views={["month", "week", "day", "agenda"]}
          onView={onViewChange}
          style={{ height: 650 }}
          date={value}
          onNavigate={onChange}
          onSelectSlot={handleSelectSlot}
          onSelectEvent={onSelectEvent}
          selectable
          popup
          eventPropGetter={eventStyleGetter}
          dayPropGetter={dayPropGetter}
        />
      </div>
    </div>
  );
};

export default InteractiveCalendar;

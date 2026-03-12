import { useState } from "react";
import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import { enUS } from "date-fns/locale/en-US";
import type { View } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import "./InteractiveCalendar.css";

export interface CalendarEvent {
  id: string | number;
  title: string;
  start: Date;
  end: Date;
  desc?: string;
}

interface InteractiveCalendarProps {
  value: Date;
  onChange: (date: Date) => void;
  events?: CalendarEvent[];
  onSelectEvent?: (event: CalendarEvent) => void;
  markedDates?: Date[];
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
}) => {
  const [view, setView] = useState<View>("month");

  const handleSelectSlot = ({ start }: { start: Date }) => {
    onChange(start);
  };

  const eventStyleGetter = () => {
    return {
      style: {
        backgroundColor: "#f97316",
        borderRadius: "4px",
        opacity: 0.8,
        color: "white",
        border: "0px",
        display: "block",
      },
    };
  };

  return (
    <div className="w-full bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      <div className="interactive-calendar h-full min-h-[600px]">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          view={view as View}
          views={["month", "week", "day", "agenda"]}
          onView={setView}
          style={{ height: "100%" }}
          date={value}
          onNavigate={onChange}
          onSelectSlot={handleSelectSlot}
          onSelectEvent={onSelectEvent}
          selectable
          popup
          eventPropGetter={eventStyleGetter}
          defaultView="month"
        />
      </div>
    </div>
  );
};

export default InteractiveCalendar;

import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import "./InteractiveCalendar.css";

interface InteractiveCalendarProps {
  value: Date;
  onChange: (date: Date) => void;
  markedDates?: Date[];
}

const InteractiveCalendar: React.FC<InteractiveCalendarProps> = ({
  value,
  onChange,
  markedDates = [],
}) => {
  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    const sameDay = (d1: Date, d2: Date) =>
      d1.toDateString() === d2.toDateString();

    if (view === "month" && markedDates.some((d) => sameDay(d, date))) {
      return "marked-date bg-coral/30 font-semibold";
    }
    return null;
  };

  return (
    <div className="w-full max-w-md mx-auto bg-gradient-to-b from-coral/5 to-coral/10 rounded-2xl p-5 shadow-lg border border-coral/20">
      <style>{}</style>
      <div className="interactive-calendar">
        <Calendar
          onChange={(date) => onChange(date as Date)}
          value={value}
          className="react-calendar"
          tileClassName={tileClassName}
        />
      </div>
    </div>
  );
};

export default InteractiveCalendar;

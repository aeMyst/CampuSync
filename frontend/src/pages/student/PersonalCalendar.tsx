import EventCard from "@/components/common/EventCard";

function PersonalCalendar() {
  return (
    <>
      <div className="p-4">
        <h1>Personal Calendar</h1>
      </div>

      <EventCard title="Title" desc="DESC" content="CONTENT"></EventCard>
    </>
  );
}

export default PersonalCalendar;

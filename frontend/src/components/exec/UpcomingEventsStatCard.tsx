import ExecStatCard from "@/components/exec/ExecStatCard"
import { CalendarDays } from "lucide-react"

interface UpcomingEventsStatCardProps {
  value: number
}

export default function UpcomingEventsStatCard({ value }: UpcomingEventsStatCardProps) {
  return (
    <ExecStatCard
      icon={CalendarDays}
      label="Upcoming Events"
      value={value}
      variant="filled"
    />
  )
}

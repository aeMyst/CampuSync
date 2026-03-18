import { Users, UserCheck } from "lucide-react"
import StatCard from "../ui/stat-card"
import UpcomingEventHighlight from "./UpcomingEventHighlight"
import EventsSidebar from "./EventsSidebar"
import {
  mockClubStats,
  mockUpcomingEvent,
  mockUpcomingEvents,
} from "./mockClubData"

interface ClubDashboardProps {
  clubId: string
}

export default function ClubDashboard(_: ClubDashboardProps) {
  return (
    <div className="space-y-6">
      {/* Content grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <StatCard
              icon={Users}
              label="Followers"
              value={mockClubStats.followers}
            />
            <StatCard
              icon={UserCheck}
              label="Members"
              value={mockClubStats.members}
            />
          </div>

          <UpcomingEventHighlight
            title={mockUpcomingEvent.title}
            datetime={mockUpcomingEvent.datetime}
            location={mockUpcomingEvent.location}
            imageUrl={mockUpcomingEvent.imageUrl}
            rsvpCount={mockUpcomingEvent.rsvpCount}
            reactionsCount={mockUpcomingEvent.reactionsCount}
            commentsCount={mockUpcomingEvent.commentsCount}
          />
        </div>

        <EventsSidebar events={mockUpcomingEvents} />
      </div>
    </div>
  )
}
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
  clubName: string
}

export default function ClubDashboard({ clubId, clubName }: ClubDashboardProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{clubName}'s Dashboard</h2>
        <p className="text-sm text-gray-500 mt-1">Overview of your club's activity and upcoming events</p>
      </div>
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
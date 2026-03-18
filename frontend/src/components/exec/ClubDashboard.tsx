import { Users, UserCheck } from "lucide-react"
import StatCard from "../ui/stat-card"
import { mockClubStats } from "./mockClubData"

interface ClubDashboardProps {
  clubId: string
  clubName: string
}

export default function ClubDashboard({ clubId, clubName }: ClubDashboardProps) {
  return (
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
      </div>
    </div>
  )
}
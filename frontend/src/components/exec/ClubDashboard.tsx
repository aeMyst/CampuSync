import MembersStatCard from "@/components/exec/MembersStatCard"
import NewMembersStatCard from "@/components/exec/NewMembersStatCard"
import TopPostsCard from "@/components/exec/TopPostsCard"
import TotalPostsStatCard from "@/components/exec/TotalPostsStatCard"
import UpcomingEventsScroll from "@/components/exec/UpcomingEventsScroll"
import UpcomingEventsStatCard from "@/components/exec/UpcomingEventsStatCard"
import { Card } from "@/components/ui/card"
import { useState } from "react"

interface ClubDashboardProps {
  clubId: string
}

export default function ClubDashboard({ clubId }: ClubDashboardProps) {
  void clubId

  const [newMembersPeriod, setNewMembersPeriod] = useState<"7d" | "30d" | "90d">("30d")

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
      <div className="lg:col-start-1 lg:row-start-1">
        <MembersStatCard value={24} />
      </div>
      <div className="lg:col-start-2 lg:row-start-1">
        <NewMembersStatCard
          value={5}
          period={newMembersPeriod}
          onPeriodChange={setNewMembersPeriod}
        />
      </div>
      <div className="flex h-full min-h-0 flex-col lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1">
        <TopPostsCard onPostClick={() => {}} />
      </div>
      <div className="lg:col-start-1 lg:row-start-2">
        <TotalPostsStatCard value={12} />
      </div>
      <div className="lg:col-start-2 lg:row-start-2">
        <UpcomingEventsStatCard value={3} />
      </div>
      <div className="lg:col-span-2 lg:col-start-1 lg:row-start-3">
        <UpcomingEventsScroll />
      </div>
      <div className="lg:col-start-3 lg:row-start-3">
        <Card className="flex h-full min-h-[120px] items-center justify-center rounded-xl border-2 border-university-accent/30 bg-white py-0 shadow-sm">
          <p className="px-4 py-8 text-center text-sm text-gray-500">Top 5 RSVP — coming soon</p>
        </Card>
      </div>
    </div>
  )
}

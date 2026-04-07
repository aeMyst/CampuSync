import MembersStatCard from "@/components/exec/MembersStatCard"
import NewMembersStatCard from "@/components/exec/NewMembersStatCard"
import TopPostsCard from "@/components/exec/TopPostsCard"
import TotalPostsStatCard from "@/components/exec/TotalPostsStatCard"
import UpcomingEventsScroll, { type UpcomingEventPreview } from "@/components/exec/UpcomingEventsScroll"
import UpcomingEventsStatCard from "@/components/exec/UpcomingEventsStatCard"
import { Card } from "@/components/ui/card"
import { useClubMemberGrowth } from "@/hooks/club/useClubMemberGrowth"
import { useClubMembers } from "@/hooks/club/useClubMembers"
import { useClubPosts } from "@/hooks/post/usePosts"
import { PostStatus } from "@/types/post"
import { useState } from "react"

interface ClubDashboardProps {
  clubId: string
}

export default function ClubDashboard({ clubId }: ClubDashboardProps) {
  const { data: members, isLoading: membersLoading } = useClubMembers(clubId)
  const membersCount = membersLoading
    ? 0
    : (members?.filter((m) => m.role === "CLUB_MEMBER").length ?? 0)

  const [newMembersPeriod, setNewMembersPeriod] = useState<"7d" | "30d" | "90d">("30d")
  const newMembersPeriodToDays = { "7d": 7, "30d": 30, "90d": 90 } as const
  const growthDays = newMembersPeriodToDays[newMembersPeriod]
  const { data } = useClubMemberGrowth(clubId, growthDays)

  const { data: posts, isLoading: postsLoading } = useClubPosts(clubId, { status: PostStatus.PUBLISHED })
  const now = new Date()
  const totalPostsCount = postsLoading ? 0 : (posts?.length ?? 0)
  const upcomingEventsCount = postsLoading
    ? 0
    : (posts?.filter((p) => p.eventDate != null && new Date(p.eventDate) >= now).length ?? 0)

  const upcomingEventsPreviews: UpcomingEventPreview[] = (posts ?? [])
    .filter((p) => p.eventDate != null && new Date(p.eventDate) >= now)
    .sort((a, b) => new Date(a.eventDate!).getTime() - new Date(b.eventDate!).getTime())
    .map((p) => ({
      id: p.id,
      title: p.title,
      date: new Date(p.eventDate!).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      location: p.location,
    }))

  return (
    <div className="w-full min-w-0 pb-8 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700">
      <div className="flex w-full min-w-0 flex-col gap-3 lg:flex-row lg:gap-4">
        <div className="flex min-w-0 w-full flex-1 flex-col gap-3 lg:gap-4">
          <div className="grid w-full min-w-0 grid-cols-[35fr_65fr] items-stretch gap-2">
            <div className="flex min-w-0 w-full">
              <MembersStatCard value={membersCount} />
            </div>
            <div className="flex min-w-0 w-full">
              <NewMembersStatCard
                value={data?.newMemberCount ?? 0}
                period={newMembersPeriod}
                onPeriodChange={setNewMembersPeriod}
              />
            </div>
          </div>
          <div className="grid w-full min-w-0 grid-cols-[65fr_35fr] items-stretch gap-2">
            <div className="flex min-w-0 w-full">
              <TotalPostsStatCard value={totalPostsCount} />
            </div>
            <div className="flex min-w-0 w-full">
              <UpcomingEventsStatCard value={upcomingEventsCount} />
            </div>
          </div>
          <div className="flex min-h-0 w-full min-w-0 flex-1">
            <UpcomingEventsScroll events={upcomingEventsPreviews} />
          </div>
        </div>

        <div className="flex min-w-0 w-full flex-1 flex-col gap-3 lg:gap-4">
          <div className="flex min-h-0 w-full min-w-0 flex-1">
            <TopPostsCard onPostClick={() => {}} />
          </div>
          <div className="flex min-h-0 w-full min-w-0 flex-1">
            <Card className="group/rsvp flex h-full w-full items-center justify-center rounded-xl border-2 border-university-accent/30 bg-white py-0 shadow-sm transition-all duration-300 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:border-university-accent/50 motion-safe:hover:shadow-xl motion-safe:hover:shadow-university-accent/10">
              <p className="px-4 py-8 text-center text-base text-gray-500 transition-colors duration-300 motion-safe:group-hover/rsvp:text-university-accent/80">
                Top 5 RSVP — coming soon
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

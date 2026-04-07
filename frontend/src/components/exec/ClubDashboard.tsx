import PostModal from "@/components/common/post/PostModal"
import MembersStatCard from "@/components/exec/MembersStatCard"
import NewMembersStatCard from "@/components/exec/NewMembersStatCard"
import TopPostsCard, { type TopPostEngagementRow } from "@/components/exec/TopPostsCard"
import TotalPostsStatCard from "@/components/exec/TotalPostsStatCard"
import UpcomingEventsScroll, { type UpcomingEventPreview } from "@/components/exec/UpcomingEventsScroll"
import UpcomingEventsStatCard from "@/components/exec/UpcomingEventsStatCard"
import { Card } from "@/components/ui/card"
import { useClubMemberGrowth } from "@/hooks/club/useClubMemberGrowth"
import { useClubMembers } from "@/hooks/club/useClubMembers"
import { useClubPosts } from "@/hooks/post/usePosts"
import { getComments } from "@/api/post/commentApi"
import { getReactions } from "@/api/post/reactionApi"
import { PostStatus, type Comment, type Post, type ReactionSummary } from "@/types/post"
import { useQueries } from "@tanstack/react-query"
import { useState } from "react"

/** Prefer {@link Post.eventDate}, fall back to {@link Post.eventStartAt}. */
function getPrimaryEventInstant(post: Post): Date | null {
  const raw = post.eventDate ?? post.eventStartAt
  return raw != null ? new Date(raw) : null
}

function isUpcomingEventPost(post: Post, now: Date): boolean {
  const dateInFuture =
    post.eventDate != null && new Date(post.eventDate) >= now
  const startInFuture =
    post.eventStartAt != null && new Date(post.eventStartAt) >= now
  return dateInFuture || startInFuture
}

interface ClubDashboardProps {
  clubId: string
}

export default function ClubDashboard({ clubId }: ClubDashboardProps) {
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null)

  const { data: members, isLoading: membersLoading } = useClubMembers(clubId)
  const membersCount = membersLoading
    ? 0
    : (members?.filter((m) => m.role === "CLUB_MEMBER").length ?? 0)

  const [newMembersPeriod, setNewMembersPeriod] = useState<"7d" | "30d" | "90d">("30d")
  const newMembersPeriodToDays = { "7d": 7, "30d": 30, "90d": 90 } as const
  const growthDays = newMembersPeriodToDays[newMembersPeriod]
  const { data } = useClubMemberGrowth(clubId, growthDays)

  const { data: posts, isLoading: postsLoading } = useClubPosts(clubId, { status: PostStatus.PUBLISHED })
  const publishedPosts = posts ?? []
  const engagementQueries = useQueries({
    queries: publishedPosts.flatMap((post) => [
      {
        queryKey: ["reactions", post.id],
        queryFn: () => getReactions(post.id),
        enabled: !postsLoading && publishedPosts.length > 0,
      },
      {
        queryKey: ["comments", post.id],
        queryFn: () => getComments(post.id),
        enabled: !postsLoading && publishedPosts.length > 0,
      },
    ]),
  })
  const engagementLoading =
    publishedPosts.length > 0 && engagementQueries.some((q) => q.isLoading)

  const topPostsForCard: TopPostEngagementRow[] | undefined = (() => {
    if (postsLoading) return undefined
    if (publishedPosts.length === 0) return []
    if (engagementLoading) return undefined
    return publishedPosts
      .map((post, i) => {
        const reactionSummaries = (engagementQueries[i * 2]?.data ?? []) as ReactionSummary[]
        const commentList = (engagementQueries[i * 2 + 1]?.data ?? []) as Comment[]
        const reactionsCount = reactionSummaries.reduce((sum, r) => sum + r.count, 0)
        const commentsCount = commentList.length
        return {
          post,
          totalEngagement: reactionsCount + commentsCount,
          reactionsCount,
          commentsCount,
        }
      })
      .sort((a, b) => b.totalEngagement - a.totalEngagement)
      .slice(0, 5)
      .map((row) => ({
        id: row.post.id,
        title: row.post.title,
        reactions: row.reactionsCount,
        comments: row.commentsCount,
      }))
  })()

  const now = new Date()
  const totalPostsCount = postsLoading ? 0 : (posts?.length ?? 0)
  const upcomingEventsCount = postsLoading
    ? 0
    : (posts?.filter((p) => isUpcomingEventPost(p, now)).length ?? 0)

  const upcomingEventsPreviews: UpcomingEventPreview[] = (posts ?? [])
    .filter((p) => isUpcomingEventPost(p, now))
    .sort(
      (a, b) =>
        getPrimaryEventInstant(a)!.getTime() - getPrimaryEventInstant(b)!.getTime(),
    )
    .map((p) => ({
      id: p.id,
      title: p.title,
      date: getPrimaryEventInstant(p)!.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      location: p.location,
    }))

  return (
    <>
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
              <UpcomingEventsScroll
                events={upcomingEventsPreviews}
                onEventClick={(id) => setSelectedPostId(id)}
              />
            </div>
          </div>

          <div className="flex min-w-0 w-full flex-1 flex-col gap-3 lg:gap-4">
            <div className="flex min-h-0 w-full min-w-0 flex-1">
              <TopPostsCard
                onPostClick={(postId) => setSelectedPostId(postId)}
                posts={topPostsForCard}
              />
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
      <PostModal
        postId={selectedPostId}
        ownerName=""
        onClose={() => setSelectedPostId(null)}
      />
    </>
  )
}

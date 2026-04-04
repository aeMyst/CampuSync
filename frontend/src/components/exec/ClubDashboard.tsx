import { Users, UserCheck } from "lucide-react"
import StatCard from "../ui/stat-card"
import UpcomingEventHighlight from "./UpcomingEventHighlight"
import EventsSidebar from "./EventsSidebar"
import { useClubPosts } from "@/hooks/post/usePosts"
import { useReactions } from "@/hooks/post/useReactions"
import { useComments } from "@/hooks/post/useComments"
import { PostStatus } from "@/types/post"
import type { Post } from "@/types/post"
import type { CalendarEvent } from "@/components/common/calendar/InteractiveCalendar"

interface ClubDashboardProps {
  clubId: string
}

function postToCalendarEvent(post: Post): CalendarEvent {
  const start = post.eventDate ? new Date(post.eventDate) : new Date(post.createdAt)
  return {
    id: post.id,
    title: post.title,
    start,
    end: start,
    desc: post.content,
  }
}

function HighlightSection({ post }: { post: Post }) {
  const { data: reactions } = useReactions(post.id)
  const { data: comments } = useComments(post.id)

  const reactionsCount = reactions?.reduce((sum, r) => sum + r.count, 0) ?? 0
  const commentsCount = comments?.length ?? 0

  return (
    <UpcomingEventHighlight
      event={postToCalendarEvent(post)}
      rsvpCount={0}
      reactionsCount={reactionsCount}
      commentsCount={commentsCount}
    />
  )
}

export default function ClubDashboard({ clubId }: ClubDashboardProps) {
  const { data: posts = [] } = useClubPosts(clubId, { status: PostStatus.PUBLISHED })

  const now = new Date()
  const upcomingPosts = posts
    .filter((p) => p.eventDate && new Date(p.eventDate) >= now)
    .sort((a, b) => new Date(a.eventDate!).getTime() - new Date(b.eventDate!).getTime())

  const calendarEvents: CalendarEvent[] = upcomingPosts.map(postToCalendarEvent)
  const highlightPost = upcomingPosts[0] ?? null

  return (
    <div className="space-y-6">
      {/* Content grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <StatCard
              icon={Users}
              label="Followers"
              value={0}
            />
            <StatCard
              icon={UserCheck}
              label="Members"
              value={0}
            />
          </div>

          {highlightPost ? (
            <HighlightSection post={highlightPost} />
          ) : null}
        </div>

        <EventsSidebar events={calendarEvents} />
      </div>
    </div>
  )
}
import { Users } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useClubTopRsvp } from "@/hooks/post/useClubTopRsvp"

interface TopRsvpCardProps {
  clubId: string
  onPostClick: (postId: string) => void
}

export default function TopRsvpCard({
  clubId,
  onPostClick,
}: TopRsvpCardProps) {
  const { data: posts, isLoading } = useClubTopRsvp(clubId)

  return (
    <Card className="group/toposts flex h-full min-h-0 w-full flex-col gap-0 rounded-xl border-2 border-university-accent/30 bg-white py-0 shadow-sm transition-all duration-300 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:border-university-accent/50 motion-safe:hover:shadow-xl motion-safe:hover:shadow-university-accent/10">
      <CardHeader className="flex shrink-0 flex-row items-center gap-2 space-y-0 px-4 pb-2 pt-5">
        <Users
          className="h-6 w-6 shrink-0 text-university-accent transition-transform duration-300 ease-out motion-safe:group-hover/toposts:scale-110 motion-safe:group-hover/toposts:-rotate-6"
          aria-hidden
        />
        <CardTitle className="text-lg font-semibold text-gray-900">Top RSVPs</CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col px-0 pb-0 pt-0">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, index) => (
            <div
              key={`top-rsvp-skeleton-${index}`}
              className={`flex w-full min-h-0 min-w-0 flex-1 items-center justify-between gap-3 px-4 py-2.5 ${
                index !== 2 ? "border-b border-gray-200" : ""
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="h-5 w-7 animate-pulse rounded bg-muted/70" />
                <div className="h-5 w-36 animate-pulse rounded bg-muted/70" />
              </div>
              <div className="h-5 w-28 animate-pulse rounded-full bg-muted/70" />
            </div>
          ))
        ) : !posts || posts.length === 0 ? (
          <div className="flex flex-1 items-center justify-center px-4 py-6">
            <p className="text-sm text-muted-foreground">No RSVPs yet</p>
          </div>
        ) : (
          posts.map((post, index) => {
          const countLabel =
            post.maxAttendees != null
              ? `${post.rsvpCount} / ${post.maxAttendees} attending`
              : `${post.rsvpCount} attending`

          return (
            <button
              key={post.postId}
              type="button"
              onClick={() => onPostClick(post.postId)}
              className={`group/row flex w-full min-h-0 min-w-0 flex-1 items-center justify-between gap-3 px-4 py-2.5 text-left transition-all duration-200 ease-out motion-safe:hover:bg-university-accent/[0.07] active:bg-university-accent/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-university-accent/30 focus-visible:ring-inset ${
                index !== posts.length - 1 ? "border-b border-gray-200" : ""
              }`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="w-7 shrink-0 text-center text-base font-semibold tabular-nums text-university-accent">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-base font-medium text-gray-900 transition-colors motion-safe:group-hover/row:text-university-accent">
                  {post.title}
                </span>
              </div>
              <span className="ml-2 shrink-0 rounded-full bg-university-accent/10 px-2 py-0.5 text-xs font-semibold text-university-accent">
                {countLabel}
              </span>
            </button>
          )
          })
        )}
      </CardContent>
    </Card>
  )
}

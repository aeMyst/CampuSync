import TopPostRow from "@/components/exec/TopPostRow"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart2 } from "lucide-react"

export type TopPostEngagementRow = {
  id: string
  title: string
  reactions: number
  comments: number
}

interface TopPostsCardProps {
  onPostClick: (postId: string) => void
  posts?: TopPostEngagementRow[]
}

const MOCK_TOP_POSTS: TopPostEngagementRow[] = [
  {
    id: "mock-post-1",
    title: "Oshawott Meet and Greet",
    reactions: 47,
    comments: 14,
  },
  {
    id: "mock-post-2",
    title: "Pokemon Trading Night",
    reactions: 36,
    comments: 11,
  },
  {
    id: "mock-post-3",
    title: "Gym Leader Challenge: Water Types",
    reactions: 29,
    comments: 8,
  },
  {
    id: "mock-post-4",
    title: "Oshawott Meet and Greet",
    reactions: 47,
    comments: 14,
  },
  {
    id: "mock-post-5",
    title: "Pokemon Trading Night",
    reactions: 36,
    comments: 11,
  },
]

export default function TopPostsCard({ onPostClick, posts = MOCK_TOP_POSTS }: TopPostsCardProps) {
  return (
    <Card className="group/toposts flex h-full min-h-0 w-full flex-col gap-0 rounded-xl border-2 border-university-accent/30 bg-white py-0 shadow-sm transition-all duration-300 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:border-university-accent/50 motion-safe:hover:shadow-xl motion-safe:hover:shadow-university-accent/10">
      <CardHeader className="flex shrink-0 flex-row items-center gap-2 space-y-0 px-4 pb-2 pt-5">
        <BarChart2
          className="h-6 w-6 shrink-0 text-university-accent transition-transform duration-300 ease-out motion-safe:group-hover/toposts:scale-110 motion-safe:group-hover/toposts:-rotate-6"
          aria-hidden
        />
        <CardTitle className="text-lg font-semibold text-gray-900">Top Posts</CardTitle>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col px-0 pb-0 pt-0">
        {posts.map((post, index) => (
          <TopPostRow
            key={post.id}
            rank={index + 1}
            title={post.title}
            reactions={post.reactions}
            comments={post.comments}
            onClick={() => onPostClick(post.id)}
            isLast={index === posts.length - 1}
          />
        ))}
      </CardContent>
    </Card>
  )
}

import ClubPost, { type ClubPostData } from "@/components/common/club/ClubPost"
import ClubProfile from "@/pages/student/ClubProfile"

const todayLabel = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
}).format(new Date())

const baseClubPost: Omit<
  ClubPostData,
  "title" | "dateLabel" | "timeLabel" | "postAgeLabel"
> = {
  imageUrl: "https://placehold.co/1200x520/C8C9E8/1D1E2C?text=Event+Image",
  imageAlt: "Oshawott themed event poster",
  locationLabel: "MacHall Ballroom",
  description:
    "Come join us for our meet and greet. There will be food, games, and lots of Oshawott-themed fun.",
  reactions: [
    { emoji: "💛", count: 11 },
    { emoji: "💙", count: 14 },
    { emoji: "🔥", count: 7 },
  ],
  comments: [
    {
      id: "comment-1",
      authorName: "Piplup",
      authorFallback: "PP",
      content: "So excited!!",
    },
  ],
  commentCount: 1,
  rsvpLabel: "RSVP",
  calendarLabel: "Added to Calendar",
  currentUserAvatarFallback: "ME",
}

const mockClubPosts: ClubPostData[] = [
  {
    ...baseClubPost,
    title: "Oshawott Meet and Greet",
    dateLabel: "Friday, March 1, 2024",
    timeLabel: "1:00PM - 3:00PM",
    postAgeLabel: "2 days ago",
  },
  {
    ...baseClubPost,
    title: "Oshawott Drop-in",
    dateLabel: todayLabel,
    timeLabel: "12:00AM - 11:59PM",
    postAgeLabel: "Happening now",
  },
  {
    ...baseClubPost,
    title: "Oshawott Finals Party",
    dateLabel: "Friday, December 19, 2027",
    timeLabel: "6:00PM - 9:00PM",
    postAgeLabel: "Starts next month",
  },
]

function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-6">
      <ClubProfile />
      {mockClubPosts.map((post) => (
        <ClubPost key={post.title} post={post} />
      ))}
    </div>
  )
}

export default Home

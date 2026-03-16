import ClubPost, { type ClubPostData } from "@/components/common/club/ClubPost"

const mockClubPost: ClubPostData = {
  title: "Oshawott Meet and Greet",
  dateLabel: "Friday, April 9, 2026",
  timeLabel: "3:00PM - 5:00PM",
  imageUrl: "https://placehold.co/1200x520/C8C9E8/1D1E2C?text=Event+Image",
  imageAlt: "Oshawott themed event poster",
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
  commentCount: 30,
  postAgeLabel: "12 hours ago",
  statusLabel: "Past Event",
  rsvpLabel: "RSVP",
  calendarLabel: "Added to Calendar",
  currentUserAvatarFallback: "ME",
}

function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 sm:p-6">
      <ClubPost post={mockClubPost} />
    </div>
  )
}

export default Home

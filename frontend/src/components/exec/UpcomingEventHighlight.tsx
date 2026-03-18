interface UpcomingEventHighlightProps {
  title: string
  datetime: string
  rsvpCount: number
  reactionsCount: number
  commentsCount: number
}

export default function UpcomingEventHighlight({
  title,
  datetime,
  rsvpCount,
  reactionsCount,
  commentsCount,
}: UpcomingEventHighlightProps) {
  return (
    <div className="space-y-4 rounded-lg border-2 border-coral bg-coral/10 p-6">
      <div>
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500 mt-1">{datetime}</p>
      </div>
    </div>
  )
}
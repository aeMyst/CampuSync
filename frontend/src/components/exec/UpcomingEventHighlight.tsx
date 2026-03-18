import { Heart, MessageCircle, Check, MapPin } from "lucide-react"

interface UpcomingEventHighlightProps {
  title: string
  datetime: string
  location?: string
  imageUrl?: string
  rsvpCount: number
  reactionsCount: number
  commentsCount: number
}

export default function UpcomingEventHighlight({
  title,
  datetime,
  location,
  imageUrl,
  rsvpCount,
  reactionsCount,
  commentsCount,
}: UpcomingEventHighlightProps) {
  const counts = [rsvpCount, reactionsCount, commentsCount]
  const maxCount = Math.max(...counts)

  const isHighest = (count: number) => count === maxCount

  const totalEngagement = rsvpCount + reactionsCount + commentsCount
  const engagementLevel = 
    totalEngagement > 100 ? "High" : totalEngagement > 50 ? "Medium" : "Low"
  const engagementColor = 
    totalEngagement > 100 ? "bg-coral" : totalEngagement > 50 ? "bg-amber-500" : "bg-gray-400"

  return (
    <div className="space-y-4 rounded-lg border-2 border-coral bg-coral/10 p-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-lg font-bold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-500 mt-1">{datetime}</p>
          {location && (
            <div className="flex items-center gap-1.5 text-sm text-gray-600 mt-2">
              <MapPin className="h-4 w-4 text-coral" />
              {location}
            </div>
          )}
        </div>
        <div className={`${engagementColor} rounded-full px-3 py-1 text-xs font-semibold text-white whitespace-nowrap ml-2`}>
          {engagementLevel}
        </div>
      </div>

      <div className="w-full h-px bg-coral/20" />
      <div className="grid grid-cols-3 gap-3">
        <div className={`relative rounded-lg p-4 text-center transition-all ${isHighest(rsvpCount) ? "bg-red-500/30 ring-2 ring-coral scale-105" : "bg-red-500/20"}`}>
          {isHighest(rsvpCount) && <div className="absolute top-2 right-2 bg-coral text-white text-xs font-bold px-2 py-0.5 rounded-full">Top</div>}
          <div className="flex items-center justify-center gap-2 mb-2">
            <Check className="h-5 w-5 text-red-600" />
            <span className="text-xl font-bold text-red-600">{rsvpCount}</span>
          </div>
          <p className="text-xs font-medium text-gray-600">RSVPs</p>
        </div>
        <div className={`relative rounded-lg p-4 text-center transition-all ${isHighest(reactionsCount) ? "bg-red-400/30 ring-2 ring-coral scale-105" : "bg-red-400/20"}`}>
          {isHighest(reactionsCount) && <div className="absolute top-2 right-2 bg-coral text-white text-xs font-bold px-2 py-0.5 rounded-full">Top</div>}
          <div className="flex items-center justify-center gap-2 mb-2">
            <Heart className="h-5 w-5 text-coral" />
            <span className="text-xl font-bold text-coral">{reactionsCount}</span>
          </div>
          <p className="text-xs font-medium text-gray-600">Reactions</p>
        </div>
        <div className={`relative rounded-lg p-4 text-center transition-all ${isHighest(commentsCount) ? "bg-red-300/30 ring-2 ring-coral scale-105" : "bg-red-300/20"}`}>
          {isHighest(commentsCount) && <div className="absolute top-2 right-2 bg-coral text-white text-xs font-bold px-2 py-0.5 rounded-full">Top</div>}
          <div className="flex items-center justify-center gap-2 mb-2">
            <MessageCircle className="h-5 w-5 text-orange-600" />
            <span className="text-xl font-bold text-orange-600">{commentsCount}</span>
          </div>
          <p className="text-xs font-medium text-gray-600">Comments</p>
        </div>
      </div>
    </div>
  )
}
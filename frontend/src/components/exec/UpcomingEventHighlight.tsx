import { Heart, MessageCircle, Check, MapPin } from "lucide-react"

interface UpcomingEventHighlightProps {
  title: string
  datetime: string
  location?: string
  rsvpCount: number
  reactionsCount: number
  commentsCount: number
}

export default function UpcomingEventHighlight({
  title,
  datetime,
  location,
  rsvpCount,
  reactionsCount,
  commentsCount,
}: UpcomingEventHighlightProps) {
  return (
    <div className="space-y-4 rounded-lg border-2 border-coral bg-coral/10 p-6">
      <div>
        <h3 className="text-lg font-bold text-gray-900">{title}</h3>
        <p className="text-sm text-gray-500 mt-1">{datetime}</p>
        {location && (
          <div className="flex items-center gap-1.5 text-sm text-gray-600 mt-2">
            <MapPin className="h-4 w-4 text-coral" />
            {location}
          </div>
        )}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-lg bg-red-500/20 p-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Check className="h-5 w-5 text-red-600" />
            <span className="text-xl font-bold text-red-600">{rsvpCount}</span>
          </div>
          <p className="text-xs font-medium text-gray-600">RSVPs</p>
        </div>
        <div className="rounded-lg bg-red-400/20 p-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Heart className="h-5 w-5 text-coral" />
            <span className="text-xl font-bold text-coral">{reactionsCount}</span>
          </div>
          <p className="text-xs font-medium text-gray-600">Reactions</p>
        </div>
        <div className="rounded-lg bg-red-300/20 p-4 text-center">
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
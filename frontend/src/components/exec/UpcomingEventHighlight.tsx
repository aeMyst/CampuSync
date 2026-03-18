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
  return (
    <div className="rounded-lg border-2 border-coral bg-coral/10 overflow-hidden">
      {/* Image + Stats row */}
      <div className="flex">
        {/* Event image */}
        <div className="flex-1 min-h-32 bg-coral/20">
          {imageUrl ? (
            <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full min-h-32 bg-coral/20 flex items-center justify-center">
              <span className="text-coral/40 text-sm">No image</span>
            </div>
          )}
        </div>

        {/* Stacked stats */}
        <div className="flex flex-col gap-2 p-2 w-36 shrink-0">
          <div className="flex-1 rounded-lg bg-red-500/80 flex items-center gap-3 px-3 py-2 text-white">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
              <Check className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium">RSVPs</p>
              <span className="text-2xl font-bold leading-none">{rsvpCount}</span>
            </div>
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
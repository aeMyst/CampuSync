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
    <div className="rounded-lg bg-coral/70 p-3 overflow-hidden">
      {/* Image + Stats row */}
      <div className="flex gap-3">
        {/* Event image */}
        <div className="flex-1 min-h-32 rounded-lg overflow-hidden bg-coral/20 shadow-md">
          {imageUrl ? (
            <img src={imageUrl} alt={title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full min-h-32 bg-white/10 flex items-center justify-center">
              <span className="text-coral/40 text-sm">No image</span>
            </div>
          )}
        </div>

        {/* Stacked stats */}
        <div className="flex flex-col gap-2 w-36 shrink-0">
          <div className="flex-1 rounded-lg bg-red-700/80 flex items-center gap-3 px-3 py-2 text-white">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
              <Check className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium">RSVPs</p>
              <span className="text-2xl font-bold leading-none">{rsvpCount}</span>
            </div>
          </div>
          <div className="flex-1 rounded-lg bg-coral/90 flex items-center gap-3 px-3 py-2 text-white">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
              <Heart className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium">Reactions</p>
              <span className="text-2xl font-bold leading-none">{reactionsCount}</span>
            </div>
          </div>
          <div className="flex-1 rounded-lg bg-red-600/80 flex items-center gap-3 px-3 py-2 text-white">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/20">
              <MessageCircle className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-medium">Comments</p>
              <span className="text-2xl font-bold leading-none">{commentsCount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Event info below */}
      <div className="px-1 py-2 text-white">
        <h3 className="text-sm font-bold">{title}</h3>
        <p className="text-xs text-white/70 mt-0.5">{datetime}</p>
        {location && (
          <div className="flex items-center gap-1 text-xs text-white/70 mt-0.5">
            <MapPin className="h-3 w-3" />
            {location}
          </div>
        )}
      </div>
    </div>
  )
}

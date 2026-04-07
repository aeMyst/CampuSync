import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { usePostRsvpCount, useToggleRsvp, useUserRsvps } from "@/hooks/post/useRsvp"
import { cn } from "@/lib/utils"

export interface RsvpSectionProps {
  postId: string
  ownerId: string
  maxAttendees: number | null
  isExec: boolean
  onSeeAttendees: () => void
  showCount?: boolean
  compactCount?: boolean
  eventTitle?: string
  eventStartAt?: string | null
  eventEndAt?: string | null
  location?: string | null
}

const accentOutlineButton =
  "border-university-accent text-university-accent hover:bg-university-accent/10"

export default function RsvpSection({
  postId,
  maxAttendees,
  isExec,
  onSeeAttendees,
  showCount = true,
  compactCount = false,
  eventTitle,
  eventStartAt,
  eventEndAt,
  location,
}: RsvpSectionProps) {
  const [rsvpDialogOpen, setRsvpDialogOpen] = useState(false)
  const [unrsvpDialogOpen, setUnrsvpDialogOpen] = useState(false)
  const { data } = usePostRsvpCount(postId)
  const { data: rsvpedPostIds } = useUserRsvps()
  const toggleRsvp = useToggleRsvp()

  const rsvpCount = data?.rsvpCount ?? 0
  const isRsvped = (rsvpedPostIds ?? new Set<string>()).has(postId)
  const isPending = toggleRsvp.isPending

  const isFull = maxAttendees != null && rsvpCount >= maxAttendees

  const countLabel =
    compactCount
      ? maxAttendees != null
        ? `${rsvpCount}/${maxAttendees}`
        : `${rsvpCount}/∞`
      : maxAttendees != null
        ? `${rsvpCount} / ${maxAttendees} attending`
        : `${rsvpCount} attending`
  const eventDateLabel = eventStartAt
    ? new Date(eventStartAt).toLocaleDateString(undefined, {
        weekday: "short",
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null
  const eventTimeLabel = eventStartAt
    ? `${new Date(eventStartAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}${
        eventEndAt
          ? ` - ${new Date(eventEndAt).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}`
          : ""
      }`
    : null

  return (
    <div className="flex min-w-0 flex-row items-center gap-3 py-1">
      <div className="shrink-0">
        {isExec ? (
          <Button
            type="button"
            variant="outline"
            className={cn("w-auto", accentOutlineButton)}
            onClick={onSeeAttendees}
          >
            See Attendees
          </Button>
        ) : (
          <>
            {!isRsvped && !isFull && (
              <>
                <Button
                  type="button"
                  className="w-auto min-w-24 bg-university-accent text-primary-foreground shadow-sm hover:bg-university-accent/90"
                  onClick={() => setRsvpDialogOpen(true)}
                  disabled={isPending}
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "RSVP"}
                </Button>
                <AlertDialog open={rsvpDialogOpen} onOpenChange={setRsvpDialogOpen}>
                  <AlertDialogContent className="z-[80] border-university-accent/25 sm:rounded-xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirm RSVP</AlertDialogTitle>
                      <AlertDialogDescription>
                        You&apos;ll be added to the attendee list for this event.
                      </AlertDialogDescription>
                      <div className="space-y-1 text-sm text-foreground">
                        {eventTitle ? <p className="font-medium">{eventTitle}</p> : null}
                        {eventDateLabel ? <p>{eventDateLabel}</p> : null}
                        {eventTimeLabel ? <p>{eventTimeLabel}</p> : null}
                        {location ? <p>{location}</p> : null}
                      </div>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="border-border hover:bg-muted/80">
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-university-accent text-primary-foreground hover:bg-university-accent/90"
                        onClick={() =>
                          toggleRsvp.mutate({ postId, isCurrentlyRsvped: isRsvped })
                        }
                      >
                        Confirm
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}

            {isRsvped && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  className="w-auto border-border bg-muted/60 text-muted-foreground hover:bg-muted"
                  onClick={() => setUnrsvpDialogOpen(true)}
                  disabled={isPending}
                >
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "RSVPed ✓"}
                </Button>
                <AlertDialog open={unrsvpDialogOpen} onOpenChange={setUnrsvpDialogOpen}>
                  <AlertDialogContent className="z-[80] border-university-accent/25 sm:rounded-xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Cancel RSVP</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to remove your RSVP?
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="border-border hover:bg-muted/80">
                        Keep RSVP
                      </AlertDialogCancel>
                      <AlertDialogAction asChild>
                        <Button
                          type="button"
                          variant="outline"
                          className={accentOutlineButton}
                          onClick={() =>
                            toggleRsvp.mutate({ postId, isCurrentlyRsvped: isRsvped })
                          }
                        >
                          Remove RSVP
                        </Button>
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}

            {!isRsvped && isFull && (
              <Button
                type="button"
                variant="secondary"
                disabled
                className="w-auto cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-80"
              >
                Event Full
              </Button>
            )}
          </>
        )}
      </div>
      {showCount ? (
        <p className="min-w-0 flex-1 truncate text-right text-sm text-muted-foreground">
          {countLabel}
        </p>
      ) : null}
    </div>
  )
}

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { usePostRsvpAttendees } from "@/hooks/post/useRsvp"
import { cn } from "@/lib/utils"

export interface RsvpAttendeesModalProps {
  postId: string
  rsvpCount: number
  maxAttendees: number | null
  onClose: () => void
}

function attendeeInitials(firstName: string, lastName: string | null): string {
  const a = firstName.trim().charAt(0).toUpperCase()
  const b = lastName?.trim().charAt(0).toUpperCase() ?? ""
  const initials = `${a}${b}`.trim()
  return initials.length > 0 ? initials : "?"
}

export default function RsvpAttendeesModal({
  postId,
  rsvpCount,
  maxAttendees,
  onClose,
}: RsvpAttendeesModalProps) {
  const { data, isLoading, isError } = usePostRsvpAttendees(postId, true)
  const attendees = data ?? []

  const title =
    maxAttendees != null
      ? `Attendees (${rsvpCount} / ${maxAttendees})`
      : `Attendees (${rsvpCount})`

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next) onClose()
      }}
    >
      <DialogContent
        showCloseButton
        className={cn(
          "z-[80] max-h-[min(90vh,32rem)] gap-0 overflow-hidden border-university-accent/20 p-0 sm:max-w-md",
        )}
      >
        <DialogHeader className="space-y-1 border-b border-border px-6 py-4 text-left">
          <DialogTitle className="text-foreground">{title}</DialogTitle>
        </DialogHeader>

        <div className="max-h-[min(60vh,22rem)] overflow-y-auto px-6 py-4">
          {isLoading ? (
            <ul className="flex flex-col gap-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <li key={`rsvp-skeleton-${index}`} className="flex items-center gap-3">
                  <div className="size-10 animate-pulse rounded-full border border-border bg-muted/50" />
                  <div className="h-4 w-40 animate-pulse rounded bg-muted/50" />
                </li>
              ))}
            </ul>
          ) : isError ? (
            <p className="py-8 text-center text-sm text-destructive">
              Failed to load attendees.
            </p>
          ) : attendees.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No RSVPs yet
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {attendees.map((attendee) => {
                return (
                  <li key={attendee.userId} className="flex items-center gap-3">
                    <Avatar className="size-10 border border-border bg-muted/40">
                      {attendee.avatarUrl ? (
                        <AvatarImage src={attendee.avatarUrl} alt="" />
                      ) : null}
                      <AvatarFallback className="bg-muted text-xs font-medium text-muted-foreground">
                        {attendeeInitials(attendee.firstName, attendee.lastName)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium text-foreground">
                      <span>{attendee.firstName}</span>
                      {attendee.lastName ? (
                        <>
                          {" "}
                          <span>{attendee.lastName}</span>
                        </>
                      ) : null}
                    </span>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <div className="flex justify-end border-t border-border px-6 py-3">
          <Button
            type="button"
            variant="outline"
            className="border-university-accent/50 text-foreground hover:bg-university-accent/10"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}

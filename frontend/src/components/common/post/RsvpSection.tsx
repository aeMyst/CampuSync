import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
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
import { cn } from "@/lib/utils"

export interface RsvpSectionProps {
  postId: string
  ownerId: string
  maxAttendees: number | null
  isExec: boolean
  onSeeAttendees: () => void
}

const MOCK_RSVP_COUNT = 12

const accentOutlineButton =
  "border-university-accent text-university-accent hover:bg-university-accent/10"

export default function RsvpSection({
  postId,
  ownerId,
  maxAttendees,
  isExec,
  onSeeAttendees,
}: RsvpSectionProps) {
  void postId
  void ownerId

  const [mockIsRsvped, setMockIsRsvped] = useState(false)
  const [rsvpDialogOpen, setRsvpDialogOpen] = useState(false)
  const [unrsvpDialogOpen, setUnrsvpDialogOpen] = useState(false)

  const isFull =
    maxAttendees != null && MOCK_RSVP_COUNT >= maxAttendees

  const countLabel =
    maxAttendees != null
      ? `${MOCK_RSVP_COUNT} / ${maxAttendees} attending`
      : `${MOCK_RSVP_COUNT} attending`

  return (
    <Card className="gap-0 border-university-accent/20 py-0 shadow-sm">
      <CardHeader className="px-4 pb-2 pt-4">
        <p className="text-sm text-muted-foreground">{countLabel}</p>
      </CardHeader>
      <CardContent className="space-y-3 px-4 pb-4 pt-0">
        {isExec ? (
          <Button
            type="button"
            variant="outline"
            className={cn("w-full sm:w-auto", accentOutlineButton)}
            onClick={onSeeAttendees}
          >
            See Attendees
          </Button>
        ) : (
          <>
            {!mockIsRsvped && !isFull && (
              <>
                <Button
                  type="button"
                  className="w-full bg-university-accent text-primary-foreground shadow-sm hover:bg-university-accent/90 sm:w-auto"
                  onClick={() => setRsvpDialogOpen(true)}
                >
                  RSVP
                </Button>
                <AlertDialog open={rsvpDialogOpen} onOpenChange={setRsvpDialogOpen}>
                  <AlertDialogContent className="border-university-accent/25 sm:rounded-xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirm RSVP</AlertDialogTitle>
                      <AlertDialogDescription>
                        You&apos;ll be added to the attendee list for this event.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel className="border-border hover:bg-muted/80">
                        Cancel
                      </AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-university-accent text-primary-foreground hover:bg-university-accent/90"
                        onClick={() => setMockIsRsvped(true)}
                      >
                        Confirm
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}

            {mockIsRsvped && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full border-border bg-muted/60 text-muted-foreground hover:bg-muted sm:w-auto"
                  onClick={() => setUnrsvpDialogOpen(true)}
                >
                  RSVPed ✓
                </Button>
                <AlertDialog open={unrsvpDialogOpen} onOpenChange={setUnrsvpDialogOpen}>
                  <AlertDialogContent className="border-university-accent/25 sm:rounded-xl">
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
                          onClick={() => setMockIsRsvped(false)}
                        >
                          Remove RSVP
                        </Button>
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}

            {!mockIsRsvped && isFull && (
              <Button
                type="button"
                variant="secondary"
                disabled
                className="w-full cursor-not-allowed border border-border bg-muted text-muted-foreground opacity-80 sm:w-auto"
              >
                Event Full
              </Button>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

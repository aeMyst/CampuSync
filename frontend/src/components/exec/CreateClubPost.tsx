import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useState } from "react"

interface CreateClubPostProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clubName: string
  clubImageUrl?: string
}

export function CreateClubPost({ open, onOpenChange, clubName, clubImageUrl }: CreateClubPostProps) {
  const [eventName, setEventName] = useState("")
  const [startDate, setStartDate] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endDate, setEndDate] = useState("")
  const [endTime, setEndTime] = useState("")
  const [location, setLocation] = useState("")
  const [description, setDescription] = useState("")
  const [isRecurring, setIsRecurring] = useState(true)
  const [recurringUnit, setRecurringUnit] = useState<"Daily" | "Weekly" | "Monthly">("Weekly")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl rounded-2xl border-university-accent/20 bg-white p-6 sm:p-8">
        <DialogTitle className="sr-only">Create club post</DialogTitle>
        <div className="mb-6 flex items-center gap-3">
          <img src={clubImageUrl || "https://placehold.co/64x64/png"} alt={clubName} className="h-12 w-12 rounded-full border" />
          <p className="text-2xl font-semibold text-gray-900">{clubName}</p>
        </div>

        <div className="space-y-4">
          <Input
            value={eventName}
            onChange={(event) => setEventName(event.target.value)}
            placeholder="Event Name"
            className="h-12 text-3xl font-bold"
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-900">Starts</p>
              <div className="grid grid-cols-2 gap-2">
                <Input value={startDate} onChange={(event) => setStartDate(event.target.value)} placeholder="2/25/2026" />
                <Input value={startTime} onChange={(event) => setStartTime(event.target.value)} placeholder="2:00PM" />
              </div>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-gray-900">Ends</p>
              <div className="grid grid-cols-2 gap-2">
                <Input value={endDate} onChange={(event) => setEndDate(event.target.value)} placeholder="2/25/2026" />
                <Input value={endTime} onChange={(event) => setEndTime(event.target.value)} placeholder="3:30PM" />
              </div>
            </div>
            <div className="space-y-2 md:col-span-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-semibold text-gray-900">Recurring</p>
                <button
                  type="button"
                  onClick={() => setIsRecurring((value) => !value)}
                  className={`relative h-5 w-10 rounded-full transition-colors ${isRecurring ? "bg-university-accent" : "bg-gray-300"}`}
                  aria-pressed={isRecurring}
                >
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${isRecurring ? "translate-x-5" : "translate-x-0.5"}`} />
                </button>
              </div>
              <div className="flex rounded-md border border-university-accent/40 bg-white p-0.5">
                {(["Daily", "Weekly", "Monthly"] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setRecurringUnit(option)}
                    className={`flex-1 rounded-sm px-2 py-1 text-xs ${recurringUnit === option ? "bg-university-accent text-white" : "text-university-accent"}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>
            <Input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Location" />
          </div>
          <div className="rounded-xl border border-dashed border-university-accent/40 bg-university-accent/5 p-8 text-center text-sm text-gray-500">
            Event image upload area
          </div>
          <Textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Description..."
            className="min-h-56"
          />
          <Input placeholder="Tags" />
        </div>

        <div className="mt-6 flex justify-end">
          <Button className="bg-university-accent hover:bg-university-accent/90">Post</Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
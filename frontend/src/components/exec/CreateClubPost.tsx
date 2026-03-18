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
  const [startValue, setStartValue] = useState("")
  const [endValue, setEndValue] = useState("")
  const [location, setLocation] = useState("")
  const [description, setDescription] = useState("")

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
            <Input value={startValue} onChange={(event) => setStartValue(event.target.value)} placeholder="Start" />
            <Input value={endValue} onChange={(event) => setEndValue(event.target.value)} placeholder="End" />
            <Input placeholder="Recurring" />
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
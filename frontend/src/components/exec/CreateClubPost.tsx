import { Button } from "@/components/ui/button"
import ConfirmationModal from "@/components/ui/confirmation-modal"
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ThemedDatePicker, ThemedTimePicker } from "@/components/ui/themed-date-picker"
import { useCreatePost, useUpdatePost } from "@/hooks/post/usePostMutations"
import { useUploadPhoto } from "@/hooks/post/usePostPhotos"
import { useAddPostTags, useTags } from "@/hooks/tags/useTags"
import type { Post } from "@/types/post"
import { PostOwnerType, PostRecurrenceType, PostStatus } from "@/types/post"
import { ChevronLeft, ChevronRight, Link, MapPin, Pencil, Plus, Upload, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"

interface CreateClubPostProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  clubId: string
  clubName: string
  clubImageUrl?: string
  initialPost?: Post
  initialPhotoUrl?: string
}

interface CreateClubPostErrors {
  eventName?: string
  startDate?: string
  startTime?: string
  endDate?: string
  endTime?: string
  location?: string
  description?: string
  image?: string
  links?: string
}

export function CreateClubPost({ open, onOpenChange, clubId, clubName, clubImageUrl, initialPost, initialPhotoUrl }: CreateClubPostProps) {
  const isEditMode = !!initialPost
  const [eventName, setEventName] = useState("")
  const [startDate, setStartDate] = useState("")
  const [startTime, setStartTime] = useState("")
  const [endDate, setEndDate] = useState("")
  const [endTime, setEndTime] = useState("")
  const [location, setLocation] = useState("")
  const [maxAttendees, setMaxAttendees] = useState<number | null>(null)
  const [description, setDescription] = useState("")
  const [isRecurring, setIsRecurring] = useState(true)
  const [recurringUnit, setRecurringUnit] = useState<"Daily" | "Weekly" | "Monthly">("Weekly")
  const [selectedTagSlugs, setSelectedTagSlugs] = useState<string[]>([])
  const [isTagPickerOpen, setIsTagPickerOpen] = useState(false)
  const [links, setLinks] = useState<string[]>([""])

  const { data: availableTags = [] } = useTags()
  const createPostMutation = useCreatePost()
  const updatePostMutation = useUpdatePost()
  const uploadPhotoMutation = useUploadPhoto()
  const addPostTagsMutation = useAddPostTags()

  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])
  const [carouselIndex, setCarouselIndex] = useState(0)
  const [isDragActive, setIsDragActive] = useState(false)
  const [errors, setErrors] = useState<CreateClubPostErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [confirmPostOpen, setConfirmPostOpen] = useState(false)
  const imageInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open || !initialPost) return
    setEventName(initialPost.title)
    setDescription(initialPost.content)
    setLocation(initialPost.location ?? "")
    setMaxAttendees(initialPost.maxAttendees ?? null)

    if (initialPost.eventStartAt ?? initialPost.eventDate) {
      const startDt = new Date((initialPost.eventStartAt ?? initialPost.eventDate)!)
      setStartDate(startDt.toISOString().slice(0, 10))
      setStartTime(`${String(startDt.getHours()).padStart(2, "0")}:${String(startDt.getMinutes()).padStart(2, "0")}`)
    }
    if (initialPost.eventEndAt) {
      const endDt = new Date(initialPost.eventEndAt)
      setEndDate(endDt.toISOString().slice(0, 10))
      setEndTime(`${String(endDt.getHours()).padStart(2, "0")}:${String(endDt.getMinutes()).padStart(2, "0")}`)
    }
    if (initialPost.recurrenceType && initialPost.recurrenceType !== PostRecurrenceType.NONE) {
      setIsRecurring(true)
      if (initialPost.recurrenceType === PostRecurrenceType.DAILY) setRecurringUnit("Daily")
      else if (initialPost.recurrenceType === PostRecurrenceType.WEEKLY) setRecurringUnit("Weekly")
      else if (initialPost.recurrenceType === PostRecurrenceType.MONTHLY) setRecurringUnit("Monthly")
    } else {
      setIsRecurring(false)
    }
    if (initialPhotoUrl && imageFiles.length === 0) {
      setImagePreviews([initialPhotoUrl])
    }
    setLinks(initialPost.links?.length ? [...initialPost.links] : [""])
  }, [open])

  useEffect(() => {
    return () => {
      imagePreviews.forEach((p) => {
        if (p.startsWith("blob:")) URL.revokeObjectURL(p)
      })
    }
  }, [])

  const addImageFiles = (files: File[]) => {
    const valid = files.filter((f) => f.type.startsWith("image/"))
    const newPreviews = valid.map((f) => URL.createObjectURL(f))
    setImageFiles((prev) => [...prev, ...valid])
    setImagePreviews((prev) => [...prev, ...newPreviews])
    clearError("image")
  }

  const removeImageAt = (index: number, e: React.MouseEvent) => {
    e.stopPropagation()
    const preview = imagePreviews[index]
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview)
    setImageFiles((prev) => prev.filter((_, i) => i !== index))
    setImagePreviews((prev) => prev.filter((_, i) => i !== index))
    setCarouselIndex((prev) => Math.max(0, prev >= index ? prev - 1 : prev))
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    addImageFiles(files)
    if (imageInputRef.current) imageInputRef.current.value = ""
  }

  const handleImageDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setIsDragActive(false)
    const files = Array.from(event.dataTransfer.files ?? [])
    addImageFiles(files)
  }

  const clubInitials = clubName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)

  const toggleTag = (slug: string) =>
    setSelectedTagSlugs((prev) => prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug])

  const clearError = (field: keyof CreateClubPostErrors) => {
    setErrors((previous) => ({ ...previous, [field]: undefined }))
  }

  const validateForm = () => {
    const nextErrors: CreateClubPostErrors = {}
    if (!eventName.trim()) nextErrors.eventName = "Event name is required"
    if (!startDate) nextErrors.startDate = "Start date is required"
    if (!startTime) nextErrors.startTime = "Start time is required"
    if (!endDate) nextErrors.endDate = "End date is required"
    if (!endTime) nextErrors.endTime = "End time is required"
    if (!location.trim()) nextErrors.location = "Location is required"
    if (!description.trim()) nextErrors.description = "Description is required"
    if (imageFiles.length === 0 && imagePreviews.length === 0) nextErrors.image = "At least one image is required"

    const trimmedLinks = links.map((l) => l.trim())
    const hasAnyFilled = trimmedLinks.some(Boolean)
    if (hasAnyFilled && trimmedLinks.some((l) => !l)) {
      nextErrors.links = "Please fill in or remove all empty link fields"
    } else {
      for (const link of trimmedLinks.filter(Boolean)) {
        try {
          const parsed = new URL(link)
          if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
            nextErrors.links = "Links must start with http:// or https://"
            break
          }
        } catch {
          nextErrors.links = "One or more links are not valid URLs (e.g. https://example.com)"
          break
        }
      }
    }

    if (startDate && startTime && endDate && endTime) {
      const start = new Date(`${startDate}T${startTime}`)
      const end = new Date(`${endDate}T${endTime}`)
      if (!Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime()) && end <= start) {
        nextErrors.endTime = "End must be after start"
      }
    }

    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  const resetForm = () => {
    setEventName("")
    setStartDate("")
    setStartTime("")
    setEndDate("")
    setEndTime("")
    setLocation("")
    setMaxAttendees(null)
    setDescription("")
    setIsRecurring(true)
    setRecurringUnit("Weekly")
    setSelectedTagSlugs([])
    setIsTagPickerOpen(false)
    setLinks([""])
    imagePreviews.forEach((p) => { if (p.startsWith("blob:")) URL.revokeObjectURL(p) })
    setImageFiles([])
    setImagePreviews([])
    setCarouselIndex(0)
    setErrors({})
    setSubmitError(null)
  }

  const handleDialogOpenChange = (nextOpen: boolean) => {
    onOpenChange(nextOpen)
    if (!nextOpen) resetForm()
  }

  const recurrenceUnitToEnum = (unit: "Daily" | "Weekly" | "Monthly"): PostRecurrenceType => {
    const map: Record<string, PostRecurrenceType> = {
      Daily: PostRecurrenceType.DAILY,
      Weekly: PostRecurrenceType.WEEKLY,
      Monthly: PostRecurrenceType.MONTHLY,
    }
    return map[unit] ?? PostRecurrenceType.WEEKLY
  }

  const buildPostBody = (eventDate: string | undefined, recurrenceType: PostRecurrenceType) => {
    const filteredLinks = links.map((l) => l.trim()).filter(Boolean)
    return {
      title: eventName,
      content: description,
      status: PostStatus.DRAFT,
      eventStartAt: eventDate ?? null,
      eventEndAt: endDate && endTime ? `${endDate}T${endTime}:00` : null,
      location: location.trim() || null,
      recurrenceType,
      announceAt: recurrenceType !== PostRecurrenceType.NONE ? (eventDate ?? null) : null,
      links: filteredLinks.length > 0 ? filteredLinks : null,
      maxAttendees: eventDate ? maxAttendees : null,
    }
  }

  const handlePost = async () => {
    setConfirmPostOpen(false)
    setSubmitError(null)

    const eventDate = startDate && startTime ? `${startDate}T${startTime}:00` : undefined
    const recurrenceType = isRecurring ? recurrenceUnitToEnum(recurringUnit) : PostRecurrenceType.NONE

    try {
      if (isEditMode && initialPost) {
        for (const file of imageFiles) {
          await uploadPhotoMutation.mutateAsync({ postId: initialPost.id, file })
        }
        await updatePostMutation.mutateAsync({
          ownerType: PostOwnerType.CLUB,
          ownerId: clubId,
          id: initialPost.id,
          body: { ...buildPostBody(eventDate, recurrenceType), status: PostStatus.PUBLISHED },
        })
        if (selectedTagSlugs.length > 0) {
          await addPostTagsMutation.mutateAsync({ postId: initialPost.id, body: { slugs: selectedTagSlugs } })
        }
      } else {
        const post = await createPostMutation.mutateAsync({
          ownerType: PostOwnerType.CLUB,
          ownerId: clubId,
          body: buildPostBody(eventDate, recurrenceType),
        })
        for (const file of imageFiles) {
          await uploadPhotoMutation.mutateAsync({ postId: post.id, file })
        }
        if (selectedTagSlugs.length > 0) {
          await addPostTagsMutation.mutateAsync({ postId: post.id, body: { slugs: selectedTagSlugs } })
        }
        await updatePostMutation.mutateAsync({
          ownerType: PostOwnerType.CLUB,
          ownerId: clubId,
          id: post.id,
          body: { status: PostStatus.PUBLISHED },
        })
      }
      onOpenChange(false)
      resetForm()
    } catch {
        onOpenChange(true)
        setSubmitError("Failed to create post. Please try again.")
    }
  }

  const handlePostClick = () => {
    if (!validateForm()) return
    onOpenChange(false)
    setConfirmPostOpen(true)
  }

  const handleDraft = async () => {
    setSubmitError(null)
    const eventDate = startDate && startTime ? `${startDate}T${startTime}:00` : undefined
    const recurrenceType = isRecurring ? recurrenceUnitToEnum(recurringUnit) : PostRecurrenceType.NONE

    try {
      if (isEditMode && initialPost) {
        for (const file of imageFiles) {
          await uploadPhotoMutation.mutateAsync({ postId: initialPost.id, file })
        }
        await updatePostMutation.mutateAsync({
          ownerType: PostOwnerType.CLUB,
          ownerId: clubId,
          id: initialPost.id,
          body: buildPostBody(eventDate, recurrenceType),
        })
        if (selectedTagSlugs.length > 0) {
          await addPostTagsMutation.mutateAsync({ postId: initialPost.id, body: { slugs: selectedTagSlugs } })
        }
      } else {
        const post = await createPostMutation.mutateAsync({
          ownerType: PostOwnerType.CLUB,
          ownerId: clubId,
          body: { ...buildPostBody(eventDate, recurrenceType), title: eventName || "Untitled Draft" },
        })
        for (const file of imageFiles) {
          await uploadPhotoMutation.mutateAsync({ postId: post.id, file })
        }
        if (selectedTagSlugs.length > 0) {
          await addPostTagsMutation.mutateAsync({ postId: post.id, body: { slugs: selectedTagSlugs } })
        }
      }
      onOpenChange(false)
      resetForm()
    } catch {
      setSubmitError("Failed to save draft. Please try again.")
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="w-[min(92vw,_900px)] sm:max-w-[900px] max-h-[90vh] overflow-y-auto rounded-xl border-university-accent bg-card p-6 shadow-sm sm:p-8">
          <DialogTitle className="sr-only">{isEditMode ? "Edit event" : "Create club post"}</DialogTitle>
          <div className="mb-4 flex items-center gap-3 pr-8">
            {clubImageUrl
              ? <img src={clubImageUrl} alt={clubName} className="h-12 w-12 rounded-full border object-cover" />
              : <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-university-accent text-sm font-semibold text-white">{clubInitials}</div>
            }
            <p className="max-w-[70%] truncate text-xl font-semibold text-foreground">{clubName}</p>
          </div>

          <div className="space-y-4">
            <div className="group flex items-center gap-2 border-b-2 border-transparent hover:border-border focus-within:border-university-accent/50 transition-colors pb-1">
              <Pencil className="h-5 w-5 shrink-0 text-muted-foreground/50 group-focus-within:text-university-accent transition-colors" />
              <Input
                value={eventName}
                onChange={(event) => { setEventName(event.target.value); clearError("eventName") }}
                placeholder="Event Name *"
                className="h-12 border-none px-0 text-4xl font-bold leading-none text-foreground shadow-none placeholder:text-muted-foreground/40 focus-visible:ring-0 sm:text-5xl"
              />
            </div>
            {errors.eventName ? <p className="text-xs text-red-500">{errors.eventName}</p> : null}

            {/* ── Start / End / Recurring ───────────────────────── */}
            <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-3">
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">Starts <span className="text-university-accent">*</span></p>
                <div className="grid grid-cols-2 gap-1.5">
                  <ThemedDatePicker value={startDate} onChange={(v) => { setStartDate(v); clearError("startDate") }} />
                  <ThemedTimePicker value={startTime} onChange={(v) => { setStartTime(v); clearError("startTime") }} />
                </div>
                {errors.startDate || errors.startTime ? <p className="text-xs text-red-500">{errors.startDate || errors.startTime}</p> : null}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">Ends <span className="text-university-accent">*</span></p>
                <div className="grid grid-cols-2 gap-1.5">
                  <ThemedDatePicker value={endDate} onChange={(v) => { setEndDate(v); clearError("endDate") }} />
                  <ThemedTimePicker value={endTime} onChange={(v) => { setEndTime(v); clearError("endTime") }} />
                </div>
                {errors.endDate || errors.endTime ? <p className="text-xs text-red-500">{errors.endDate || errors.endTime}</p> : null}
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">Recurring</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsRecurring((v) => !v)}
                    className={`relative h-7 w-12 shrink-0 overflow-hidden rounded-full transition-colors ${isRecurring ? "bg-university-accent" : "bg-muted-foreground/30"}`}
                    aria-pressed={isRecurring}
                  >
                    <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${isRecurring ? "left-6" : "left-1"}`} />
                  </button>
                  <div className={`flex flex-1 min-h-9 rounded-md border bg-card p-0.5 transition-opacity ${isRecurring ? "border-university-accent/40" : "border-border opacity-40 pointer-events-none"}`}>
                    {(["Daily", "Weekly", "Monthly"] as const).map((option) => (
                      <button key={option} type="button" onClick={() => setRecurringUnit(option)}
                        className={`flex-1 rounded-sm px-2.5 py-1 text-sm font-medium transition-colors ${recurringUnit === option && isRecurring ? "bg-university-accent text-white" : "text-university-accent/80 hover:bg-university-accent/10"}`}>
                        {option}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* ── Location ──────────────────────────────────────── */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-foreground">Location <span className="text-university-accent">*</span></p>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0 text-university-accent" />
                <Input
                  value={location}
                  onChange={(e) => { setLocation(e.target.value); clearError("location") }}
                  placeholder="ENG 228"
                  className="h-9 rounded-md border-border text-sm placeholder:text-muted-foreground focus-visible:border-university-accent focus-visible:ring-university-accent/20"
                />
              </div>
              {errors.location ? <p className="text-xs text-red-500">{errors.location}</p> : null}
            </div>

            {startDate && startTime && (
              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">Max Attendees</p>
                <Input
                  type="number"
                  min={1}
                  step={1}
                  value={maxAttendees ?? ""}
                  onChange={(e) => {
                    const next = e.target.value
                    if (!next) {
                      setMaxAttendees(null)
                      return
                    }
                    const parsed = Number.parseInt(next, 10)
                    if (Number.isNaN(parsed)) {
                      setMaxAttendees(null)
                      return
                    }
                    setMaxAttendees(Math.max(1, parsed))
                  }}
                  placeholder="Unlimited"
                  className="h-9 rounded-md border-border text-sm placeholder:text-muted-foreground focus-visible:border-university-accent focus-visible:ring-university-accent/20"
                />
                <p className="text-xs text-muted-foreground">Leave blank for no limit</p>
              </div>
            )}

            {/* ── Description ───────────────────────────────────── */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-foreground">Description <span className="text-university-accent">*</span></p>
            <Textarea
              value={description}
              onChange={(e) => { setDescription(e.target.value); clearError("description") }}
              placeholder="Give a brief description of your event, including any details that attendees should know!"
              className="min-h-36 resize-none text-sm focus-visible:border-university-accent focus-visible:ring-university-accent/20"
            />
            {errors.description ? <p className="-mt-2 text-xs text-red-500">{errors.description}</p> : null}
            </div>

            {/* ── Image upload area ──────────────────────────────── */}
            <div className="space-y-2">
              <p className="text-sm font-semibold text-foreground">Event Image <span className="text-university-accent">*</span></p>
            <div
              onClick={() => imageInputRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setIsDragActive(true) }}
              onDragLeave={() => setIsDragActive(false)}
              onDrop={handleImageDrop}
              className={`relative flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed p-8 text-center transition-colors ${isDragActive ? "border-university-accent bg-university-accent/10" : "border-university-accent/60 bg-university-accent/5 hover:bg-university-accent/10"}`}
            >
              {imagePreviews.length > 0 ? (
                <div className="w-full space-y-3" onClick={(e) => e.stopPropagation()}>
                  <div className="relative flex items-center justify-center">
                    <img
                      src={imagePreviews[carouselIndex]}
                      alt={`Preview ${carouselIndex + 1}`}
                      className="max-h-48 rounded-lg object-contain"
                    />
                    <button
                      type="button"
                      onClick={(e) => removeImageAt(carouselIndex, e)}
                      className="absolute top-1 right-1 rounded-full bg-card/90 p-1.5 text-muted-foreground shadow-sm hover:text-university-accent"
                    >
                      <X className="h-4 w-4" />
                    </button>
                    {imagePreviews.length > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setCarouselIndex((i) => Math.max(0, i - 1)) }}
                          disabled={carouselIndex === 0}
                          className="absolute left-1 top-1/2 -translate-y-1/2 rounded-full bg-card/90 p-1 shadow disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); setCarouselIndex((i) => Math.min(imagePreviews.length - 1, i + 1)) }}
                          disabled={carouselIndex === imagePreviews.length - 1}
                          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-full bg-card/90 p-1 shadow disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                  <div className="flex gap-2 justify-center flex-wrap">
                    {imagePreviews.map((p, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={(e) => { e.stopPropagation(); setCarouselIndex(i) }}
                        className={`w-12 h-12 rounded-md overflow-hidden border-2 transition-all flex-shrink-0 ${i === carouselIndex ? "border-university-accent" : "border-transparent opacity-60"}`}
                      >
                        <img src={p} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); imageInputRef.current?.click() }}
                      className="w-12 h-12 rounded-md border-2 border-dashed border-university-accent/40 flex items-center justify-center text-university-accent hover:bg-university-accent/10 flex-shrink-0"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {imagePreviews.length} photo{imagePreviews.length !== 1 ? "s" : ""} selected · click + to add more
                  </p>
                </div>
              ) : (
                <>
                  <Upload className="h-8 w-8 text-university-accent" />
                  <p className="text-sm font-bold text-foreground">Drag and Drop Images Here</p>
                  <p className="text-sm text-muted-foreground">or <span className="font-bold text-foreground">browse files</span></p>
                  <p className="text-xs text-muted-foreground">PNG, JPG, JPEG accepted</p>
                  <p className="text-xs text-muted-foreground mt-1">Best quality: <span className="font-semibold">1080 × 1080 px</span> (square) or <span className="font-semibold">1080 × 1350 px</span> (portrait)</p>
                </>
              )}
            </div>
            <input ref={imageInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
            {errors.image ? <p className="text-xs text-red-500">{errors.image}</p> : null}
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold text-foreground">Links <span className="font-normal text-muted-foreground">(optional)</span></p>
              {links.map((link, index) => (
                <div key={index} className="flex items-center gap-2">
                  <Link className="h-4 w-4 shrink-0 text-university-accent" />
                  <Input
                    value={link}
                    onChange={(e) => { const next = [...links]; next[index] = e.target.value; setLinks(next); clearError("links") }}
                    placeholder="https://example.com"
                    className="h-9 rounded-md border-border text-sm placeholder:text-muted-foreground focus-visible:border-university-accent focus-visible:ring-university-accent/20"
                  />
                  {(links.length > 1 || link !== "") && (
                    <button
                      type="button"
                      onClick={() => { const next = links.filter((_, i) => i !== index); setLinks(next.length > 0 ? next : [""]) }}
                      className="rounded-full p-1 text-muted-foreground hover:text-university-accent"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
              {errors.links ? <p className="text-xs text-red-500">{errors.links}</p> : null}
              <button type="button" onClick={() => setLinks((prev) => [...prev, ""])} className="flex items-center gap-1 text-xs text-university-accent hover:underline">
                <Plus className="h-3 w-3" /> Add link
              </button>
            </div>

            {isTagPickerOpen && (
              <div className="flex flex-wrap gap-2 rounded-xl border border-university-accent/30 bg-university-accent/5 p-3">
                {availableTags.map((tag) => (
                  <button
                    key={tag.slug}
                    type="button"
                    onClick={() => toggleTag(tag.slug)}
                    className={`rounded-full border px-3 py-1 text-sm transition-colors ${selectedTagSlugs.includes(tag.slug) ? "border-university-accent bg-university-accent text-white" : "border-university-accent/40 text-university-accent hover:bg-university-accent/10"}`}
                  >
                    {tag.name}
                  </button>
                ))}
              </div>
            )}

            <div className="border-t border-border pt-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsTagPickerOpen((v) => !v)}
                  className={`flex items-center gap-1 rounded-full border px-3 py-1 text-sm transition-colors ${isTagPickerOpen ? "border-university-accent bg-university-accent text-white" : "border-university-accent/40 bg-university-accent/5 text-university-accent hover:bg-university-accent/10"}`}
                >
                  Tags <Plus className="h-3 w-3" />
                </button>
                {selectedTagSlugs.map((slug) => {
                  const tag = availableTags.find((t) => t.slug === slug)
                  return (
                    <span key={slug} className="flex items-center gap-1 rounded-full bg-university-accent px-3 py-1 text-sm text-white">
                      {tag?.name ?? slug}
                      <button type="button" onClick={() => toggleTag(slug)} className="rounded-full p-0.5 hover:bg-white/20">
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )
                })}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={handleDraft}
                  disabled={createPostMutation.isPending || uploadPhotoMutation.isPending || updatePostMutation.isPending}
                  className="h-9 rounded-md border-university-accent/40 px-4 text-sm text-university-accent hover:bg-university-accent/10"
                >
                  {createPostMutation.isPending && !updatePostMutation.isPending ? "Saving…" : "Save as Draft"}
                </Button>
                <Button
                  onClick={handlePostClick}
                  disabled={createPostMutation.isPending || uploadPhotoMutation.isPending || updatePostMutation.isPending}
                  className="h-9 rounded-md bg-university-accent px-6 text-sm hover:bg-university-accent/90"
                >
                  {updatePostMutation.isPending ? "Publishing…" : createPostMutation.isPending ? "Creating…" : "Post"}
                </Button>
              </div>
            </div>
            {submitError ? <p className="text-xs text-red-500">{submitError}</p> : null}
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmationModal
        open={confirmPostOpen}
        title="Publish this post?"
        message="Once published, this post cannot be edited or deleted. You can save it as a draft first if you'd like to review it later."
        confirmLabel="Publish"
        cancelLabel="Save as Draft"
        onConfirm={() => handlePost()}
        onCancel={() => {
          setConfirmPostOpen(false)
          onOpenChange(true)
        }}
        variant="default"
      />
    </>
  )
}
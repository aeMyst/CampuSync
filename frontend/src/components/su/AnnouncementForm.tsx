import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ThemedDatePicker, ThemedTimePicker } from "@/components/ui/themed-date-picker";
import { AlertTriangle, X } from "lucide-react";
import { type AnnouncementDraftInput, type AnnouncementItem } from "@/types/su";

const splitAnnounceAt = (value: string) => {
  const [date = "", time = ""] = value.split("T");
  return { date, time: time.slice(0, 5) };
};

interface AnnouncementFormProps {
  announcement: AnnouncementItem | null;
  onPost: (payload: AnnouncementDraftInput) => void;
  onSaveDraft: (payload: AnnouncementDraftInput) => void;
  onClose: () => void;
}

export default function AnnouncementForm({
  announcement,
  onPost,
  onSaveDraft,
  onClose,
}: AnnouncementFormProps) {
  const [title, setTitle] = useState(announcement?.title ?? "");
  const [description, setDescription] = useState(announcement?.description ?? "");
  const today = new Date().toISOString().slice(0, 10);
  const [date, setDate] = useState(() => splitAnnounceAt(announcement?.announceAt ?? "").date);
  const [time, setTime] = useState(() => splitAnnounceAt(announcement?.announceAt ?? "").time);
  const [links, setLinks] = useState<string[]>(announcement?.links ?? []);
  const [linkInput, setLinkInput] = useState("");
  const [showPostConfirm, setShowPostConfirm] = useState(false);
  const [postError, setPostError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(announcement?.title ?? "");
    setDescription(announcement?.description ?? "");
    const parts = splitAnnounceAt(announcement?.announceAt ?? "");
    setDate(parts.date);
    setTime(parts.time);
    setLinks(announcement?.links ?? []);
    setLinkInput("");
  }, [announcement]);

  const addLink = () => {
    if (!linkInput.trim()) return;
    setLinks((prev) => [...prev, linkInput.trim()]);
    setLinkInput("");
  };

  const removeLink = (index: number) => {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  };

  const announceAt = date && time ? `${date}T${time}` : "";

  const validateForPost = (): string | null => {
    if (!date || !time) return "Please set a date and time before posting.";
    const t = new Date(`${date}T${time}`);
    if (isNaN(t.getTime())) return "Invalid date or time.";
    if (t <= new Date()) return "The announcement time must be in the future.";
    return null;
  };

  const payload: AnnouncementDraftInput = {
    id: announcement?.id,
    title,
    description,
    announceAt,
    links,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      onClick={onClose}
    >
      <Card
        className="w-full max-w-3xl border-university-accent"
        onClick={(event) => event.stopPropagation()}
      >
        <CardHeader className="relative">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute right-4 top-4 h-10 w-10 text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
            onClick={onClose}
            aria-label="Close form"
          >
            <X className="h-6 w-6" />
          </Button>
          <CardTitle className="text-3xl text-center text-university-accent">
            Create Announcement
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <Label className="text-university-accent">Title</Label>
            <Input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Announcement title"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-university-accent">Description</Label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={5}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-university-accent">Announcement Time</Label>
            <div className="grid grid-cols-2 gap-2">
              <ThemedDatePicker
                  minDate={today} value={date} onChange={setDate} />
              <ThemedTimePicker value={time} onChange={setTime} />
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-university-accent">Links</Label>
            <div className="flex flex-wrap gap-2">
              {links.map((link, index) => (
                <div
                  key={`${link}-${index}`}
                  className="inline-flex items-center gap-2 rounded-md border border-university-accent/40 px-3 py-1.5 text-sm text-university-accent"
                >
                  <span className="max-w-56 truncate">{link}</span>
                  <button
                    type="button"
                    aria-label={`Remove link ${index + 1}`}
                    className="inline-flex h-5 w-5 items-center justify-center rounded text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
                    onClick={() => removeLink(index)}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={linkInput}
                onChange={(event) => setLinkInput(event.target.value)}
                placeholder="https://..."
              />
              <Button
                type="button"
                className="bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
                onClick={addLink}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            {postError && (
              <p className="w-full text-right text-sm text-red-500">{postError}</p>
            )}
            <Button
              type="button"
              variant="outline"
              className="border-university-accent text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
              onClick={() => {
                onSaveDraft(payload);
                onClose();
              }}
            >
              Save as Draft
            </Button>
            <Button
              type="button"
              className="bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
              onClick={() => {
                const err = validateForPost();
                if (err) { setPostError(err); return; }
                setPostError(null);
                setShowPostConfirm(true);
              }}
            >
              Post Announcement
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Post confirmation modal */}
      {showPostConfirm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setShowPostConfirm(false)}
        >
          <Card
            className="w-full max-w-md border-university-accent"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-university-accent">
                <AlertTriangle className="h-5 w-5" />
                Confirm Post
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-gray-700">
                Once an announcement is posted it <span className="font-semibold">cannot be edited or deleted</span>. Are you sure you want to post this announcement?
              </p>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className="border-university-accent text-university-accent hover:bg-university-accent/10 hover:text-university-accent"
                  onClick={() => setShowPostConfirm(false)}
                >
                  Go Back
                </Button>
                <Button
                  type="button"
                  className="bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
                  onClick={() => {
                    setShowPostConfirm(false);
                    onPost(payload);
                    onClose();
                  }}
                >
                  Yes, Post It
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
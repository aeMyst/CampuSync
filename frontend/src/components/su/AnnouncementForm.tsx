import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarDays, X } from "lucide-react";
import { type AnnouncementDraftInput, type AnnouncementItem } from "@/types/su";

interface AnnouncementFormProps {
  announcement: AnnouncementItem | null;
  onPost: (payload: AnnouncementDraftInput) => void;
  onClose: () => void;
}

export default function AnnouncementForm({
  announcement,
  onPost,
  onClose,
}: AnnouncementFormProps) {
  const [title, setTitle] = useState(announcement?.title ?? "");
  const [description, setDescription] = useState(announcement?.description ?? "");
  const [announceAt, setAnnounceAt] = useState(announcement?.announceAt ?? "");
  const [links, setLinks] = useState<string[]>(announcement?.links ?? []);
  const [linkInput, setLinkInput] = useState("");

  useEffect(() => {
    setTitle(announcement?.title ?? "");
    setDescription(announcement?.description ?? "");
    setAnnounceAt(announcement?.announceAt ?? "");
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
            Student Union Announcement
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
            <Input
              type="datetime-local"
              value={announceAt}
              onChange={(event) => setAnnounceAt(event.target.value)}
              className="border-university-accent/40 text-university-accent focus-visible:border-university-accent focus-visible:ring-university-accent/30"
            />
          </div>

          <div className="space-y-3">
            <Label className="text-university-accent">Links</Label>
            <div className="flex flex-wrap gap-2">
              {links.map((link, index) => (
                <Button
                  key={`${link}-${index}`}
                  type="button"
                  size="sm"
                  variant="outline"
                  className="border-university-accent/40 text-university-accent"
                  onClick={() => removeLink(index)}
                >
                  {link} ×
                </Button>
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
                className="bg-university-accent text-white hover:bg-university-accent/90"
                onClick={addLink}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-university-accent text-university-accent"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-university-accent text-white hover:bg-university-accent/90"
              onClick={() => {
                onPost(payload);
                onClose();
              }}
            >
              Post Announcement
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
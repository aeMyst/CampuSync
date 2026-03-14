import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type AnnouncementDraftInput, type AnnouncementItem } from "@/types/su";

interface AnnouncementFormProps {
  announcement: AnnouncementItem | null;
  onPost: (payload: AnnouncementDraftInput) => void;
  onSaveDraft: (payload: AnnouncementDraftInput) => void;
  onClose: () => void;
}

const mapToPayload = (
  announcement: AnnouncementItem | null,
  title: string,
  description: string,
  announceAt: string,
  links: string[]
): AnnouncementDraftInput => ({
  id: announcement?.id,
  title,
  description,
  announceAt,
  links,
});

const isNonEmptyDraft = (payload: AnnouncementDraftInput) =>
  payload.title.trim() ||
  payload.description.trim() ||
  payload.announceAt.trim() ||
  payload.links.some((link) => link.trim());

export default function AnnouncementForm({
  announcement,
  onPost,
  onSaveDraft,
  onClose,
}: AnnouncementFormProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [announceAt, setAnnounceAt] = useState("");
  const [links, setLinks] = useState<string[]>([]);
  const [linkInput, setLinkInput] = useState("");

  useEffect(() => {
    setTitle(announcement?.title ?? "");
    setDescription(announcement?.description ?? "");
    setAnnounceAt(announcement?.announceAt ?? "");
    setLinks(announcement?.links ?? []);
    setLinkInput("");
  }, [announcement]);

  const addLink = () => {
    const nextLink = linkInput.trim();
    if (!nextLink) {
      return;
    }

    setLinks((prev) => [...prev, nextLink]);
    setLinkInput("");
  };

  const removeLink = (index: number) => {
    setLinks((prev) => prev.filter((_, linkIndex) => linkIndex !== index));
  };

  const payload = mapToPayload(announcement, title, description, announceAt, links);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
      <Card className="w-full max-w-3xl border-university-accent">
        <CardHeader>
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
            />
          </div>

          <div className="space-y-3">
            <Label className="text-university-accent">Links</Label>
            <div className="space-y-1">
              {links.map((link, index) => (
                <div key={index} className="flex items-center gap-2">
                  <span className="flex-1 text-sm text-gray-700 truncate">{link}</span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-university-accent text-university-accent"
                    onClick={() => removeLink(index)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={linkInput}
                onChange={(event) => setLinkInput(event.target.value)}
                placeholder="https://..."
              />
              <Button type="button" onClick={addLink}>
                Add
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-university-accent text-university-accent"
              onClick={() => {
                if (isNonEmptyDraft(payload)) {
                  onSaveDraft(payload);
                }
                onClose();
              }}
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
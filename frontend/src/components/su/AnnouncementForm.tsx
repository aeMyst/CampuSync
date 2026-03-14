import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type AnnouncementItem } from "@/types/su";

interface AnnouncementFormProps {
  announcement: AnnouncementItem | null;
  onPost: (payload: { title: string }) => void;
  onClose: () => void;
}

export default function AnnouncementForm({
  announcement,
  onPost,
  onClose,
}: AnnouncementFormProps) {
  const [title, setTitle] = useState(announcement?.title ?? "");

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
                onPost({ title });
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
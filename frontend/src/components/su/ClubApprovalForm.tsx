import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { Label } from "@/components/ui/label";
import { X } from "lucide-react";
import { type ClubApprovalItem, type SocialLink } from "@/types/su";

export interface ClubApprovalFormPayload {
  id: string;
  name: string;
  acronym: string;
  description: string;
  categories: string[];
  socialLinks: SocialLink[];
}

interface ClubApprovalFormProps {
  club: ClubApprovalItem | null;
  onApprove: (payload: ClubApprovalFormPayload) => void;
  onDecline: (payload: ClubApprovalFormPayload) => void;
  onClose: () => void;
}

export default function ClubApprovalForm({
  club,
  onApprove,
  onDecline,
  onClose,
}: ClubApprovalFormProps) {
  const [isDeclineConfirmOpen, setIsDeclineConfirmOpen] = useState(false);

  if (!club) return null;

  const payload: ClubApprovalFormPayload = {
    id: club.id,
    name: club.name,
    acronym: club.acronym,
    description: club.description,
    categories: club.categories,
    socialLinks: club.socialLinks,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
      onClick={onClose}
    >
      <Card
        className="w-full max-w-4xl border-university-accent"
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
          <CardTitle className="text-3xl text-university-accent text-center">
            Club Approval Form
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-university-accent">Club Name</Label>
              <p className="rounded-md border border-input bg-muted/40 px-3 py-2 text-sm">{club.name}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-university-accent">Club Acronym</Label>
              <p className="rounded-md border border-input bg-muted/40 px-3 py-2 text-sm">{club.acronym}</p>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-university-accent">Club Description</Label>
            <p className="w-full rounded-md border border-input bg-muted/40 px-3 py-2 text-sm whitespace-pre-wrap">{club.description}</p>
          </div>

          <div className="space-y-3">
            <Label className="text-university-accent">Categories</Label>
            {club.categories.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {club.categories.map((category, index) => (
                  <span
                    key={`${category}-${index}`}
                    className="rounded-full border border-university-accent/40 px-3 py-1 text-sm text-university-accent"
                  >
                    {category}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No categories specified.</p>
            )}
          </div>

          <div className="space-y-3">
            <Label className="text-university-accent">Social Links</Label>
            {club.socialLinks.length > 0 ? (
              <div className="grid gap-2 md:grid-cols-3">
                {club.socialLinks.map((link) => (
                  <div
                    key={link.id}
                    className="rounded-md border border-university-accent/30 px-3 py-2"
                  >
                    <p className="text-xs text-gray-500">{link.label}</p>
                    <p className="text-sm text-university-accent truncate">{link.value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No social links provided.</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              className="bg-red-100 text-red-700 border-red-300 hover:bg-red-100 hover:text-red-700"
              onClick={() => setIsDeclineConfirmOpen(true)}
            >
              Reject
            </Button>
            <Button
              type="button"
              className="bg-green-600 text-white hover:bg-green-600/90 hover:text-white"
              onClick={() => { onApprove(payload); onClose(); }}
            >
              Approve
            </Button>
          </div>
        </CardContent>
      </Card>

      <ConfirmationModal
        open={isDeclineConfirmOpen}
        title="Confirm Rejection"
        message="Are you sure you want to reject this club?"
        confirmLabel="Reject"
        cancelLabel="Cancel"
        variant="danger"
        onCancel={() => setIsDeclineConfirmOpen(false)}
        onConfirm={() => {
          setIsDeclineConfirmOpen(false);
          onDecline(payload);
          onClose();
        }}
      />
    </div>
  );
}
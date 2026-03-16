import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import ConfirmationModal from "@/components/ui/confirmation-modal";
import { Input } from "@/components/ui/input";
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

const buildPayload = (
  club: ClubApprovalItem,
  name: string,
  acronym: string,
  description: string,
  categories: string[],
  socialLinks: SocialLink[]
): ClubApprovalFormPayload => ({
  id: club.id,
  name,
  acronym,
  description,
  categories,
  socialLinks,
});

export default function ClubApprovalForm({
  club,
  onApprove,
  onDecline,
  onClose,
}: ClubApprovalFormProps) {
  const [name, setName] = useState("");
  const [acronym, setAcronym] = useState("");
  const [description, setDescription] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [categoryInput, setCategoryInput] = useState("");
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
  const [socialLabel, setSocialLabel] = useState("");
  const [socialValue, setSocialValue] = useState("");
  const [isDeclineConfirmOpen, setIsDeclineConfirmOpen] = useState(false);

  useEffect(() => {
    if (!club) return;
    setName(club.name);
    setAcronym(club.acronym);
    setDescription(club.description);
    setCategories(club.categories);
    setSocialLinks(club.socialLinks);
    setCategoryInput("");
    setSocialLabel("");
    setSocialValue("");
  }, [club]);

  if (!club) return null;

  const addCategory = () => {
    const nextCategory = categoryInput.trim();
    if (!nextCategory) return;
    setCategories((prev) => [...prev, nextCategory]);
    setCategoryInput("");
  };

  const removeCategory = (index: number) => {
    setCategories((prev) => prev.filter((_, i) => i !== index));
  };

  const addSocialLink = () => {
    const nextLabel = socialLabel.trim();
    const nextValue = socialValue.trim();
    if (!nextLabel || !nextValue) return;
    setSocialLinks((prev) => [
      ...prev,
      { id: crypto.randomUUID(), label: nextLabel, value: nextValue },
    ]);
    setSocialLabel("");
    setSocialValue("");
  };

  const removeSocialLink = (id: string) => {
    setSocialLinks((prev) => prev.filter((link) => link.id !== id));
  };

  const payload = buildPayload(club, name, acronym, description, categories, socialLinks);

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
              <Input value={name} onChange={(event) => setName(event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label className="text-university-accent">Club Acronym</Label>
              <Input
                value={acronym}
                onChange={(event) => setAcronym(event.target.value.toUpperCase())}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-university-accent">Club Description</Label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
              rows={4}
            />
          </div>

          <div className="space-y-3">
            <Label className="text-university-accent">Categories</Label>
            <div className="flex flex-wrap gap-2">
              {categories.map((category, index) => (
                <Button
                  key={`${category}-${index}`}
                  variant="outline"
                  size="sm"
                  className="border-university-accent/40 text-university-accent hover:text-university-accent hover:bg-university-accent/10"
                  onClick={() => removeCategory(index)}
                >
                  {category} ×
                </Button>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={categoryInput}
                onChange={(event) => setCategoryInput(event.target.value)}
                placeholder="Add category"
              />
              <Button
                type="button"
                className="bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
                onClick={addCategory}
              >
                Add
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-university-accent">Social Links</Label>
            <div className="grid gap-2 md:grid-cols-3">
              {socialLinks.map((link) => (
                <div
                  key={link.id}
                  className="rounded-md border border-university-accent/30 px-3 py-2"
                >
                  <p className="text-xs text-gray-500">{link.label}</p>
                  <p className="text-sm text-university-accent truncate">{link.value}</p>
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto p-0 text-xs text-university-accent hover:text-university-accent/90"
                    onClick={() => removeSocialLink(link.id)}
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
            <div className="grid gap-2 md:grid-cols-3">
              <Input
                value={socialLabel}
                onChange={(event) => setSocialLabel(event.target.value)}
                placeholder="Label (e.g. Discord)"
              />
              <Input
                value={socialValue}
                onChange={(event) => setSocialValue(event.target.value)}
                placeholder="Value"
                className="md:col-span-2"
              />
            </div>
            <Button
              type="button"
              className="bg-university-accent text-white hover:bg-university-accent/90 hover:text-white"
              onClick={addSocialLink}
            >
              Add Social Link
            </Button>
          </div>

          <div className="flex flex-wrap gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              className="border-red-500 text-red-500 hover:bg-red-500/10 hover:text-red-500"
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
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type ClubApprovalItem } from "@/types/su";

export interface ClubApprovalFormPayload {
  id: string;
  name: string;
  acronym: string;
  description: string;
  categories: string[];
}

interface ClubApprovalFormProps {
  club: ClubApprovalItem | null;
  onApprove: (payload: ClubApprovalFormPayload) => void;
  onDecline: (payload: ClubApprovalFormPayload) => void;
  onCancel: (payload: ClubApprovalFormPayload) => void;
  onClose: () => void;
}

export default function ClubApprovalForm({
  club,
  onApprove,
  onDecline,
  onCancel,
  onClose,
}: ClubApprovalFormProps) {
  const [name, setName] = useState("");
  const [acronym, setAcronym] = useState("");
  const [description, setDescription] = useState("");
  const [categories, setCategories] = useState<string[]>([]);
  const [categoryInput, setCategoryInput] = useState("");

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

  const payload: ClubApprovalFormPayload = { id: club.id, name, acronym, description, categories };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4">
      <Card className="w-full max-w-4xl border-university-accent">
        <CardHeader>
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
                  className="border-university-accent/40 text-university-accent"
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
              <Button type="button" onClick={addCategory}>
                Add
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              className="border-university-accent text-university-accent"
              onClick={() => { onCancel(payload); onClose(); }}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              className="border-red-500 text-red-500 hover:bg-red-500/10"
              onClick={() => { onDecline(payload); onClose(); }}
            >
              Decline
            </Button>
            <Button
              type="button"
              className="bg-green-600 text-white hover:bg-green-600/90"
              onClick={() => { onApprove(payload); onClose(); }}
            >
              Approve
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
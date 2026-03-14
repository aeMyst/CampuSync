import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { type ClubApprovalItem } from "@/types/su";

export interface ClubApprovalFormPayload {
  id: string;
  name: string;
  acronym: string;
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

  if (!club) return null;

  const payload: ClubApprovalFormPayload = { id: club.id, name, acronym };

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
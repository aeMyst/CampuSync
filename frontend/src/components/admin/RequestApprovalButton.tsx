import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { approveUniversity, denyUniversity } from "@/api/university/universityApi";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";

const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

function isValidHex(hex: string): boolean {
  const trimmed = hex.trim().toUpperCase();
  const withHash = trimmed.startsWith("#") ? trimmed : `#${trimmed}`;
  return HEX_REGEX.test(withHash);
}

function normalizeHex(hex: string): string {
  let trimmed = hex.trim().toUpperCase();
  if (trimmed && !trimmed.startsWith("#")) {
    trimmed = `#${trimmed}`;
  }
  return trimmed;
}

interface RequestApprovalButtonProps {
  universityId: string;
  universityName: string;
  onSuccess?: () => void;
}

const DEFAULT_ACCENT = "#FFFFFF";

export default function RequestApprovalButton({ universityId, universityName, onSuccess }: RequestApprovalButtonProps) {
  const [open, setOpen] = useState(false);
  const [accentHex, setAccentHex] = useState(DEFAULT_ACCENT);
  const [denyReason, setDenyReason] = useState("");
  // `mode` drives which confirmation UI is shown inside the dialog:
  //   null      — initial state, showing both Approve and Decline buttons
  //   "approve" — approve mutation is in flight
  //   "deny"    — deny reason input is revealed and deny mutation may be in flight
  const [mode, setMode] = useState<"approve" | "deny" | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setAccentHex(DEFAULT_ACCENT);
      setDenyReason("");
      setMode(null);
      setApiError(null);
    }
  }, [open]);

  const approveMutation = useMutation({
    mutationFn: () => approveUniversity(universityId),
    onSuccess: () => {
      setOpen(false);
      onSuccess?.();
    },
    onError: (err) => setApiError(getApiErrorMessage(err)),
  });

  const denyMutation = useMutation({
    mutationFn: () => denyUniversity(universityId, denyReason),
    onSuccess: () => {
      setOpen(false);
      onSuccess?.();
    },
    onError: (err) => setApiError(getApiErrorMessage(err)),
  });

  const handleApprove = () => {
    const hex = normalizeHex(accentHex);
    if (isValidHex(hex)) {
      setMode("approve");
      approveMutation.mutate();
    }
  };

  const handleDecline = () => {
    if (denyReason.trim()) {
      setMode("deny");
      denyMutation.mutate();
    }
  };

  const canApprove = isValidHex(accentHex);
  const isLoading = approveMutation.isPending || denyMutation.isPending;

  const badgeClass = "inline-flex cursor-pointer items-center justify-center rounded-md px-4 py-2 text-xs font-bold bg-amber-500 text-white transition-opacity hover:opacity-90";

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogTrigger asChild>
        <button
          type="button"
          className={badgeClass}
        >
          Pending
        </button>
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Review {universityName}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">Approving this request will add the university to the platform. They will be able to create and manage clubs.</p>

        {apiError && <p className="text-sm text-red-600">{apiError}</p>}

        <div className="space-y-2">
          <Label htmlFor="accent-hex">University accent colour (hex)</Label>
          <Input
            id="accent-hex"
            type="text"
            value={accentHex}
            onChange={(e) => setAccentHex(e.target.value.toUpperCase())}
            placeholder="#EF6F6C"
            className="font-mono"
          />
        </div>

        {mode === "deny" && (
          <div className="space-y-2">
            <Label htmlFor="deny-reason">Reason for declining</Label>
            <Input
              id="deny-reason"
              type="text"
              value={denyReason}
              onChange={(e) => setDenyReason(e.target.value)}
              placeholder="Enter reason…"
            />
          </div>
        )}

        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <div className="flex gap-2">
            {mode !== "deny" ? (
              <Button
                variant="outline"
                className="border-red-500/60 text-red-700 hover:bg-red-50 hover:text-red-800"
                onClick={() => setMode("deny")}
                disabled={isLoading}
              >
                Decline
              </Button>
            ) : (
              <Button
                variant="outline"
                className="border-red-500/60 text-red-700 hover:bg-red-50 hover:text-red-800"
                onClick={handleDecline}
                disabled={isLoading || !denyReason.trim()}
              >
                {denyMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Decline"}
              </Button>
            )}
            <Button
              className="bg-admin-accent text-white hover:bg-admin-accent/90"
              onClick={handleApprove}
              disabled={!canApprove || isLoading}
            >
              {approveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Approve"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { approveUniversity, denyUniversity } from "@/api/university/universityApi";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";

interface RequestApprovalButtonProps {
  universityId: string;
  universityName: string;
  requestedUserEmail?: string | null;
  color?: string | null;
  onSuccess?: () => void;
}

export default function RequestApprovalButton({ universityId, universityName, requestedUserEmail, color, onSuccess }: RequestApprovalButtonProps) {
  const [open, setOpen] = useState(false);
  const [denyReason, setDenyReason] = useState("");
  const [mode, setMode] = useState<"approve" | "deny" | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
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
    setMode("approve");
    approveMutation.mutate();
  };

  const handleDecline = () => {
    if (denyReason.trim()) {
      setMode("deny");
      denyMutation.mutate();
    }
  };

  const isLoading = approveMutation.isPending || denyMutation.isPending;

  const badgeClass = "inline-flex cursor-pointer items-center justify-center rounded-md px-4 py-2 text-xs font-bold bg-pending text-white transition-opacity hover:opacity-90";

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
        <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm space-y-1.5">
          {requestedUserEmail && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground w-20 shrink-0">Requester</span>
              <span className="font-medium">{requestedUserEmail}</span>
            </div>
          )}
          {color && (
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground w-20 shrink-0">Accent</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-4 w-4 rounded-full border border-border" style={{ backgroundColor: color }} />
                <span className="font-mono text-xs">{color}</span>
              </span>
            </div>
          )}
        </div>
        <p className="text-sm text-muted-foreground">Approving this request will add the university to the platform. They will be able to create and manage clubs.</p>

        {apiError && <p className="text-sm text-red-600">{apiError}</p>}

        {mode === "deny" && (
          <div className="space-y-2">
            <Label htmlFor="deny-reason">Reason for declining</Label>
            <Textarea
              id="deny-reason"
              value={denyReason}
              onChange={(e) => setDenyReason(e.target.value)}
              placeholder="Enter reason…"
              rows={3}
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
            {mode !== "deny" && (
              <Button
                className="bg-admin-accent text-white hover:bg-admin-accent/90"
                onClick={handleApprove}
                disabled={isLoading}
              >
                {approveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Approve"}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

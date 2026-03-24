import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
  universityName: string;
  onApprove?: (accent: string) => void;
  onDecline?: () => void;
}

const DEFAULT_ACCENT = "#FFFFFF";

export default function RequestApprovalButton({
  universityName,
  onApprove,
  onDecline,
}: RequestApprovalButtonProps) {
  const [open, setOpen] = useState(false);
  const [accentHex, setAccentHex] = useState(DEFAULT_ACCENT);

  useEffect(() => {
    if (open) {
      setAccentHex(DEFAULT_ACCENT);
    }
  }, [open]);

  const handleApprove = () => {
    const hex = normalizeHex(accentHex);
    if (isValidHex(hex)) {
      onApprove?.(hex);
      setOpen(false);
    }
  };

  const handleDecline = () => {
    onDecline?.();
    setOpen(false);
  };

  const canApprove = isValidHex(accentHex);

  const badgeClass =
    "inline-flex cursor-pointer items-center justify-center rounded-md px-4 py-2 text-xs font-bold bg-amber-500 text-white transition-opacity hover:opacity-90";

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={badgeClass}>
          Pending
        </button>
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Approve {universityName}?</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Approving this request will add the university to the platform. They will be able to create and manage clubs.
        </p>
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
        <DialogFooter className="flex-col-reverse gap-2 sm:flex-row sm:justify-between">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="border-red-500/60 text-red-700 hover:bg-red-50 hover:text-red-800"
              onClick={handleDecline}
            >
              Decline
            </Button>
            <Button
              className="bg-admin-accent text-white hover:bg-admin-accent/90"
              onClick={handleApprove}
              disabled={!canApprove}
            >
              Approve
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

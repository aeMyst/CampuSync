import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Status = "Active" | "Deactivated";

const statusStyles: Record<Status, string> = {
  Active: "bg-green-600 text-white",
  Deactivated: "bg-admin-accent text-white",
};

interface StatusBadgeProps {
  status: Status;
  universityName: string;
  onDeactivate?: () => void;
  className?: string;
}

export default function StatusBadge({
  status,
  universityName,
  onDeactivate,
  className,
}: StatusBadgeProps) {
  const [open, setOpen] = useState(false);

  const handleDeactivate = () => {
    onDeactivate?.();
    setOpen(false);
  };

  const badgeClass = cn(
    "inline-flex items-center justify-center rounded-md px-4 py-2 text-xs font-bold",
    statusStyles[status],
    status === "Active" && "cursor-pointer transition-opacity hover:opacity-90",
    className
  );

  if (status === "Deactivated") {
    return <span className={badgeClass}>{status}</span>;
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className={badgeClass}>
          {status}
        </button>
      </DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Deactivate {universityName}?</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Are you sure you want to deactivate this university? They will no longer have access to the platform.
        </p>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Back
          </Button>
          <Button
            className="bg-admin-accent text-white hover:bg-admin-accent/90"
            onClick={handleDeactivate}
          >
            Deactivate
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

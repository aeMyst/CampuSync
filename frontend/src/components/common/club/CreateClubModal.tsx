import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Users } from "lucide-react";

interface CreateClubModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateClubModal({ open, onOpenChange }: CreateClubModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold text-[var(--color-coral)]">
            <Users size={22} />
            Create a Club
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 mt-2">
          {/* Name + Acronym */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="club-name">Club Name</Label>
              <Input id="club-name" placeholder="e.g. Pokemon Lovers Club" />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="club-acronym">Club Acronym</Label>
              <Input id="club-acronym" placeholder="e.g. PLC" />
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="club-description">Club Description</Label>
            <Textarea id="club-description" placeholder="Tell people what your club is about..." rows={4} />
          </div>

          <div className="flex justify-end">
            <Button className="bg-[var(--color-coral)] text-white hover:bg-[var(--color-coral)]/90 px-6">
              Register
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

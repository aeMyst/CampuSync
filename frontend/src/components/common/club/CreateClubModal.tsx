import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Users } from "lucide-react";

// Tags from seed data
const CATEGORIES = ["Gaming", "Anime", "Chess", "Social", "Study", "Events", "Sports"];

interface CreateClubModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CreateClubModal({ open, onOpenChange }: CreateClubModalProps) {
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [isPresident, setIsPresident] = useState(false);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-full max-h-[85dvh] overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold text-[var(--color-coral)]">
            <Users size={22} />
            Create a Club
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-5 mt-2">
          {/* Name + Acronym */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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

          {/* Categories */}
          <div className="flex flex-col gap-2">
            <Label>Categories</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <Badge
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`cursor-pointer select-none px-3 py-1 text-sm transition-colors ${
                    selectedCategories.includes(cat)
                      ? "bg-[var(--color-coral)] text-white hover:bg-[var(--color-coral)]/90"
                      : "bg-white border border-[var(--color-coral)]/50 text-[var(--color-coral)] hover:bg-[var(--color-coral)]/10"
                  }`}
                >
                  {cat}
                </Badge>
              ))}
            </div>
          </div>

          {/* Social Media Links */}
          <div className="flex flex-col gap-2">
            <Label>Social Media Links</Label>
            <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Discord</span>
                <Input placeholder="https://discord.gg/..." />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">Instagram</span>
                <Input placeholder="https://instagram.com/..." />
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-foreground">External URL</span>
                <Input placeholder="https://..." />
              </div>
            </div>
          </div>

          {/* Club Logo Upload */}
          <div className="flex flex-col gap-1.5">
            <Label>Club Logo</Label>
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--color-coral)]/40 bg-[var(--color-light-coral)]/30 py-6 text-sm text-[var(--color-coral)] hover:bg-[var(--color-light-coral)]/50 transition-colors">
              <Upload size={22} />
              <span>{logoName ?? "Click to upload club logo"}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => setLogoName(e.target.files?.[0]?.name ?? null)}
              />
            </label>
          </div>

          {/* President Checkbox */}
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={isPresident}
              onChange={(e) => setIsPresident(e.target.checked)}
              className="mt-1 h-4 w-4 accent-[var(--color-coral)]"
            />
            <div>
              <p className="text-sm font-medium">Are you the president?</p>
              <p className="text-xs text-muted-foreground">Only presidents are allowed to register a club. Please contact your president otherwise.</p>
            </div>
          </label>

          {/* Submit */}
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


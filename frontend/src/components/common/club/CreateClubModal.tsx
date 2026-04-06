import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, Users, AlertCircle, Loader2, CheckCircle2 } from "lucide-react";
import { useCreateClub, useUploadClubLogo, useAddClubTags } from "@/hooks/club/useClubMutations";
import { useAuth } from "@/context/AuthContext";
import { useSuByUniversity } from "@/hooks/su/useSu";

const CATEGORIES = ["Gaming", "Anime", "Chess", "Social", "Study", "Events", "Sports"];
const URL_RE = /^https?:\/\/.+/;

interface CreateClubModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Errors = Partial<Record<"name" | "acronym" | "description" | "categories" | "discord" | "instagram" | "externalUrl" | "president" | "submit", string>>;

export function CreateClubModal({ open, onOpenChange }: CreateClubModalProps) {
  const [name, setName] = useState("");
  const [acronym, setAcronym] = useState("");
  const [description, setDescription] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [discord, setDiscord] = useState("");
  const [instagram, setInstagram] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoName, setLogoName] = useState<string | null>(null);
  const [isPresident, setIsPresident] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createClub = useCreateClub();
  const uploadLogo = useUploadClubLogo();
  const addTags = useAddClubTags();
  const { universityId } = useAuth();
  const { data: su } = useSuByUniversity(universityId);
  const studentUnionId = su?.id;

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) => (prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = "Club name is required.";
    else if (name.trim().length < 3) e.name = "Must be at least 3 characters.";
    if (!acronym.trim()) e.acronym = "Acronym is required.";
    else if (acronym.trim().length > 8) e.acronym = "Max 8 characters.";
    if (!description.trim()) e.description = "Description is required.";
    else if (description.trim().length < 20) e.description = "Please write at least 20 characters.";
    if (selectedCategories.length === 0) e.categories = "Select at least one category.";
    if (discord && !URL_RE.test(discord)) e.discord = "Must be a valid URL (https://...)";
    if (instagram && !URL_RE.test(instagram)) e.instagram = "Must be a valid URL (https://...)";
    if (externalUrl && !URL_RE.test(externalUrl)) e.externalUrl = "Must be a valid URL (https://...)";
    if (!isPresident) e.president = "You must confirm you are the club president.";
    return e;
  };

  const resetForm = () => {
    setName("");
    setAcronym("");
    setDescription("");
    setSelectedCategories([]);
    setDiscord("");
    setInstagram("");
    setExternalUrl("");
    setLogoFile(null);
    setLogoName(null);
    setIsPresident(false);
    setErrors({});
  };

  const handleSubmit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) {
      setShowErrorPopup(true);
      return;
    }
    if (!studentUnionId) {
      setErrors({ submit: "Could not determine student union. Please try again." });
      setShowErrorPopup(true);
      return;
    }

    setIsSubmitting(true);
    const minDelay = new Promise<void>((res) => setTimeout(res, 1200));
    try {
      const [created] = await Promise.all([
        createClub.mutateAsync({
          name: name.trim(),
          acronym: acronym.trim() || undefined,
          description: description.trim(),
          studentUnionId,
          discordUrl: discord.trim() || undefined,
          instagramUrl: instagram.trim() || undefined,
          externalUrl: externalUrl.trim() || undefined,
        }),
        minDelay,
      ]);

      if (logoFile) {
        await uploadLogo.mutateAsync({ clubId: created.id, file: logoFile });
      }

      if (selectedCategories.length > 0) {
        const slugs = selectedCategories.map((c) => c.toLowerCase());
        await addTags.mutateAsync({ clubId: created.id, slugs });
      }

      setShowSuccess(true);
    } catch (err) {
      console.error("Create club failed:", err);
      setErrors({ submit: "Something went wrong. Please try again." });
      setShowErrorPopup(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    onOpenChange(false);
    resetForm();
  };

  const err = (key: keyof Errors) => (errors[key] ? <p className="mt-1 text-xs text-red-500">{errors[key]}</p> : null);

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={onOpenChange}
      >
        <DialogContent className="max-w-2xl w-full max-h-[85dvh] overflow-y-auto p-4 sm:p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl font-bold text-[var(--color-coral)]">
              <Users size={22} />
              Create a Club
            </DialogTitle>
          </DialogHeader>

          <div className="relative flex flex-col gap-5 mt-2">
            {/* Submitting overlay */}
            {isSubmitting && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl">
                <Loader2
                  size={44}
                  className="animate-spin text-[var(--color-coral)]"
                />
                <p className="text-sm font-semibold text-[var(--color-coral)]">Registering your club…</p>
              </div>
            )}

            <div className={`flex flex-col gap-5 transition-opacity duration-200 ${isSubmitting ? "opacity-30 pointer-events-none select-none" : ""}`}>
              {/* Name + Acronym */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="club-name">
                    Club Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="club-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Pokemon Lovers Club"
                    className={errors.name ? "border-red-400 focus-visible:ring-red-300" : "focus-visible:ring-[var(--color-coral)]/40"}
                  />
                  {err("name")}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="club-acronym">
                    Club Acronym <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="club-acronym"
                    value={acronym}
                    onChange={(e) => setAcronym(e.target.value.toUpperCase())}
                    placeholder="e.g. PLC"
                    maxLength={8}
                    className={errors.acronym ? "border-red-400 focus-visible:ring-red-300" : "focus-visible:ring-[var(--color-coral)]/40"}
                  />
                  <span className="text-xs text-muted-foreground">{acronym.length}/8 characters</span>
                  {err("acronym")}
                </div>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="club-description">
                  Club Description <span className="text-red-500">*</span>
                </Label>
                <Textarea
                  id="club-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell people what your club is about..."
                  rows={4}
                  className={errors.description ? "border-red-400 focus-visible:ring-red-300" : "focus-visible:ring-[var(--color-coral)]/40"}
                />
                <div className="flex items-center justify-between">
                  {err("description") ?? <span />}
                  <span className={`text-xs ml-auto ${description.length < 20 ? "text-muted-foreground" : "text-[var(--color-coral)]"}`}>{description.length} chars</span>
                </div>
              </div>

              {/* Categories */}
              <div className="flex flex-col gap-2">
                <Label>
                  Categories <span className="text-red-500">*</span>
                </Label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <Badge
                      key={cat}
                      onClick={() => toggleCategory(cat)}
                      className={`cursor-pointer select-none px-3 py-1 text-sm transition-colors ${selectedCategories.includes(cat) ? "bg-[var(--color-coral)] text-white hover:bg-[var(--color-coral)]/90" : "bg-white border border-[var(--color-coral)]/50 text-[var(--color-coral)] hover:bg-[var(--color-coral)]/10"}`}
                    >
                      {cat}
                    </Badge>
                  ))}
                </div>
                {err("categories")}
              </div>

              {/* Social Media Links */}
              <div className="flex flex-col gap-2">
                <Label>Social Media Links</Label>
                <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Discord</span>
                    <Input
                      value={discord}
                      onChange={(e) => setDiscord(e.target.value)}
                      placeholder="https://discord.gg/..."
                      className={errors.discord ? "border-red-400" : ""}
                    />
                    {err("discord")}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Instagram</span>
                    <Input
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      placeholder="https://instagram.com/..."
                      className={errors.instagram ? "border-red-400" : ""}
                    />
                    {err("instagram")}
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">External URL</span>
                    <Input
                      value={externalUrl}
                      onChange={(e) => setExternalUrl(e.target.value)}
                      placeholder="https://..."
                      className={errors.externalUrl ? "border-red-400" : ""}
                    />
                    {err("externalUrl")}
                  </div>
                </div>
              </div>

              {/* Club Logo Upload */}
              <div className="border-t border-[var(--color-coral)]/15 pt-4">
                <div className="flex flex-col gap-1.5">
                  <Label>Club Logo</Label>
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-[var(--color-coral)]/40 bg-[var(--color-light-coral)]/30 py-6 text-sm text-[var(--color-coral)] hover:bg-[var(--color-light-coral)]/50 transition-colors">
                    <Upload size={22} />
                    <span>{logoName ?? "Click to upload club logo"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0] ?? null;
                        setLogoFile(file);
                        setLogoName(file?.name ?? null);
                      }}
                    />
                  </label>
                </div>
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
                  <p className="text-sm font-medium">
                    Are you the president? <span className="text-red-500">*</span>
                  </p>
                  <p className="text-xs text-muted-foreground">Only presidents are allowed to register a club. Please contact your president otherwise.</p>
                  {err("president")}
                </div>
              </label>

              {/* Submit */}
              <div className="flex justify-end">
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="bg-[var(--color-coral)] text-white hover:bg-[var(--color-coral)]/90 px-6"
                >
                  {isSubmitting ? "Registering..." : "Register"}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success confirmation modal */}
      <Dialog
        open={showSuccess}
        onOpenChange={handleSuccessClose}
      >
        <DialogContent className="max-w-sm p-6 text-center">
          <div className="flex flex-col items-center gap-3 py-2">
            <CheckCircle2
              size={52}
              className="text-[var(--color-coral)]"
            />
            <DialogTitle className="text-lg font-bold text-gray-800">Request Sent!</DialogTitle>
            <p className="text-sm text-muted-foreground leading-relaxed">Your club registration request has been submitted. An admin will review it shortly.</p>
          </div>
          <Button
            onClick={handleSuccessClose}
            className="mt-4 w-full bg-[var(--color-coral)] text-white hover:bg-[var(--color-coral)]/90"
          >
            Got it
          </Button>
        </DialogContent>
      </Dialog>

      {/* Validation error popup */}
      <Dialog
        open={showErrorPopup}
        onOpenChange={setShowErrorPopup}
      >
        <DialogContent className="max-w-sm p-6">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-red-600">
              <AlertCircle size={20} />
              Please fix the following
            </DialogTitle>
          </DialogHeader>
          <ul className="mt-3 space-y-1.5 text-sm text-gray-700">
            {Object.values(errors).map((msg, i) => (
              <li
                key={i}
                className="flex items-start gap-2"
              >
                <span className="mt-0.5 text-red-500">•</span>
                {msg}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-end">
            <Button
              onClick={() => setShowErrorPopup(false)}
              className="bg-[var(--color-coral)] text-white hover:bg-[var(--color-coral)]/90 px-5"
            >
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

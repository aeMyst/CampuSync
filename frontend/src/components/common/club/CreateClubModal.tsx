import { useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Upload, Users, AlertCircle, Loader2, CheckCircle2, Link, X } from "lucide-react";
import { useCreateClub, useUploadClubLogo, useAddClubTags } from "@/hooks/club/useClubMutations";
import { useAuth } from "@/context/AuthContext";
import { useSuByUniversity } from "@/hooks/su/useSu";
import { useApprovedUniversities } from "@/hooks/university/useApprovedUniversities";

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
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [isPresident, setIsPresident] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [showErrorPopup, setShowErrorPopup] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const createClub = useCreateClub();
  const uploadLogo = useUploadClubLogo();
  const addTags = useAddClubTags();
  const { universityId, user } = useAuth();
  const { data: approvedUniversities } = useApprovedUniversities();

  // universityId from auth context is only set for the account that originally
  // registered the university. For all other students, derive it from their
  // email domain by matching against the approved universities list.
  const resolvedUniversityId = useMemo(() => {
    if (universityId) return universityId;
    if (!user?.email || !approvedUniversities) return null;
    const domain = user.email.split("@")[1]?.toLowerCase();
    return approvedUniversities.find((u) => u.emailDomain.toLowerCase() === domain)?.id ?? null;
  }, [universityId, user?.email, approvedUniversities]);

  const { data: su } = useSuByUniversity(resolvedUniversityId);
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
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoPreview(null);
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
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="w-[min(92vw,_900px)] sm:max-w-[900px] max-h-[90vh] overflow-y-auto rounded-xl border-university-accent bg-card p-6 shadow-sm sm:p-8">
          <DialogTitle className="sr-only">Create a Club</DialogTitle>

          {/* Header */}
          <div className="mb-4 flex items-center gap-3 pr-8">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-university-accent text-white">
              <Users className="h-6 w-6" />
            </div>
            <p className="text-xl font-semibold text-foreground">Create a Club</p>
          </div>

          <div className="relative space-y-4">
            {/* Submitting overlay */}
            {isSubmitting && (
              <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl">
                <Loader2 size={44} className="animate-spin text-university-accent" />
                <p className="text-sm font-semibold text-university-accent">Registering your club…</p>
              </div>
            )}

            <div className={`space-y-4 transition-opacity duration-200 ${isSubmitting ? "opacity-30 pointer-events-none select-none" : ""}`}>

              {/* Name + Acronym */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-foreground">
                    Club Name <span className="text-university-accent">*</span>
                  </p>
                  <Input
                    id="club-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Pokemon Lovers Club"
                    className={`h-9 rounded-md border-border text-sm placeholder:text-muted-foreground focus-visible:border-university-accent focus-visible:ring-university-accent/20 ${errors.name ? "border-red-400" : ""}`}
                  />
                  {err("name")}
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-foreground">
                    Club Acronym <span className="text-university-accent">*</span>
                  </p>
                  <Input
                    id="club-acronym"
                    value={acronym}
                    onChange={(e) => setAcronym(e.target.value.toUpperCase())}
                    placeholder="e.g. PLC"
                    maxLength={8}
                    className={`h-9 rounded-md border-border text-sm placeholder:text-muted-foreground focus-visible:border-university-accent focus-visible:ring-university-accent/20 ${errors.acronym ? "border-red-400" : ""}`}
                  />
                  <span className="text-xs text-muted-foreground">{acronym.length}/8 characters</span>
                  {err("acronym")}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  Club Description <span className="text-university-accent">*</span>
                </p>
                <Textarea
                  id="club-description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell people what your club is about..."
                  rows={4}
                  className={`resize-none text-sm focus-visible:border-university-accent focus-visible:ring-university-accent/20 ${errors.description ? "border-red-400" : ""}`}
                />
                <div className="flex items-center justify-between">
                  {err("description") ?? <span />}
                  <span className={`text-xs ml-auto ${description.length < 20 ? "text-muted-foreground" : "text-university-accent"}`}>{description.length} chars</span>
                </div>
              </div>

              {/* Categories */}
              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  Categories <span className="text-university-accent">*</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className={`rounded-full border px-3 py-1 text-sm transition-colors ${
                        selectedCategories.includes(cat)
                          ? "border-university-accent bg-university-accent text-white"
                          : "border-university-accent/40 text-university-accent hover:bg-university-accent/10"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                {err("categories")}
              </div>

              {/* Social Media Links */}
              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  Social Media Links <span className="font-normal text-muted-foreground">(optional)</span>
                </p>
                <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-3">
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">Discord</span>
                    <div className="flex items-center gap-2">
                      <Link className="h-4 w-4 shrink-0 text-university-accent" />
                      <Input
                        value={discord}
                        onChange={(e) => setDiscord(e.target.value)}
                        placeholder="https://discord.gg/..."
                        className={`h-9 rounded-md border-border text-sm placeholder:text-muted-foreground focus-visible:border-university-accent focus-visible:ring-university-accent/20 ${errors.discord ? "border-red-400" : ""}`}
                      />
                    </div>
                    {err("discord")}
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">Instagram</span>
                    <div className="flex items-center gap-2">
                      <Link className="h-4 w-4 shrink-0 text-university-accent" />
                      <Input
                        value={instagram}
                        onChange={(e) => setInstagram(e.target.value)}
                        placeholder="https://instagram.com/..."
                        className={`h-9 rounded-md border-border text-sm placeholder:text-muted-foreground focus-visible:border-university-accent focus-visible:ring-university-accent/20 ${errors.instagram ? "border-red-400" : ""}`}
                      />
                    </div>
                    {err("instagram")}
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs text-muted-foreground">External URL</span>
                    <div className="flex items-center gap-2">
                      <Link className="h-4 w-4 shrink-0 text-university-accent" />
                      <Input
                        value={externalUrl}
                        onChange={(e) => setExternalUrl(e.target.value)}
                        placeholder="https://..."
                        className={`h-9 rounded-md border-border text-sm placeholder:text-muted-foreground focus-visible:border-university-accent focus-visible:ring-university-accent/20 ${errors.externalUrl ? "border-red-400" : ""}`}
                      />
                    </div>
                    {err("externalUrl")}
                  </div>
                </div>
              </div>

              {/* Club Logo Upload */}
              <div className="space-y-2">
                <p className="text-sm font-semibold text-foreground">
                  Club Logo <span className="font-normal text-muted-foreground">(optional)</span>
                </p>
                <div
                  onClick={() => logoInputRef.current?.click()}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0] ?? null;
                    if (file && file.type.startsWith("image/")) {
                      if (logoPreview) URL.revokeObjectURL(logoPreview);
                      setLogoFile(file);
                      setLogoName(file.name);
                      setLogoPreview(URL.createObjectURL(file));
                    }
                  }}
                  className="relative flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-xl border-2 border-dashed border-university-accent/60 bg-university-accent/5 p-8 text-center transition-colors hover:bg-university-accent/10"
                >
                  {logoPreview ? (
                    <div className="w-full space-y-3" onClick={(e) => e.stopPropagation()}>
                      <div className="relative flex items-center justify-center">
                        <img
                          src={logoPreview}
                          alt="Club logo preview"
                          className="max-h-48 rounded-lg object-contain"
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            URL.revokeObjectURL(logoPreview);
                            setLogoFile(null);
                            setLogoName(null);
                            setLogoPreview(null);
                            if (logoInputRef.current) logoInputRef.current.value = "";
                          }}
                          className="absolute top-1 right-1 rounded-full bg-card/90 p-1.5 text-muted-foreground shadow-sm hover:text-university-accent"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="text-xs text-muted-foreground">{logoName} · click to change</p>
                    </div>
                  ) : (
                    <>
                      <Upload className="h-8 w-8 text-university-accent" />
                      <p className="text-sm font-bold text-foreground">Click to upload club logo</p>
                      <p className="text-xs text-muted-foreground">PNG, JPG, JPEG accepted</p>
                    </>
                  )}
                  <input
                    ref={logoInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      if (file) {
                        if (logoPreview) URL.revokeObjectURL(logoPreview);
                        setLogoFile(file);
                        setLogoName(file.name);
                        setLogoPreview(URL.createObjectURL(file));
                      }
                      if (logoInputRef.current) logoInputRef.current.value = "";
                    }}
                  />
                </div>
              </div>

              {/* Footer: President checkbox + Submit */}
              <div className="border-t border-border pt-3 flex flex-wrap items-start justify-between gap-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isPresident}
                    onChange={(e) => setIsPresident(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-university-accent"
                  />
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      I am the club president <span className="text-university-accent">*</span>
                    </p>
                    <p className="text-xs text-muted-foreground">Only presidents may register a club. Contact your president otherwise.</p>
                    {err("president")}
                  </div>
                </label>
                <Button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="h-9 rounded-md bg-university-accent px-6 text-sm text-white hover:bg-university-accent/90"
                >
                  {isSubmitting ? "Registering…" : "Register"}
                </Button>
              </div>

            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Success confirmation modal */}
      <Dialog open={showSuccess} onOpenChange={handleSuccessClose}>
        <DialogContent className="max-w-sm rounded-xl border-university-accent/20 p-6 text-center">
          <div className="flex flex-col items-center gap-3 py-2">
            <CheckCircle2 size={52} className="text-university-accent" />
            <DialogTitle className="text-lg font-bold text-foreground">Request Sent!</DialogTitle>
            <p className="text-sm text-muted-foreground leading-relaxed">Your club registration request has been submitted. An admin will review it shortly.</p>
          </div>
          <Button
            onClick={handleSuccessClose}
            className="mt-4 w-full h-9 rounded-md bg-university-accent text-sm text-white hover:bg-university-accent/90"
          >
            Got it
          </Button>
        </DialogContent>
      </Dialog>

      {/* Validation error popup */}
      <Dialog open={showErrorPopup} onOpenChange={setShowErrorPopup}>
        <DialogContent className="max-w-sm rounded-xl border-red-200 p-6">
          <DialogTitle className="flex items-center gap-2 text-red-600">
            <AlertCircle size={20} />
            Please fix the following
          </DialogTitle>
          <ul className="mt-3 space-y-1.5 text-sm text-gray-700">
            {Object.values(errors).map((msg, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-0.5 text-red-500">•</span>
                {msg}
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-end">
            <Button
              onClick={() => setShowErrorPopup(false)}
              className="h-9 rounded-md bg-university-accent px-5 text-sm text-white hover:bg-university-accent/90"
            >
              Got it
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

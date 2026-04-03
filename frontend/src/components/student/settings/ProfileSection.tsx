import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { SettingsSection } from "@/components/student/settings/SettingsSection";

function getInitials(name: string) {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

type FieldErrors = Partial<Record<"firstName" | "lastName", string>>;

export function ProfileSection() {
  const [editOpen, setEditOpen] = useState(false);
  const prevEditOpen = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // TODO: pull initial values and university name from AuthContext once auth is wired up for settings.
  const [firstName, setFirstName] = useState("Alex");
  const [lastName, setLastName] = useState("Johnson");
  const universityName = "University of Calgary";

  const [draftFirstName, setDraftFirstName] = useState(firstName);
  const [draftLastName, setDraftLastName] = useState(lastName);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  const displayName = [firstName, lastName].filter(Boolean).join(" ").trim();
  const initials = getInitials(displayName);
  const draftDisplayForInitials = [draftFirstName, draftLastName]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" ");
  const draftInitials = draftDisplayForInitials
    ? getInitials(draftDisplayForInitials)
    : "";

  useEffect(() => {
    if (editOpen && !prevEditOpen.current) {
      setDraftFirstName(firstName);
      setDraftLastName(lastName);
      setFieldErrors({});
      setAvatarFile(null);
      setAvatarPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      const input = fileInputRef.current;
      if (input) input.value = "";
    }
    prevEditOpen.current = editOpen;
  }, [editOpen, firstName, lastName]);

  useEffect(() => {
    return () => {
      if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
    };
  }, [avatarPreviewUrl]);

  const triggerFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAvatarFile(file);
    setAvatarPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  };

  const validate = (): FieldErrors => {
    const e: FieldErrors = {};
    if (!draftFirstName.trim()) {
      e.firstName = "First name is required.";
    }
    if (!draftLastName.trim()) {
      e.lastName = "Last name is required.";
    }
    return e;
  };

  const handleSave = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors = validate();
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setFirstName(draftFirstName.trim());
    setLastName(draftLastName.trim());
    if (avatarFile) {
      // TODO: PATCH /api/users/me — append avatar file to multipart body or call PUT /api/users/me/avatar
    }
    setEditOpen(false);
  };

  const err = (key: keyof FieldErrors) =>
    fieldErrors[key] ? (
      <p className="mt-1 text-xs text-red-500">{fieldErrors[key]}</p>
    ) : null;

  return (
    <SettingsSection title="Profile">
      <>
        <div className="flex flex-row items-center justify-between gap-4">
          <div className="flex min-w-0 flex-1 flex-row items-center gap-6 sm:gap-8">
            <div
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-university-accent text-3xl font-semibold tracking-wide text-white shadow-md shadow-university-accent/35 ring-4 ring-university-accent/15"
              aria-hidden
            >
              {initials}
            </div>
            <div className="min-w-0 flex flex-col gap-1.5">
              <p className="text-lg font-semibold tracking-tight text-black">{displayName}</p>
              <p className="text-base leading-snug text-neutral-600">{universityName}</p>
            </div>
          </div>
          <Button
            type="button"
            variant="outline"
            className="h-9 min-w-[8.25rem] shrink-0 rounded-full border border-university-accent/45 bg-white px-8 text-sm font-medium leading-none text-university-accent transition-colors hover:border-university-accent hover:bg-university-accent/[0.08] hover:text-university-accent focus-visible:ring-university-accent/30"
            onClick={() => {
              setEditOpen(true);
            }}
          >
            Edit
          </Button>
        </div>

        <Dialog open={editOpen} onOpenChange={setEditOpen}>
          <DialogContent className="max-h-[90dvh] overflow-y-auto border-university-accent/20 sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-university-accent">Edit profile</DialogTitle>
            </DialogHeader>

            <form className="flex flex-col gap-6" onSubmit={handleSave}>
              <div className="flex flex-col items-center gap-3">
                <div className="relative mx-auto flex h-28 w-28 shrink-0">
                  <input
                    ref={fileInputRef}
                    id="profile-avatar-input"
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    tabIndex={-1}
                    onChange={handleAvatarChange}
                  />
                  <div className="group relative h-full w-full overflow-hidden rounded-full bg-university-accent ring-2 ring-university-accent/20">
                    {avatarPreviewUrl ? (
                      <img
                        src={avatarPreviewUrl}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-3xl font-semibold tracking-wide text-white">
                        {draftInitials || "?"}
                      </div>
                    )}
                    <button
                      type="button"
                      aria-label="Change profile photo"
                      className="absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/0 transition-colors hover:bg-black/55 focus-visible:bg-black/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-university-accent"
                      onClick={triggerFilePicker}
                    >
                      <span className="px-2 text-center text-xs font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
                        Change Photo
                      </span>
                    </button>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="border-university-accent/45 text-university-accent hover:bg-university-accent/10"
                  onClick={triggerFilePicker}
                >
                  Change photo
                </Button>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="edit-profile-first-name">
                    First name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="edit-profile-first-name"
                    value={draftFirstName}
                    onChange={(e) => {
                      setDraftFirstName(e.target.value);
                    }}
                    autoComplete="given-name"
                    className={cn(
                      fieldErrors.firstName
                        ? "border-red-400 focus-visible:ring-red-300"
                        : "focus-visible:ring-university-accent/30",
                    )}
                  />
                  {err("firstName")}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="edit-profile-last-name">
                    Last name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="edit-profile-last-name"
                    value={draftLastName}
                    onChange={(e) => {
                      setDraftLastName(e.target.value);
                    }}
                    autoComplete="family-name"
                    className={cn(
                      fieldErrors.lastName
                        ? "border-red-400 focus-visible:ring-red-300"
                        : "focus-visible:ring-university-accent/30",
                    )}
                  />
                  {err("lastName")}
                </div>
              </div>

              <DialogFooter className="w-full flex-row justify-center gap-2 pt-2 sm:justify-center">
                <Button
                  type="submit"
                  className="h-9 min-w-[13rem] bg-university-accent px-8 text-sm font-semibold text-white hover:bg-university-accent/90"
                >
                  Save
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </>
    </SettingsSection>
  );
}

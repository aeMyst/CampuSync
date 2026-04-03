import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { SettingsSection } from "@/components/student/settings/SettingsSection";

function getInitials(name: string) {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function ProfileSection() {
  const [editOpen, setEditOpen] = useState(false);

  // TODO: pull firstName, lastName, university name, and avatarUrl from AuthContext once auth is wired up for settings.
  const firstName = "Alex";
  const lastName = "Johnson";
  const universityName = "University of Calgary";
  const displayName = [firstName, lastName].filter(Boolean).join(" ").trim();
  const initials = getInitials(displayName);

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
          <DialogContent className="border-university-accent/20 sm:max-w-lg">
            <DialogHeader>
              <DialogTitle className="text-university-accent">Edit profile</DialogTitle>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </>
    </SettingsSection>
  );
}

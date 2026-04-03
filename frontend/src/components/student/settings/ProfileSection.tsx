import { SettingsSection } from "@/components/student/settings/SettingsSection";

function getInitials(name: string) {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? words[words.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function ProfileSection() {
  // TODO: pull firstName, lastName, university name, and avatarUrl from AuthContext once auth is wired up for settings.
  const firstName = "Alex";
  const lastName = "Johnson";
  const universityName = "University of Calgary";
  const displayName = [firstName, lastName].filter(Boolean).join(" ").trim();
  const initials = getInitials(displayName);

  return (
    <SettingsSection title="Profile">
      <div className="flex flex-row items-center gap-6 sm:gap-8">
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
    </SettingsSection>
  );
}

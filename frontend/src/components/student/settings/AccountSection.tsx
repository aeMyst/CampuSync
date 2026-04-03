import { Mail } from "lucide-react";

import { SettingsSection } from "@/components/student/settings/SettingsSection";

export function AccountSection() {
  // TODO: pull email from AuthContext once auth is wired up for settings.
  const email = "alex.johnson@ucalgary.ca";

  return (
    <SettingsSection title="Account">
      <div className="flex max-w-2xl flex-col gap-4">
        <div className="flex gap-4 rounded-xl border border-university-accent/20 bg-gradient-to-br from-university-accent/[0.06] to-transparent px-4 py-4 sm:px-5 sm:py-5">
          <div
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-university-accent/10 text-university-accent"
            aria-hidden
          >
            <Mail className="h-5 w-5" strokeWidth={2} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Email
            </p>
            <p
              id="settings-account-email"
              className="mt-1.5 break-all text-lg font-semibold tracking-tight text-black"
            >
              {email}
            </p>
          </div>
        </div>
        <p className="max-w-lg text-sm leading-relaxed text-neutral-600">
          Your email is managed by your university and cannot be changed.
        </p>
      </div>
    </SettingsSection>
  );
}

import { useMemo, useState } from "react";
import { Lock, Mail } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SettingsSection } from "@/components/student/settings/SettingsSection";

export function AccountSection() {
  // TODO: pull email from AuthContext once auth is wired up for settings.
  const email = "alex.johnson@ucalgary.ca";

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const passwordValid = useMemo(() => {
    const cur = currentPassword.trim();
    const next = newPassword.trim();
    const confirm = confirmNewPassword.trim();
    if (cur.length === 0 || next.length === 0 || confirm.length === 0) {
      return false;
    }
    return next === confirm;
  }, [currentPassword, newPassword, confirmNewPassword]);

  const handlePasswordSave = (event: React.FormEvent) => {
    event.preventDefault();
    if (!passwordValid) return;
    // TODO: POST change-password / PATCH password via API
  };

  return (
    <SettingsSection title="Account">
      <div className="flex w-full flex-col gap-6 lg:flex-row lg:items-stretch lg:gap-8">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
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

        <form
          className="flex min-h-0 min-w-0 flex-1 flex-col gap-4 rounded-xl border border-university-accent/20 bg-gradient-to-br from-university-accent/[0.06] to-transparent p-4 sm:p-5"
          onSubmit={handlePasswordSave}
        >
          <div className="flex gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-university-accent/10 text-university-accent"
              aria-hidden
            >
              <Lock className="h-5 w-5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-black">Change password</h3>
              <p className="mt-0.5 text-xs text-neutral-500">
                Enter your current password, then choose a new one.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="settings-current-password">Current password</Label>
              <Input
                id="settings-current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => {
                  setCurrentPassword(e.target.value);
                }}
                autoComplete="current-password"
                className="focus-visible:ring-university-accent/30"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="settings-new-password">New password</Label>
              <Input
                id="settings-new-password"
                type="password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                }}
                autoComplete="new-password"
                className="focus-visible:ring-university-accent/30"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="settings-confirm-new-password">Confirm new password</Label>
              <Input
                id="settings-confirm-new-password"
                type="password"
                value={confirmNewPassword}
                onChange={(e) => {
                  setConfirmNewPassword(e.target.value);
                }}
                autoComplete="new-password"
                className="focus-visible:ring-university-accent/30"
              />
            </div>
            {confirmNewPassword.length > 0 &&
              newPassword.trim() !== confirmNewPassword.trim() && (
                <p className="text-xs text-red-500" role="alert">
                  New passwords do not match.
                </p>
              )}
          </div>

          <Button
            type="submit"
            disabled={!passwordValid}
            className="mt-1 w-full bg-university-accent font-semibold text-white hover:bg-university-accent/90 disabled:pointer-events-none disabled:opacity-40"
          >
            Save
          </Button>
        </form>
      </div>
    </SettingsSection>
  );
}

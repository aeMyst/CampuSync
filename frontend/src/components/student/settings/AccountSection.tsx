import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, GraduationCap, Loader2, Lock, Mail } from "lucide-react";
import { useCallback, useState } from "react";

import { getApprovedUniversities } from "@/api/university/universityApi";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import { SettingsSection } from "@/components/student/settings/SettingsSection";
import { useAuth } from "@/context/AuthContext";
import { useUniversityName } from "@/hooks/university/useUniversityName";
import { useChangePassword } from "@/hooks/user/useChangePassword";
import type { PasswordSubmitPayload } from "@/hooks/usePasswordForm";
import { MIN_NEW_PASSWORD_LENGTH, usePasswordForm } from "@/hooks/usePasswordForm";

function emailDomain(email: string): string {
  const at = email.lastIndexOf("@");
  if (at === -1) return "";
  return email.slice(at + 1).trim().toLowerCase();
}

const textLineSkeletonClassName =
  "mt-1.5 h-7 w-full max-w-[16rem] animate-pulse rounded-md bg-neutral-200/80";

const accountInfoCardClassName =
  "flex flex-col justify-center rounded-xl border border-university-accent/20 bg-gradient-to-br from-university-accent/[0.06] to-transparent px-4 py-5 sm:px-5 sm:py-6 lg:min-h-0 lg:flex-1";

const accountIconCircleClassName =
  "flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-university-accent/10 text-university-accent";

export function AccountSection() {
  const { user, isLoading: authLoading } = useAuth();
  const universityName = useUniversityName();
  const domain = user?.email ? emailDomain(user.email) : "";

  const { isPending: universityNameLoading } = useQuery({
    queryKey: ["universities", "approved"],
    queryFn: getApprovedUniversities,
    enabled: Boolean(domain),
    staleTime: 5 * 60_000,
  });

  const showUniversitySkeleton = Boolean(domain) && universityNameLoading;

  const [passwordSuccessOpen, setPasswordSuccessOpen] = useState(false);

  const changePasswordMutation = useChangePassword();
  const onPasswordValidSubmit = useCallback(
    async (payload: PasswordSubmitPayload) => {
      await changePasswordMutation.mutateAsync(payload);
      setPasswordSuccessOpen(true);
    },
    [changePasswordMutation],
  );

  const {
    currentPassword,
    newPassword,
    confirmNewPassword,
    submitError,
    setCurrentPassword,
    setNewPassword,
    setConfirmNewPassword,
    handleSubmit,
  } = usePasswordForm({ onValidSubmit: onPasswordValidSubmit });

  return (
    <SettingsSection title="Account">
      <>
      <div className="flex w-full flex-col gap-10 lg:flex-row lg:items-stretch lg:gap-12 xl:gap-14">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 lg:max-w-md xl:max-w-lg">
          <div className="flex flex-col gap-6 lg:min-h-0 lg:flex-1">
            <div className={accountInfoCardClassName}>
              <div className="flex items-center gap-4">
                <div className={accountIconCircleClassName} aria-hidden>
                  <GraduationCap className="h-5 w-5" strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    University
                  </p>
                  {showUniversitySkeleton ? (
                    <div
                      className={textLineSkeletonClassName}
                      aria-hidden
                    />
                  ) : (
                    <p
                      id="settings-account-university"
                      className="mt-1.5 text-lg font-semibold tracking-tight text-black"
                    >
                      {universityName ?? "—"}
                    </p>
                  )}
                </div>
              </div>
            </div>
            <div className={accountInfoCardClassName}>
              <div className="flex items-center gap-4">
                <div className={accountIconCircleClassName} aria-hidden>
                  <Mail className="h-5 w-5" strokeWidth={2} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                    Email
                  </p>
                  {authLoading ? (
                    <div
                      className={textLineSkeletonClassName}
                      aria-hidden
                    />
                  ) : (
                    <p
                      id="settings-account-email"
                      className="mt-1.5 break-all text-lg font-semibold tracking-tight text-black"
                    >
                      {user?.email ?? "—"}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
          <p className="shrink-0 text-sm leading-relaxed text-neutral-600">
            Your email is managed by your university and cannot be changed.
          </p>
        </div>

        <form
          className="flex min-h-0 min-w-0 flex-1 flex-col gap-6 self-stretch rounded-xl border border-university-accent/20 bg-gradient-to-br from-university-accent/[0.06] to-transparent p-4 sm:p-5"
          onSubmit={handleSubmit}
        >
          <div className="flex gap-4">
            <div className={accountIconCircleClassName} aria-hidden>
              <Lock className="h-5 w-5" strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-semibold text-black">Change password</h3>
              <p className="mt-0.5 text-xs text-neutral-500">
                Enter your current password, then choose a new one.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="settings-current-password">Current password</Label>
              <PasswordInput
                id="settings-current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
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
                onChange={(e) => setNewPassword(e.target.value)}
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
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                autoComplete="new-password"
                className="focus-visible:ring-university-accent/30"
              />
            </div>
            {newPassword.trim().length > 0 &&
              newPassword.trim().length < MIN_NEW_PASSWORD_LENGTH && (
                <p className="text-xs text-red-500" role="alert">
                  Password must be at least {MIN_NEW_PASSWORD_LENGTH} characters.
                </p>
              )}
            {confirmNewPassword.length > 0 &&
              newPassword.trim() !== confirmNewPassword.trim() && (
                <p className="text-xs text-red-500" role="alert">
                  New passwords do not match.
                </p>
              )}
          </div>

          {submitError ? (
            <p className="text-sm text-red-600" role="alert">
              {submitError}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={changePasswordMutation.isPending}
            className="flex w-full items-center justify-center gap-2 bg-university-accent font-semibold text-white hover:bg-university-accent/90 disabled:opacity-70"
          >
            {changePasswordMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
                <span>Saving…</span>
              </>
            ) : (
              "Save"
            )}
          </Button>
        </form>
      </div>

      <Dialog open={passwordSuccessOpen} onOpenChange={setPasswordSuccessOpen}>
        <DialogContent className="border-university-accent/20 sm:max-w-md">
          <DialogHeader className="space-y-3 sm:text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10">
              <CheckCircle2
                className="h-6 w-6 text-emerald-600"
                strokeWidth={2}
                aria-hidden
              />
            </div>
            <DialogTitle className="text-lg font-semibold text-university-accent">
              Password updated
            </DialogTitle>
            <p className="text-sm font-normal text-neutral-600">
              Your password was changed successfully. Use your new password next time you sign in.
            </p>
          </DialogHeader>
          <DialogFooter className="sm:justify-center">
            <Button
              type="button"
              className="min-w-[8rem] bg-university-accent font-semibold text-white hover:bg-university-accent/90"
              onClick={() => setPasswordSuccessOpen(false)}
            >
              OK
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </>
    </SettingsSection>
  );
}

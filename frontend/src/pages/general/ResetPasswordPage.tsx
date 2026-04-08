import { AlertCircle, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";

import {
    AUTH_FORM_GLASS_INNER_CLASS,
    AUTH_PANEL_LOGO_CLASS,
    AUTH_SPLIT_BRAND_CLASS,
    AUTH_SPLIT_FORM_CLASS,
    AUTH_SPLIT_SHELL_CLASS,
    CampusyncBrandBlock,
    generalFieldClassName,
    MarketingTopNav,
    publicFormPrimaryButtonClassName,
    PublicPageBackground,
} from "@/components/general/campusyncPublic";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";
import { useResetPasswordMutation } from "@/hooks/auth/useAuth";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  // The raw token is read straight from the URL query param. We pass it as-is
  // to the API; the backend handles hashing and validation server-side.
  const token = searchParams.get("token");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  // Client-side validation errors (mismatch, too short) are kept separate from
  // server-side errors so we can display them with appropriate guidance text.
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [succeeded, setSucceeded] = useState(false);

  const { mutateAsync, isPending } = useResetPasswordMutation();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setValidationError(null);
    setSubmitError(null);

    // Mirror the backend's @Size(min=8) constraint client-side for instant feedback.
    if (newPassword.length < 8) {
      setValidationError("Password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }

    try {
      // token! is safe here — the form is only rendered when token is non-null.
      await mutateAsync({ token: token!, newPassword });
      setSucceeded(true);
    } catch (err) {
      // A 400 from the server means the token is invalid or expired.
      setSubmitError(getApiErrorMessage(err));
    }
  };

  return (
    <PublicPageBackground>
      <div className="flex min-h-[100dvh] flex-col overflow-x-hidden overflow-y-auto">
        <div className="flex shrink-0 justify-end px-4 pt-4 sm:px-6">
          <MarketingTopNav />
        </div>

        <div className="flex w-full flex-1 flex-col items-center px-4 py-8 sm:px-6 sm:py-10">
          <div className={`${AUTH_SPLIT_SHELL_CLASS} my-auto w-full`}>
            <div className={AUTH_SPLIT_BRAND_CLASS}>
              <CampusyncBrandBlock
                align="center"
                logoClassName={AUTH_PANEL_LOGO_CLASS}
                showTagline={false}
                tone="onGradient"
              />
            </div>

            <div className={AUTH_SPLIT_FORM_CLASS}>
              <div className={AUTH_FORM_GLASS_INNER_CLASS}>
              <h1
                id="reset-password-heading"
                className="mb-5 pb-0.5 text-center text-2xl font-bold leading-normal tracking-tight text-university-accent sm:text-3xl"
              >
                Reset Password
              </h1>

              {!token ? (
                <div className="space-y-4 text-center">
                  <Alert variant="destructive">
                    <AlertCircle />
                    <AlertDescription>
                      Invalid reset link. Please request a new one.
                    </AlertDescription>
                  </Alert>
                  <Link
                    to="/forgot-password"
                    className="block text-sm font-medium text-university-accent hover:underline"
                  >
                    Request a new reset link
                  </Link>
                </div>
              ) : succeeded ? (
                <div className="space-y-5 text-center">
                  <p className="text-sm text-muted-foreground">
                    Your password has been reset successfully.
                  </p>
                  <Link
                    to="/login"
                    className="block text-sm font-medium text-university-accent hover:underline"
                  >
                    Sign in with your new password
                  </Link>
                </div>
              ) : (
                <form
                  className="space-y-5"
                  aria-labelledby="reset-password-heading"
                  onSubmit={handleSubmit}
                >
                  <div className="space-y-2">
                    <Label
                      htmlFor="reset-new-password"
                      className="text-sm font-medium text-foreground"
                    >
                      New Password
                    </Label>
                    <Input
                      id="reset-new-password"
                      name="newPassword"
                      type="password"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setValidationError(null);
                        setSubmitError(null);
                      }}
                      className={generalFieldClassName}
                      required
                      minLength={8}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="reset-confirm-password"
                      className="text-sm font-medium text-foreground"
                    >
                      Confirm New Password
                    </Label>
                    <Input
                      id="reset-confirm-password"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setValidationError(null);
                        setSubmitError(null);
                      }}
                      className={generalFieldClassName}
                      required
                    />
                  </div>

                  {(validationError ?? submitError) ? (
                    <Alert variant="destructive">
                      <AlertCircle />
                      <AlertDescription>
                        {validationError ?? submitError}
                      </AlertDescription>
                    </Alert>
                  ) : null}

                  <Button
                    type="submit"
                    disabled={isPending}
                    className={publicFormPrimaryButtonClassName}
                  >
                    {isPending ? (
                      <>
                        <Loader2
                          className="h-4 w-4 shrink-0 animate-spin"
                          aria-hidden
                        />
                        <span>Resetting…</span>
                      </>
                    ) : (
                      "Reset Password"
                    )}
                  </Button>

                  <div className="text-center text-xs">
                    <Link to="/login" className="font-medium text-university-accent hover:underline">
                      Back to Login
                    </Link>
                  </div>
                </form>
              )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicPageBackground>
  );
}

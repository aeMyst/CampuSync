import { AlertCircle, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";
import { useResetPasswordMutation } from "@/hooks/auth/useAuth";

import aboutIcon from "@/assets/book_open.svg";
import campusyncLogo from "@/assets/campusync-logo.svg";
import faqIcon from "@/assets/info.svg";

const headerNavButtonClassName =
  "h-12 rounded-xl border-2 border-university-accent bg-white px-7 font-bold text-university-accent hover:bg-[#fff5f5]";

const fieldClassName =
  "h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0";

export default function ResetPasswordPage() {
  // The raw token is read straight from the URL query param. We pass it as-is
  // to the API; the backend handles hashing and validation server-side.
  const [searchParams] = useSearchParams();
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
    <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col p-4 sm:p-6">
      <div className="mb-6 flex shrink-0 justify-end gap-4">
        <Button asChild variant="outline" className={headerNavButtonClassName}>
          <Link to="/about" className="flex items-center gap-2">
            <img src={aboutIcon} alt="" className="h-7 w-7" />
            About Us
          </Link>
        </Button>
        <Button asChild variant="outline" className={headerNavButtonClassName}>
          <Link to="/faq" className="flex items-center gap-2">
            <img src={faqIcon} alt="" className="h-7 w-7" />
            FAQ
          </Link>
        </Button>
      </div>

      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-[1250px] rounded-[30px] bg-university-accent px-6 py-10 sm:px-10 sm:py-14">
          <div className="mx-auto grid max-w-[1000px] items-center gap-10 md:grid-cols-2">
            <div className="flex flex-col items-center text-center">
              <div className="mb-8 flex justify-center">
                <img
                  src={campusyncLogo}
                  alt="Campusync"
                  className="h-38 sm:h-48 md:h-62"
                />
              </div>
            </div>

            <Card className="w-full rounded-2xl border-0 bg-[#f8f8f8] shadow-md">
              <CardContent className="px-6 py-7 sm:px-8">
                <h2
                  id="reset-password-heading"
                  className="mb-6 text-center text-3xl font-extrabold text-university-accent sm:text-4xl"
                >
                  Reset Password
                </h2>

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
                    <p className="text-sm text-gray-600">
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
                        className="text-sm font-bold text-university-accent"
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
                        className={fieldClassName}
                        required
                        minLength={8}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="reset-confirm-password"
                        className="text-sm font-bold text-university-accent"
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
                        className={fieldClassName}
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
                      className="flex h-12 w-full items-center justify-center gap-2 bg-university-accent font-bold text-white hover:bg-[#e55f5a] disabled:opacity-70"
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

                    <div className="text-center text-xs font-medium text-university-accent">
                      <Link to="/login" className="hover:underline">
                        Back to Login
                      </Link>
                    </div>
                  </form>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

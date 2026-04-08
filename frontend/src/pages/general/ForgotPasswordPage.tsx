import { AlertCircle, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";
import { useForgotPasswordMutation } from "@/hooks/auth/useAuth";

import aboutIcon from "@/assets/book_open.svg";
import campusyncLogo from "@/assets/campusync-logo.svg";
import faqIcon from "@/assets/info.svg";

const headerNavButtonClassName = "h-12 rounded-xl border-2 border-university-accent bg-white px-7 font-bold text-university-accent hover:bg-[#fff5f5]";

const fieldClassName = "h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  // Once `submitted` is true, replace the form with a confirmation message.
  // We don't vary the message based on the API response to avoid leaking whether
  // the email is registered (the backend intentionally returns the same text either way).
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // Only populated when the server is running with BYPASS_EMAIL_FEATURE=true and the
  // submitted email matched a real account. Null in all other cases.
  const [bypassResetUrl, setBypassResetUrl] = useState<string | null>(null);

  const { mutateAsync, isPending } = useForgotPasswordMutation();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);
    try {
      const response = await mutateAsync({ email });
      // Capture the reset URL before transitioning to the success state so the
      // panel renders with the link already set rather than appearing empty first.
      if (response.resetUrl) {
        setBypassResetUrl(response.resetUrl);
      }
      // Transition to confirmation state on any 2xx — the backend always succeeds
      // from our perspective even when the email isn’t registered.
      setSubmitted(true);
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col p-4 sm:p-6">
      <div className="mb-6 flex shrink-0 justify-end gap-4">
        <Button
          asChild
          variant="outline"
          className={headerNavButtonClassName}
        >
          <Link
            to="/about"
            className="flex items-center gap-2"
          >
            <img
              src={aboutIcon}
              alt=""
              className="h-7 w-7"
            />
            About Us
          </Link>
        </Button>
        <Button
          asChild
          variant="outline"
          className={headerNavButtonClassName}
        >
          <Link
            to="/faq"
            className="flex items-center gap-2"
          >
            <img
              src={faqIcon}
              alt=""
              className="h-7 w-7"
            />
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
                  id="forgot-password-heading"
                  className="mb-6 text-center text-3xl font-extrabold text-university-accent sm:text-4xl"
                >
                  Forgot Password
                </h2>

                {submitted ? (
                  <div className="space-y-5 text-center">
                    {bypassResetUrl ? (
                      <div className="rounded-lg border border-yellow-300 bg-yellow-50 p-4 text-left text-sm text-yellow-900">
                        <p className="mb-2 font-semibold">Email service is not configured — use this link to reset your password:</p>
                        <a
                          href={bypassResetUrl}
                          className="break-all font-medium text-university-accent underline hover:no-underline"
                        >
                          {bypassResetUrl}
                        </a>
                      </div>
                    ) : (
                      <p className="text-sm text-gray-600">
                        If an account exists for <strong>{email}</strong>, we've sent a reset link. Check your inbox (and spam folder).
                      </p>
                    )}
                    <Link
                      to="/login"
                      className="block text-sm font-medium text-university-accent hover:underline"
                    >
                      Back to Login
                    </Link>
                  </div>
                ) : (
                  <form
                    className="space-y-5"
                    aria-labelledby="forgot-password-heading"
                    onSubmit={handleSubmit}
                  >
                    <p className="text-sm text-gray-600">Enter your account email and we'll send you a link to reset your password.</p>

                    <div className="space-y-2">
                      <Label
                        htmlFor="forgot-email"
                        className="text-sm font-bold text-university-accent"
                      >
                        Email
                      </Label>
                      <Input
                        id="forgot-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        inputMode="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setSubmitError(null);
                        }}
                        className={fieldClassName}
                        required
                      />
                    </div>

                    {submitError ? (
                      <Alert variant="destructive">
                        <AlertCircle />
                        <AlertDescription>{submitError}</AlertDescription>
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
                          <span>Sending…</span>
                        </>
                      ) : (
                        "Send Reset Link"
                      )}
                    </Button>

                    <div className="text-center text-xs font-medium text-university-accent">
                      <Link
                        to="/login"
                        className="hover:underline"
                      >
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

import { AlertCircle, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import {
  AUTH_FORM_GLASS_INNER_CLASS,
  AUTH_PANEL_LOGO_CLASS_PROMINENT,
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
import { useForgotPasswordMutation } from "@/hooks/auth/useAuth";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";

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
                logoClassName={AUTH_PANEL_LOGO_CLASS_PROMINENT}
                showTagline={false}
                tone="onGradient"
              />
            </div>

            <div className={AUTH_SPLIT_FORM_CLASS}>
              <div className={AUTH_FORM_GLASS_INNER_CLASS}>
                <h1
                  id="forgot-password-heading"
                  className="mb-5 pb-0.5 text-center text-2xl font-bold leading-normal tracking-tight text-university-accent sm:text-3xl"
                >
                  Forgot password
                </h1>

                {submitted ? (
                  <div className="space-y-5 text-center">
                    {bypassResetUrl ? (
                      <div className="rounded-lg border border-yellow-300 bg-yellow-50 p-4 text-left text-sm text-yellow-900">
                        <p className="mb-2 font-semibold">
                          Email service is not configured — use this link to reset your password:
                        </p>
                        <a
                          href={bypassResetUrl}
                          className="break-all font-medium text-university-accent underline hover:no-underline"
                        >
                          {bypassResetUrl}
                        </a>
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        If an account exists for <strong className="text-foreground">{email}</strong>, we&apos;ve sent a reset
                        link. Check your inbox (and spam folder).
                      </p>
                    )}
                    <Link
                      to="/login"
                      className="block text-sm font-medium text-university-accent hover:underline"
                    >
                      Back to login
                    </Link>
                  </div>
                ) : (
                  <form
                    className="space-y-5"
                    aria-labelledby="forgot-password-heading"
                    onSubmit={handleSubmit}
                  >
                    <p className="text-sm text-muted-foreground">
                      Enter your account email and we&apos;ll send you a link to reset your password.
                    </p>

                    <div className="space-y-2">
                      <Label
                        htmlFor="forgot-email"
                        className="text-sm font-medium text-foreground"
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
                        className={generalFieldClassName}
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
                      className={publicFormPrimaryButtonClassName}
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
                        "Send reset link"
                      )}
                    </Button>

                    <div className="text-center text-xs">
                      <Link to="/login" className="font-medium text-university-accent hover:underline">
                        Back to login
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

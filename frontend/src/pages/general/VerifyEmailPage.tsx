import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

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
import {
	useResendRegistrationOtpMutation,
	useVerifyRegistrationEmailMutation,
} from "@/hooks/auth/useAuth";


const OTP_COOLDOWN_SECONDS = 60;

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const verificationId = searchParams.get("id");

  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(OTP_COOLDOWN_SECONDS);

  // useRef rather than useState so updating the interval handle doesn't trigger a re-render,
  // and so the latest handle is always accessible inside the setInterval callback and cleanup.
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Start countdown immediately — OTP was sent during registration.
  // Empty deps array is intentional: we only want this effect to run once on mount.
  useEffect(() => {
    if (countdown <= 0) return;
    intervalRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(intervalRef.current!);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current!);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const verifyMutation = useVerifyRegistrationEmailMutation();
  const resendMutation = useResendRegistrationOtpMutation();

	// Redirect to login if there is no verificationId in the URL
  useEffect(() => {
    if (!verificationId) {
      navigate("/login", { replace: true });
    }
  }, [verificationId, navigate]);

  if (!verificationId) return null;

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await verifyMutation.mutateAsync({ verificationId, otpCode: otp });
			// Token is stored by the mutation's onSuccess. Force a full reload so that
			// AuthContext re-hydrates from localStorage and ProtectedRoute allows entry.
      window.location.assign("/student/following");
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const handleResend = async () => {
    setError(null);
    setResendMessage(null);
    try {
      const res = await resendMutation.mutateAsync({ verificationId });
      setResendMessage(res.message);
			// Tear down the existing interval and restart a fresh 60-second countdown.
			// Using intervalRef lets us clear the old timer without a stale closure.
      setCountdown(OTP_COOLDOWN_SECONDS);
      clearInterval(intervalRef.current!);
      intervalRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      setError(getApiErrorMessage(err));
    }
  };

  const resendDisabled = countdown > 0 || resendMutation.isPending;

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
                extra={
                  <p className="max-w-[260px] text-center text-sm font-medium text-white/95">
                    Almost there! Check your email for a 6-digit verification code.
                  </p>
                }
              />
            </div>

            <div className={AUTH_SPLIT_FORM_CLASS}>
              <div className={AUTH_FORM_GLASS_INNER_CLASS}>
              <form
                onSubmit={handleVerify}
                className="flex flex-col gap-5"
                aria-labelledby="verify-heading"
              >
                <h1
                  id="verify-heading"
                  className="mb-2 pb-0.5 text-center text-2xl font-bold leading-normal tracking-tight text-university-accent sm:text-3xl"
                >
                  Verify Your Email
                </h1>

                <p className="text-center text-sm text-muted-foreground">
                  Enter the 6-digit code sent to your email. It expires in
                  <strong className="text-foreground">15 minutes</strong>.
                </p>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                {resendMessage && (
                  <Alert>
                    <AlertDescription>{resendMessage}</AlertDescription>
                  </Alert>
                )}

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="otp">Verification Code</Label>
                  <Input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
											onChange={(e) =>
												setOtp(
													e.target.value
														.replace(/\D/g, "")
														.slice(0, 6)
												)
											}
                    placeholder="123456"
                    required
                    autoComplete="one-time-code"
                    className={`${generalFieldClassName} text-center font-mono text-lg tracking-widest`}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={verifyMutation.isPending || otp.length !== 6}
                  className={publicFormPrimaryButtonClassName}
                >
                  {verifyMutation.isPending ? (
                    <>
                      <Loader2
                        className="h-4 w-4 shrink-0 animate-spin"
                        aria-hidden
                      />
                      <span>Verifying…</span>
                    </>
                  ) : (
                    "Verify Email"
                  )}
                </Button>

                <Button
                  type="button"
                  variant="ghost"
                  disabled={resendDisabled}
                  onClick={handleResend}
                  className="text-university-accent hover:bg-university-accent/5 hover:text-university-accent disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {resendMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Resending…
                    </>
                  ) : countdown > 0 ? (
                    `Resend in ${countdown}s`
                  ) : (
                    "Resend Code"
                  )}
                </Button>
              </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicPageBackground>
  );
}

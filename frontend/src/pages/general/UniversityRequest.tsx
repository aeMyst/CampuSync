import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Sketch from "@uiw/react-color-sketch";

import {
    AUTH_FORM_GLASS_INNER_CLASS,
    AUTH_PANEL_LOGO_CLASS_PROMINENT,
    AUTH_SPLIT_BRAND_CLASS,
    AUTH_SPLIT_FORM_CLASS,
    AUTH_SPLIT_SHELL_CLASS,
    AUTH_UNIVERSITY_STEP_GLASS_CLASS,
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
import { initiateUniversityRequest, resendUniversityOtp, verifyUniversityEmail } from "@/api/university/universityApi";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";

export default function UniversityRequest() {
  // Three-step wizard:
  //   Step 1 — collect university name + email, trigger OTP send
  //   Step 2 — enter the 6-digit OTP; on success the backend creates the account
  //   Step 3 — success screen, login credentials sent to the provided email
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [universityName, setUniversityName] = useState("");
  const [universityEmail, setUniversityEmail] = useState("");
  // `color` is the committed hex value sent to the API.
  // `color` is the committed hex value sent to the API.
  // `colorInput` is the raw text field value, which may be a partial hex
  // string while the user is typing — only synced to `color` once valid.
  const [color, setColor] = useState("#3348FF");
  const [colorInput, setColorInput] = useState("#3348FF");
  const [showPicker, setShowPicker] = useState(false);
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setShowPicker(false);
      }
    }
    if (showPicker) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showPicker]);
  const [verificationId, setVerificationId] = useState("");
  const [otp, setOtp] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      const res = await initiateUniversityRequest({ universityName, universityEmail, color });
      setVerificationId(res.verificationId);
      setStep(2);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await verifyUniversityEmail({ verificationId, otpCode: otp });
      setStep(3);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setResendMessage(null);
    setIsResending(true);
    try {
      const res = await resendUniversityOtp({ verificationId });
      setResendMessage(res.message);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsResending(false);
    }
  };

  const stepLabel =
    step === 1 ? "Register your university" : step === 2 ? "Verify your email" : "You're all set!";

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
                extra={
                  <div className={AUTH_UNIVERSITY_STEP_GLASS_CLASS}>
                    <p className="text-xs font-medium uppercase tracking-wide text-white/95">Step {step} of 3</p>
                    <p className="mt-1 text-sm font-semibold text-white">{stepLabel}</p>
                  </div>
                }
              />
            </div>

            <div className={AUTH_SPLIT_FORM_CLASS}>
              <div className={AUTH_FORM_GLASS_INNER_CLASS}>
              {step === 1 && (
                <form onSubmit={handleStep1Submit} className="flex flex-col gap-5">
                  <h1 className="pb-0.5 text-center text-2xl font-bold leading-normal tracking-tight text-university-accent sm:text-3xl">
                    University Request
                  </h1>

                  {error && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="university-name">University Name</Label>
                    <Input
                      id="university-name"
                      type="text"
                      value={universityName}
                      onChange={(e) => setUniversityName(e.target.value)}
                      placeholder="University of Calgary"
                      required
                      className={generalFieldClassName}
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="university-email">University Email</Label>
                    <Input
                      id="university-email"
                      type="email"
                      value={universityEmail}
                      onChange={(e) => setUniversityEmail(e.target.value)}
                      placeholder="yourname@youruniversity.ca"
                      required
                      className={generalFieldClassName}
                    />
                    <p className="text-xs text-muted-foreground">
                      Use an email address associated with your institution (e.g. yourname@youruniversity.ca).
                    </p>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="university-color">Accent Colour</Label>
                    <div
                      ref={pickerRef}
                      className="relative"
                    >
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setShowPicker((p) => !p)}
                          className="h-11 w-11 shrink-0 cursor-pointer rounded-md border border-border shadow-sm transition-transform hover:scale-105"
                          style={{ backgroundColor: color }}
                          aria-label="Open colour picker"
                        />
                        <Input
                          id="university-color"
                          type="text"
                          value={colorInput}
                          onChange={(e) => {
                            const v = e.target.value.toUpperCase();
                            setColorInput(v);
                            if (/^#[0-9A-Fa-f]{6}$/.test(v)) setColor(v);
                          }}
                          placeholder="#3348FF"
                          maxLength={7}
                          required
                          pattern="^#[0-9A-Fa-f]{6}$"
                          title="Must be a valid hex colour, e.g. #3348FF"
                          className={generalFieldClassName}
                        />
                      </div>
                      {showPicker && (
                        <div className="absolute left-0 top-14 z-50">
                          <Sketch
                            color={color}
                            onChange={(c) => {
                              setColor(c.hex.toUpperCase());
                              setColorInput(c.hex.toUpperCase());
                            }}
                          />
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">Choose your university's primary accent colour (e.g. #3348FF)</p>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className={publicFormPrimaryButtonClassName}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending code…
                      </>
                    ) : (
                      "Send Verification Code"
                    )}
                  </Button>

                  <p className="text-center text-sm text-muted-foreground">
                    Already have an account?{" "}
                    <Link
                      to="/login"
                      className="font-medium text-university-accent hover:underline"
                    >
                      Log in
                    </Link>
                  </p>
                </form>
              )}

              {step === 2 && (
                <form
                  onSubmit={handleStep2Submit}
                  className="flex flex-col gap-5"
                >
                  <h1 className="pb-0.5 text-center text-2xl font-bold leading-normal tracking-tight text-university-accent sm:text-3xl">
                    Enter Your Code
                  </h1>
                  <p className="text-center text-sm text-muted-foreground">
                    We sent a 6-digit code to <strong className="text-foreground">{universityEmail}</strong>. It expires in 15 minutes.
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
                      onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      placeholder="123456"
                      required
                      className={`${generalFieldClassName} text-center font-mono text-lg tracking-widest`}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting || otp.length !== 6}
                    className={publicFormPrimaryButtonClassName}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Verifying…
                      </>
                    ) : (
                      "Verify Code"
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    disabled={isResending}
                    onClick={handleResendOtp}
                    className="text-university-accent hover:bg-university-accent/5 hover:text-university-accent"
                  >
                    {isResending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Resending…
                      </>
                    ) : (
                      "Resend Code"
                    )}
                  </Button>

                  <p className="text-center text-xs text-muted-foreground">A 60-second cooldown applies between resend requests.</p>
                </form>
              )}

              {step === 3 && (
                <div className="flex flex-col items-center gap-5 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-100">
                    <svg
                      className="h-8 w-8 text-green-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M5 13l4 4L19 7"
                        />
                    </svg>
                  </div>
                  <h1 className="pb-0.5 text-center text-2xl font-bold leading-normal tracking-tight text-university-accent sm:text-3xl">Account Created!</h1>
                  <p className="text-sm text-muted-foreground">Your account has been created. Check your email for your login credentials and instructions to set a new password. Your university request is pending admin review.</p>
                    <Button
                    asChild
                    className={publicFormPrimaryButtonClassName}
                  >
                    <Link to="/login">Log In</Link>
                  </Button>
                </div>
              )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicPageBackground>
  );
}

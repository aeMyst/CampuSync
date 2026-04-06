import { AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Sketch from "@uiw/react-color-sketch";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { initiateUniversityRequest, resendUniversityOtp, verifyUniversityEmail } from "@/api/university/universityApi";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";

import campusyncLogo from "@/assets/campusync-logo.svg";

const fieldClassName = "h-12 border-2 border-[#4f7d68] bg-white focus-visible:ring-0";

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

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1500px] flex-col p-4 sm:p-6">
      <div className="flex flex-1 items-center justify-center">
        <div className="w-full max-w-[900px] rounded-[30px] bg-university-accent px-6 py-10 sm:px-10 sm:py-14">
          <div className="mx-auto grid max-w-[800px] items-center gap-10 md:grid-cols-2">
            {/* Left: logo + step indicator */}
            <div className="flex flex-col items-center text-center">
              <div className="mb-6 flex justify-center">
                <img
                  src={campusyncLogo}
                  alt="CampuSync"
                  className="h-38 sm:h-48"
                />
              </div>
              <div className="text-white">
                <p className="text-sm font-medium opacity-80">Step {step} of 3</p>
                <p className="mt-1 text-lg font-semibold">
                  {step === 1 && "Register your university"}
                  {step === 2 && "Verify your email"}
                  {step === 3 && "You're all set!"}
                </p>
              </div>
            </div>

            {/* Right: card */}
            <Card className="w-full rounded-2xl border-0 bg-[#f8f8f8] shadow-md">
              <CardContent className="px-6 py-7 sm:px-8">
                {step === 1 && (
                  <form
                    onSubmit={handleStep1Submit}
                    className="flex flex-col gap-5"
                  >
                    <h2 className="text-center text-2xl font-extrabold text-university-accent sm:text-3xl">University Request</h2>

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
                        className={fieldClassName}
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
                        className={fieldClassName}
                      />
                      <p className="text-xs text-muted-foreground">Please use the email address associated with your university (e.g. yourname@youruniversity.ca)</p>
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
                            className="h-12 w-12 flex-shrink-0 cursor-pointer rounded-md border-2 border-[#4f7d68] shadow-sm transition-transform hover:scale-105"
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
                            className={fieldClassName}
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
                      <p className="text-xs text-muted-foreground">Choose your university's primary accent colour (hex, e.g. #3348FF)</p>
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="h-12 bg-university-accent font-bold text-white hover:bg-university-accent/90"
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
                    <h2 className="text-center text-2xl font-extrabold text-university-accent sm:text-3xl">Enter Your Code</h2>
                    <p className="text-center text-sm text-muted-foreground">
                      We sent a 6-digit code to <strong>{universityEmail}</strong>. It expires in 15 minutes.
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
                        className={`${fieldClassName} text-center font-mono text-lg tracking-widest`}
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={isSubmitting || otp.length !== 6}
                      className="h-12 bg-university-accent font-bold text-white hover:bg-university-accent/90"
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
                      className="text-university-accent hover:text-university-accent/80"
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
                    <h2 className="text-2xl font-extrabold text-university-accent sm:text-3xl">Account Created!</h2>
                    <p className="text-sm text-muted-foreground">Your account has been created. Check your email for your login credentials and instructions to set a new password. Your university request is pending admin review.</p>
                    <Button
                      asChild
                      className="h-12 w-full bg-university-accent font-bold text-white hover:bg-university-accent/90"
                    >
                      <Link to="/login">Log In</Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

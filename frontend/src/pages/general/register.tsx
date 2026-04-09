import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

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
    publicFormSecondaryButtonClassName,
    PublicPageBackground,
} from "@/components/general/campusyncPublic";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";
import { useApprovedUniversities } from "@/hooks/university/useApprovedUniversities";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const {
    data: universities = [],
    isLoading: universitiesLoading,
    isError: universitiesError,
  } = useApprovedUniversities();

  const [selectedUniversity, setSelectedUniversity] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailPrefix, setEmailPrefix] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (universities.length > 0 && !selectedUniversity) {
      setSelectedUniversity(universities[0].id);
    }
  }, [universities, selectedUniversity]);

  const selectedDomain = useMemo(() => {
    const found = universities.find((u) => u.id === selectedUniversity);
    return found ? `@${found.emailDomain}` : "";
  }, [selectedUniversity, universities]);

  const fullEmail = useMemo(() => {
    const local = emailPrefix.trim().toLowerCase();
    const domain = selectedDomain.toLowerCase();
    return local ? `${local}${domain}` : "";
  }, [emailPrefix, selectedDomain]);

  const clearSubmitError = () => setSubmitError(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    if (!firstName.trim()) {
      setSubmitError("Please enter your first name.");
      return;
    }
    if (!fullEmail) {
      setSubmitError("Please enter your student email.");
      return;
    }
    if (password.length < 8) {
      setSubmitError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setSubmitError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { verificationId } = await register({
        firstName: firstName.trim(),
        lastName: lastName.trim() || null,
        email: fullEmail,
        password,
      });
      navigate(`/verify-email?id=${verificationId}`);
    } catch (err) {
      setSubmitError(getApiErrorMessage(err));
    } finally {
      setIsSubmitting(false);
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
                id="register-heading"
                className="mb-3 pb-0.5 text-center text-2xl font-bold leading-normal tracking-tight text-university-accent sm:mb-4 sm:text-3xl"
              >
                Create an account
              </h1>

              <p className="mb-3 text-center text-xs text-muted-foreground sm:mb-4 sm:text-sm">
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-university-accent hover:underline">
                  Log in
                </Link>
              </p>

              <form className="space-y-2.5" aria-labelledby="register-heading" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-foreground">University</Label>

                  <Select
                    value={selectedUniversity}
                    disabled={universitiesLoading}
                    onValueChange={(v) => {
                      setSelectedUniversity(v);
                      clearSubmitError();
                    }}
                  >
                    <SelectTrigger className={`${generalFieldClassName} h-10 text-sm`}>
                      <SelectValue
                        placeholder={universitiesLoading ? "Loading universities…" : "Select your university"}
                      />
                    </SelectTrigger>

                    <SelectContent>
                      {universities.map((u) => (
                        <SelectItem key={u.id} value={u.id}>
                          {u.universityName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {universitiesError && (
										<p className="text-xs text-red-600">
											Failed to load universities. Please refresh and try again.
										</p>
                  )}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground">
                      First Name
                    </Label>
                    <Input
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        clearSubmitError();
                      }}
                      autoComplete="given-name"
                      className={`${generalFieldClassName} h-10 text-sm`}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-foreground">
                      Last Name
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <Input
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        clearSubmitError();
                      }}
                      autoComplete="family-name"
                      className={`${generalFieldClassName} h-10 text-sm`}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-foreground">
                    Student Email
                  </Label>

                  <div className={`flex h-10 overflow-hidden rounded-md border border-border bg-background text-sm focus-within:border-university-accent focus-within:ring-2 focus-within:ring-university-accent/20`}>
                    <Input
                      value={emailPrefix}
                      onChange={(e) => {
                        setEmailPrefix(e.target.value);
                        clearSubmitError();
                      }}
                      placeholder="yourname"
                      autoComplete="off"
                      inputMode="email"
                      className="h-full flex-1 rounded-none border-0 bg-transparent px-3 py-2 shadow-none focus-visible:ring-0"
                    />
                    <div className="flex max-w-[45%] items-center border-l border-border bg-muted/50 px-2 text-xs font-medium text-foreground sm:text-sm">
                      <span className="truncate">
                        {selectedDomain}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-password" className="text-sm font-medium text-foreground">
                    Password
                  </Label>
                  <PasswordInput
                    id="register-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearSubmitError();
                    }}
                    autoComplete="new-password"
                    className={`${generalFieldClassName} h-10 text-sm`}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="register-confirm-password" className="text-sm font-medium text-foreground">
                    Confirm Password
                  </Label>
                  <PasswordInput
                    id="register-confirm-password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearSubmitError();
                    }}
                    autoComplete="new-password"
                    className={`${generalFieldClassName} h-10 text-sm`}
                  />
                </div>

                <div className="text-right text-xs">
                  <Link to="/university-request" className="font-medium text-university-accent hover:underline">
                    Don&apos;t see your university? Submit a request here
                  </Link>
                </div>

                {submitError ? (
                  <Alert variant="destructive" className="py-2">
                    <AlertCircle />
                    <AlertDescription>{submitError}</AlertDescription>
                  </Alert>
                ) : null}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className={publicFormPrimaryButtonClassName}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 shrink-0 animate-spin"
                        aria-hidden
                      />
                      <span>Creating account…</span>
                    </>
                  ) : (
                    "Register"
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate("/")}
                  className={publicFormSecondaryButtonClassName}
                >
                  Back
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

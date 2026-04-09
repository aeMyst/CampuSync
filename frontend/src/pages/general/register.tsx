import { useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { AlertCircle, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import {
    AUTH_FORM_GLASS_INNER_BASE_CLASS,
    AUTH_PANEL_LOGO_CLASS_PROMINENT,
    AUTH_SPLIT_BRAND_CLASS,
    AUTH_SPLIT_FORM_CLASS,
    AUTH_SPLIT_SHELL_BASE_CLASS,
    CampusyncBrandBlock,
    generalFieldClassName,
    MarketingTopNav,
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

// sentinel value for Radix Select (empty string is not valid as SelectItem value)
const NO_UNIVERSITY = "__none__";

const PLACEHOLDER_EMAIL_DOMAIN = "@university.ca";

// default `--university-accent`/logo panel (matches `index.css`)
const CAMPUSYNC_CORAL_HEX = "#ef6f6c";

// glows follow `var(--university-accent)`
const REGISTER_SHELL_BOX_SHADOW =
  "0 0 52px color-mix(in srgb, var(--university-accent) 52%, transparent),0 0 100px color-mix(in srgb, var(--university-accent) 28%, transparent),0 0 140px color-mix(in srgb, var(--university-accent) 14%, transparent)";

const REGISTER_INNER_BOX_SHADOW =
  "inset 0 1px 0 0 rgba(255,255,255,0.75),0 0 40px color-mix(in srgb, var(--university-accent) 18%, transparent)";

function resolveAccentHex(color: string | null | undefined): string {
  if (color == null || !String(color).trim()) return CAMPUSYNC_CORAL_HEX;
  let c = String(color).trim();
  if (!c.startsWith("#")) c = `#${c}`;
  if (/^#[0-9a-f]{6}$/i.test(c)) return c.toLowerCase();
  const short = /^#([0-9a-f]{3})$/i.exec(c);
  if (short) {
    const [r, g, b] = short[1];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return CAMPUSYNC_CORAL_HEX;
}

// solid accent fill
const REGISTER_SUBMIT_BUTTON_CLASS =
  "flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-university-accent font-semibold text-white shadow-md shadow-university-accent/30 transition-all duration-300 hover:!bg-university-accent hover:-translate-y-0.5 hover:shadow-lg hover:shadow-university-accent/35 active:translate-y-0 active:scale-[0.99] disabled:translate-y-0 disabled:shadow-none";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const {
    data: universities = [],
    isLoading: universitiesLoading,
    isError: universitiesError,
  } = useApprovedUniversities();

  const [selectedUniversityId, setSelectedUniversityId] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailPrefix, setEmailPrefix] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const selectedUniversity = useMemo(
    () => universities.find((u) => u.id === selectedUniversityId),
    [universities, selectedUniversityId],
  );

  const accentHex = useMemo(
    () => resolveAccentHex(selectedUniversity?.color),
    [selectedUniversity],
  );

  const registerThemeRootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    registerThemeRootRef.current?.style.setProperty(
      "--university-accent",
      accentHex,
    );
  }, [accentHex]);

  const emailDomainSuffix = selectedUniversity
    ? `@${selectedUniversity.emailDomain}`
    : PLACEHOLDER_EMAIL_DOMAIN;

  const fullEmail = useMemo(() => {
    const local = emailPrefix.trim().toLowerCase();
    if (!local || !selectedUniversity) return "";
    const domain = selectedUniversity.emailDomain.trim().toLowerCase();
    return `${local}@${domain}`;
  }, [emailPrefix, selectedUniversity]);

  const clearSubmitError = () => setSubmitError(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    if (!firstName.trim()) {
      setSubmitError("Please enter your first name.");
      return;
    }
    if (!selectedUniversityId || !selectedUniversity) {
      setSubmitError("Please select your university.");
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
      <div
        ref={registerThemeRootRef}
        className="flex min-h-[100dvh] flex-col overflow-x-hidden overflow-y-auto"
      >
        <div className="flex shrink-0 justify-end px-4 pt-4 sm:px-6">
          <MarketingTopNav />
        </div>

        <div className="flex w-full flex-1 flex-col items-center px-4 py-8 sm:px-6 sm:py-10">
          <div
            className={`${AUTH_SPLIT_SHELL_BASE_CLASS} my-auto w-full transition-[box-shadow] duration-300 ease-out`}
            style={{ boxShadow: REGISTER_SHELL_BOX_SHADOW }}
          >
            <div
              className={`${AUTH_SPLIT_BRAND_CLASS} transition-[background-color] duration-300 ease-out`}
              style={{ backgroundColor: accentHex }}
            >
              <CampusyncBrandBlock
                align="center"
                logoClassName={AUTH_PANEL_LOGO_CLASS_PROMINENT}
                showTagline={false}
                tone="onGradient"
              />
            </div>

            <div className={AUTH_SPLIT_FORM_CLASS}>
              <div
                className={`${AUTH_FORM_GLASS_INNER_BASE_CLASS} transition-[box-shadow] duration-300 ease-out`}
                style={{ boxShadow: REGISTER_INNER_BOX_SHADOW }}
              >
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
                    value={selectedUniversityId === "" ? NO_UNIVERSITY : selectedUniversityId}
                    disabled={universitiesLoading}
                    onValueChange={(v) => {
                      setSelectedUniversityId(v === NO_UNIVERSITY ? "" : v);
                      clearSubmitError();
                    }}
                  >
                    <SelectTrigger className={`${generalFieldClassName} h-10 text-sm`}>
                      <SelectValue
                        placeholder={universitiesLoading ? "Loading universities…" : "Select your university"}
                      />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value={NO_UNIVERSITY}>Select your university</SelectItem>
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
                        {emailDomainSuffix}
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
                  className={REGISTER_SUBMIT_BUTTON_CLASS}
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

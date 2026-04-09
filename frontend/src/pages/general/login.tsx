import { AlertCircle, Loader2 } from "lucide-react";
import { useState, type FormEvent } from "react";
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
import { useAuth } from "@/context/AuthContext";
import { getApiErrorMessage } from "@/lib/apiErrorMessage";
import { UserRole } from "@/types/user";

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const profile = await login({ email, password });
      navigate(profile.role === UserRole.ADMIN ? "/admin/dashboard" : "/student/following");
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
                id="login-heading"
                className="mb-5 pb-0.5 text-center text-2xl font-bold leading-normal tracking-tight text-university-accent sm:text-3xl"
              >
                Log in
              </h1>

              <form className="space-y-4" aria-labelledby="login-heading" onSubmit={handleSubmit}>
                <div className="space-y-2">
                  <Label htmlFor="login-email" className="text-sm font-medium text-foreground">
                    Email
                  </Label>
                  <Input
                    id="login-email"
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
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="login-password" className="text-sm font-medium text-foreground">
                    Password
                  </Label>
                  <PasswordInput
                    id="login-password"
                    name="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setSubmitError(null);
                    }}
                    className={generalFieldClassName}
                  />
                </div>

                {submitError ? (
                  <Alert variant="destructive">
                    <AlertCircle />
                    <AlertDescription>{submitError}</AlertDescription>
                  </Alert>
                ) : null}

                <Button type="submit" disabled={isSubmitting} className={publicFormPrimaryButtonClassName}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden />
                      <span>Signing in…</span>
                    </>
                  ) : (
                    "Sign in"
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

                <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <Link to="/forgot-password" className="font-medium text-university-accent hover:underline">
                    Forgot password?
                  </Link>
                  <Link to="/register" className="font-medium text-university-accent hover:underline">
                  Not yet a member? Register here
                  </Link>
                </div>
              </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PublicPageBackground>
  );
}

import axios from "axios";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { logout as apiLogout } from "@/api/auth/authApi";
import { AUTH_TOKEN_STORAGE_KEY, getAppLoginPath, isUnauthorizedError } from "@/api/client";
import { getMyUniversityRequest } from "@/api/university/universityApi";
import { getMe } from "@/api/user/userApi";
import { useLoginMutation, useRegisterMutation } from "@/hooks/auth/useAuth";
import type { EmailNotVerifiedError, LoginUserRequest, RegisterUserRequest } from "@/types/auth";
import type { UniversityApprovalStatus } from "@/types/university";
import type { UserProfile } from "@/types/user";

export type { LoginUserRequest, RegisterUserRequest };

export interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  // false after the initial token + /users/me attempt finishes
  isLoading: boolean;
  // null means no restriction (approved university or admin)
  universityApprovalStatus: UniversityApprovalStatus | null;
  // null for admins and users with no university request
  universityId: string | null;
  universityName: string | null;
  login: (credentials: LoginUserRequest) => Promise<UserProfile>;
  register: (body: RegisterUserRequest) => Promise<{ verificationId: string }>;
  logout: () => void;
  refreshUser: () => Promise<UserProfile>;
}

const DEFAULT_UNIVERSITY_ACCENT = "#ef6f6c";

// Writes the university's brand colour directly onto the document root so that
// every Tailwind class using `university-accent` (NavBar, register page, club
// forms, etc.) immediately reflects the correct colour without a page reload.
function applyUniversityAccent(color: string | null) {
  document.documentElement.style.setProperty("--university-accent", color ?? DEFAULT_UNIVERSITY_ACCENT);
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [universityApprovalStatus, setUniversityApprovalStatus] = useState<UniversityApprovalStatus | null>(null);
  const [universityId, setUniversityId] = useState<string | null>(null);
  const [universityName, setUniversityName] = useState<string | null>(null);

  const { mutateAsync: loginMutateAsync } = useLoginMutation();
  const { mutateAsync: registerMutateAsync } = useRegisterMutation();

  const fetchCurrentUser = useCallback(() => getMe(), []);

  const fetchUniversityStatus = useCallback(async (role: UserProfile["role"]) => {
    if (role === "ADMIN") return;
    try {
      const req = await getMyUniversityRequest();
      setUniversityApprovalStatus(req.approvalStatus);
      setUniversityId(req.universityId);
      setUniversityName(req.universityName);
      // Apply the brand colour so the UI themes immediately after login/hydration.
      applyUniversityAccent(req.color);
    } catch {
      // 404 = user has no university request (joined an already-approved university)
      setUniversityApprovalStatus(null);
      setUniversityId(null);
      setUniversityName(null);
      // Reset to the default so non-university users don't inherit a stale colour.
      applyUniversityAccent(null);
    }
  }, []);

  const login = useCallback(
    async (credentials: LoginUserRequest): Promise<UserProfile> => {
      try {
        await loginMutateAsync(credentials);
      } catch (err) {
        // Unverified user — backend returns 403 EMAIL_NOT_VERIFIED with a verificationId.
        if (axios.isAxiosError(err) && err.response?.status === 403) {
          const data = err.response.data as EmailNotVerifiedError;
          if (data?.code === "EMAIL_NOT_VERIFIED") {
            window.location.assign(`/verify-email?id=${data.verificationId}`);
            // window.location.assign triggers a full-page navigation, so this promise will
            // never settle. Returning a never-resolving promise prevents the caller from
            // receiving an error or a null user while the browser is mid-redirect.
            return new Promise(() => {});
          }
        }
        throw err;
      }
      try {
        const nextUser = await fetchCurrentUser();
        setUser(nextUser);
        await fetchUniversityStatus(nextUser.role);
        return nextUser;
      } catch (error) {
        if (isUnauthorizedError(error)) {
          localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        }
        setUser(null);
        throw error;
      }
    },
    [fetchCurrentUser, fetchUniversityStatus, loginMutateAsync],
  );

  const register = useCallback(
    async (body: RegisterUserRequest): Promise<{ verificationId: string }> => {
      const result = await registerMutateAsync(body);
      if (result.token) {
        // Bypass mode: the backend skipped OTP verification and returned a JWT directly.
        // Store the token before navigating so any subsequent /users/me call (e.g. from
        // a hydration effect after the page loads) finds it in localStorage immediately.
        // The never-settling promise prevents the register page from briefly rendering
        // an error state while window.location.assign is still in progress.
        localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, result.token);
        window.location.assign("/student/following");
        return new Promise(() => {});
      }
      return { verificationId: result.verificationId! };
    },
    [registerMutateAsync],
  );

  const logout = useCallback(() => {
    apiLogout();
    setUser(null);
    setUniversityApprovalStatus(null);
    setUniversityId(null);
    setUniversityName(null);
    // Reset the accent colour so the login page doesn't show the previous
    // user's university branding if they log out and a new user logs in.
    applyUniversityAccent(null);
    window.location.assign(getAppLoginPath());
  }, []);

  const refreshUser = useCallback(async (): Promise<UserProfile> => {
    try {
      const nextUser = await fetchCurrentUser();
      setUser(nextUser);
      return nextUser;
    } catch (error) {
      if (isUnauthorizedError(error)) {
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      }
      setUser(null);
      throw error;
    }
  }, [fetchCurrentUser]);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      if (!localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)) {
        if (!cancelled) {
          setUser(null);
          setIsLoading(false);
        }
        return;
      }

      try {
        const nextUser = await fetchCurrentUser();
        if (!cancelled) {
          setUser(nextUser);
          if (nextUser.role !== "ADMIN") {
            try {
              const req = await getMyUniversityRequest();
              if (!cancelled) {
                setUniversityApprovalStatus(req.approvalStatus);
                setUniversityId(req.universityId);
                setUniversityName(req.universityName);
                applyUniversityAccent(req.color);
              }
            } catch {
              if (!cancelled) {
                setUniversityApprovalStatus(null);
                setUniversityId(null);
                setUniversityName(null);
                applyUniversityAccent(null);
              }
            }
          }
        }
      } catch (err) {
        // Strict Mode remounts this effect; ignore stale results so we don't clear a valid session
        if (cancelled) {
          return;
        }
        if (isUnauthorizedError(err)) {
          localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        }
        setUser(null);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void hydrate();

    return () => {
      cancelled = true;
    };
  }, [fetchCurrentUser]);

  // memoize the value to avoid re-rendering
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
      universityApprovalStatus,
      universityId,
      universityName,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isLoading, universityApprovalStatus, universityId, universityName, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// hook to access auth context
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

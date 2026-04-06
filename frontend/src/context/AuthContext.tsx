import axios from "axios";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { logout as apiLogout } from "@/api/auth/authApi";
import { AUTH_TOKEN_STORAGE_KEY, getAppLoginPath } from "@/api/client";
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
  login: (credentials: LoginUserRequest) => Promise<UserProfile>;
  register: (body: RegisterUserRequest) => Promise<{ verificationId: string }>;
  logout: () => void;
  refreshUser: () => Promise<UserProfile>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [universityApprovalStatus, setUniversityApprovalStatus] = useState<UniversityApprovalStatus | null>(null);

  const { mutateAsync: loginMutateAsync } = useLoginMutation();
  const { mutateAsync: registerMutateAsync } = useRegisterMutation();

  const fetchCurrentUser = useCallback(() => getMe(), []);

  const fetchUniversityStatus = useCallback(async (role: UserProfile["role"]) => {
    if (role === "ADMIN") return;
    try {
      const req = await getMyUniversityRequest();
      setUniversityApprovalStatus(req.approvalStatus);
    } catch {
      // 404 = user has no university request (joined an already-approved university)
      setUniversityApprovalStatus(null);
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
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        setUser(null);
        throw error;
      }
    },
    [fetchCurrentUser, fetchUniversityStatus, loginMutateAsync],
  );

  const register = useCallback(
    async (body: RegisterUserRequest): Promise<{ verificationId: string }> => {
      const result = await registerMutateAsync(body);
      return { verificationId: result.verificationId };
    },
    [registerMutateAsync],
  );

  const logout = useCallback(() => {
    apiLogout();
    setUser(null);
    setUniversityApprovalStatus(null);
    window.location.assign(getAppLoginPath());
  }, []);

  const refreshUser = useCallback(async (): Promise<UserProfile> => {
    try {
      const nextUser = await fetchCurrentUser();
      setUser(nextUser);
      return nextUser;
    } catch (error) {
      localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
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
              if (!cancelled) setUniversityApprovalStatus(req.approvalStatus);
            } catch {
              if (!cancelled) setUniversityApprovalStatus(null);
            }
          }
        }
      } catch {
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        if (!cancelled) {
          setUser(null);
        }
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
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, isLoading, universityApprovalStatus, login, register, logout, refreshUser],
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

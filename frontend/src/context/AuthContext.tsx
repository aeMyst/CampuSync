import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { logout as apiLogout } from "@/api/auth/authApi";
import { AUTH_TOKEN_STORAGE_KEY, getAppLoginPath } from "@/api/client";
import { getMyUniversityRequest } from "@/api/university/universityApi";
import { getMe } from "@/api/user/userApi";
import { useLoginMutation, useRegisterMutation } from "@/hooks/auth/useAuth";
import type { LoginUserRequest, RegisterUserRequest } from "@/types/auth";
import type { UserProfile } from "@/types/user";

export type { LoginUserRequest, RegisterUserRequest };

export interface AuthContextValue {
  user: UserProfile | null;
  isAuthenticated: boolean;
  // false after the initial token + /users/me attempt finishes
  isLoading: boolean;
  login: (credentials: LoginUserRequest) => Promise<UserProfile>;
  register: (body: RegisterUserRequest) => Promise<UserProfile>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const { mutateAsync: loginMutateAsync } = useLoginMutation();
  const { mutateAsync: registerMutateAsync } = useRegisterMutation();

  const fetchCurrentUser = useCallback(() => getMe(), []);

  const login = useCallback(
    async (credentials: LoginUserRequest): Promise<UserProfile> => {
      await loginMutateAsync(credentials);
      try {
        const nextUser = await fetchCurrentUser();
        setUser(nextUser);
        // After login, non-admin users whose university is still PENDING or DENIED are
        // hard-redirected to the pending page. A 404 from the endpoint means the user
        // has no university request at all, so we let them proceed normally.
        if (nextUser.role !== "ADMIN") {
          try {
            const req = await getMyUniversityRequest();
            if (req.approvalStatus === "PENDING" || req.approvalStatus === "DENIED") {
              window.location.assign("/university-pending");
              return nextUser;
            }
          } catch {
            // No university request — proceed normally
          }
        }
        return nextUser;
      } catch (error) {
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        setUser(null);
        throw error;
      }
    },
    [fetchCurrentUser, loginMutateAsync],
  );

  const register = useCallback(
    async (body: RegisterUserRequest): Promise<UserProfile> => {
      await registerMutateAsync(body);
      try {
        const nextUser = await fetchCurrentUser();
        setUser(nextUser);
        return nextUser;
      } catch (error) {
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        setUser(null);
        throw error;
      }
    },
    [fetchCurrentUser, registerMutateAsync],
  );

  const logout = useCallback(() => {
    apiLogout();
    setUser(null);
    window.location.assign(getAppLoginPath());
  }, []);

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
      login,
      register,
      logout,
    }),
    [user, isLoading, login, register, logout],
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

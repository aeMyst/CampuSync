import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import api, { AUTH_TOKEN_STORAGE_KEY } from "@/services/api";
import type { LoginRequest, RegisterRequest } from "@/services/authService";
import * as authService from "@/services/authService";
import type { AuthUser } from "@/types/authUser";

export type { LoginRequest, RegisterRequest };

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  // false after the initial token + /users/me attempt finishes
  isLoading: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  register: (body: RegisterRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

// must render under BrowserRouter (see App.tsx) so useNavigate works
export function AuthProvider({ children }: AuthProviderProps) {
  const navigate = useNavigate();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchCurrentUser = useCallback(async (): Promise<AuthUser> => {
    const { data } = await api.get<AuthUser>("/users/me");
    return data;
  }, []);

  const login = useCallback(
    async (credentials: LoginRequest) => {
      await authService.login(credentials);
      try {
        setUser(await fetchCurrentUser());
      } catch (error) {
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        setUser(null);
        throw error;
      }
    },
    [fetchCurrentUser],
  );

  const register = useCallback(
    async (body: RegisterRequest) => {
      await authService.register(body);
      try {
        setUser(await fetchCurrentUser());
      } catch (error) {
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
        setUser(null);
        throw error;
      }
    },
    [fetchCurrentUser],
  );

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    navigate("/login", { replace: true });
  }, [navigate]);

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

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

// hook to access auth context
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (ctx === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

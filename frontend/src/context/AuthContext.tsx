import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import api, { AUTH_TOKEN_STORAGE_KEY } from "@/services/api";
import type { AuthUser } from "@/types/authUser";

export interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  // false after the initial token + /users/me attempt finishes
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

// put inside BrowserRouter in App.tsx when connecting
export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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
        const { data } = await api.get<AuthUser>("/users/me");
        if (!cancelled) {
          setUser(data);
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
  }, []);

  // memoize the value to avoid re-rendering
  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user !== null,
      isLoading,
    }),
    [user, isLoading],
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

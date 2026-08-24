"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { SessionUser } from "@/lib/types";

export interface ApiError extends Error {
  status: number;
  fields?: Record<string, string>;
}

async function callAuthApi(path: string, body: Record<string, string>) {
  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const payload = (await response.json().catch(() => null)) as
    | { user?: SessionUser; error?: string; fields?: Record<string, string> }
    | null;

  if (!response.ok) {
    const error = new Error(
      payload?.error ?? "Something went wrong. Please try again.",
    ) as ApiError;
    error.status = response.status;
    error.fields = payload?.fields;
    throw error;
  }

  return payload?.user ?? null;
}

interface AuthContextValue {
  user: SessionUser | null;
  /** True until the initial /api/auth/me check resolves. */
  isLoading: boolean;
  /** Current open modal ("login" | "register") or null when closed. */
  authMode: "login" | "register" | null;
  openAuth: (mode: "login" | "register") => void;
  closeAuth: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    // Bootstrap the session from the HttpOnly cookie.
    fetch("/api/auth/me")
      .then(async (response) => {
        if (!response.ok) return null;
        const data = (await response.json()) as { user: SessionUser };
        return data.user;
      })
      .then((sessionUser) => {
        if (mountedRef.current) setUser(sessionUser);
      })
      .catch(() => undefined)
      .finally(() => {
        if (mountedRef.current) setIsLoading(false);
      });
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const sessionUser = await callAuthApi("/api/auth/login", { email, password });
    setUser(sessionUser);
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const sessionUser = await callAuthApi("/api/auth/register", { name, email, password });
    setUser(sessionUser);
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      authMode,
      openAuth: (mode) => setAuthMode(mode),
      closeAuth: () => setAuthMode(null),
      login,
      register,
      logout,
    }),
    [user, isLoading, authMode, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within <AuthProvider>");
  return context;
}

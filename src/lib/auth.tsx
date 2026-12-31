"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiFetch, getAccessToken, setAccessToken } from "@/lib/api";

export type UserRole = "donor" | "volunteer" | "admin";
export type UserStatus = "active" | "blocked";
export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-";

export interface AuthUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  avatar?: string;
  image?: string;
  bloodGroup?: BloodGroup;
  district?: string;
  upazila?: string;
  role: UserRole;
  status: UserStatus;
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  refreshSession: () => Promise<AuthUser | null>;
  login: (email: string, password: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchJwtToken(): Promise<string | null> {
  try {
    const res = await apiFetch<{ success?: boolean; token?: string }>(
      "/api/auth/jwt",
      {
        method: "POST",
        skipAuth: true,
      }
    );
    if (res?.token) {
      setAccessToken(res.token);
      return res.token;
    }
    setAccessToken(null);
    return null;
  } catch {
    setAccessToken(null);
    return null;
  }
}

async function fetchCurrentUser(): Promise<AuthUser | null> {
  try {
    const res = await apiFetch<{ success?: boolean; data?: AuthUser; user?: AuthUser } | AuthUser>(
      "/api/users/me",
      { method: "GET" }
    );
    if (res && typeof res === "object") {
      if ("data" in res && res.data) return res.data;
      if ("user" in res && res.user) return res.user;
      if ("email" in res) return res as AuthUser;
    }
    return null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshSession = useCallback(async (): Promise<AuthUser | null> => {
    setIsLoading(true);
    try {
      const issuedToken = await fetchJwtToken();
      if (!issuedToken) {
        setToken(null);
        setUser(null);
        return null;
      }

      setToken(issuedToken);
      const profile = await fetchCurrentUser();
      setUser(profile);
      return profile;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshSession();
  }, [refreshSession]);

  const login = useCallback(
    async (email: string, password: string): Promise<AuthUser> => {
      await apiFetch("/api/auth/sign-in/email", {
        method: "POST",
        skipAuth: true,
        body: JSON.stringify({ email, password }),
      });

      const profile = await refreshSession();
      if (!profile) {
        throw new Error("Signed in, but failed to load user profile.");
      }
      return profile;
    },
    [refreshSession]
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await apiFetch("/api/auth/sign-out", {
        method: "POST",
        skipAuth: true,
      });
    } catch {
      // Clear local state even if server sign-out fails
    } finally {
      setAccessToken(null);
      setToken(null);
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(user),
      refreshSession,
      login,
      logout,
    }),
    [user, token, isLoading, refreshSession, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}

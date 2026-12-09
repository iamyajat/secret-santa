"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  getFirebaseClientAuth,
  isFirebaseClientConfigured,
  signInWithGoogle,
  signOutFirebase,
} from "@/lib/firebase-client";
import { apiClient, isDemoModeActive } from "@/lib/api-client";
import { DEMO_USER } from "@/lib/demo-store";
import { DEFAULT_CRITTER_ID } from "@/lib/critters";

export interface ClubhouseUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  defaultCritterId: string;
  isDemo?: boolean;
}

interface AuthContextValue {
  user: ClubhouseUser | null;
  loading: boolean;
  isDemoMode: boolean;
  isConfigured: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<ClubhouseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isConfigured = isFirebaseClientConfigured();
  const isDemoMode = isDemoModeActive();

  useEffect(() => {
    if (isDemoMode) {
      setUser({ ...DEMO_USER, isDemo: true });
      setLoading(false);
      return;
    }

    const auth = getFirebaseClientAuth();
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const mapped: ClubhouseUser = {
          uid: fbUser.uid,
          email: fbUser.email ?? "",
          displayName: fbUser.displayName ?? "Holiday Friend",
          photoURL: fbUser.photoURL ?? "",
          defaultCritterId: DEFAULT_CRITTER_ID,
        };
        setUser(mapped);
        try {
          await apiClient.syncUser({ displayName: mapped.displayName });
        } catch {
          // Non-fatal on initial sync if MongoDB isn't configured yet
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [isDemoMode]);

  const loginWithGoogle = async () => {
    setError(null);
    if (isDemoMode) {
      setUser({ ...DEMO_USER, isDemo: true });
      return;
    }
    if (!isConfigured) {
      setError(
        "Firebase isn't connected yet! Add your NEXT_PUBLIC_FIREBASE_* values to .env.local (or set NEXT_PUBLIC_DEMO_MODE=true for local preview)."
      );
      return;
    }
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Google Sign-In cancelled";
      if (!msg.includes("popup-closed-by-user")) {
        setError(msg);
      }
    }
  };

  const logout = async () => {
    setError(null);
    if (isDemoMode) {
      setUser(null);
      return;
    }
    await signOutFirebase();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode,
        isConfigured,
        loginWithGoogle,
        logout,
        error,
        clearError: () => setError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

import { useActor, useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { createActor } from "../backend";
import type { User, UserRole } from "../types";

interface AuthContextValue {
  isAuthenticated: boolean;
  isInitializing: boolean;
  login: () => void;
  logout: () => void;
  user: User | null;
  principal: string | null;
  registerUser: (name: string, role: UserRole) => Promise<User>;
  triggerDailyLogin: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { identity, isAuthenticated, isInitializing, login, clear } =
    useInternetIdentity();
  const { actor } = useActor(createActor);
  const [user, setUser] = useState<User | null>(null);

  const principal = identity?.getPrincipal().toString() ?? null;

  // Load user profile on auth change
  useEffect(() => {
    if (!isAuthenticated || !actor || !identity) {
      setUser(null);
      return;
    }
    void actor.getUser(identity.getPrincipal()).then((u) => {
      setUser(u ?? null);
    });
  }, [isAuthenticated, actor, identity]);

  // Daily login on session start
  useEffect(() => {
    if (!isAuthenticated || !actor || !user) return;
    void actor.dailyLogin().catch(() => {});
  }, [isAuthenticated, actor, user]);

  const registerUser = useCallback(
    async (name: string, role: UserRole): Promise<User> => {
      if (!actor) throw new Error("Actor not ready");
      const u = await actor.registerUser(name, role);
      setUser(u);
      return u;
    },
    [actor],
  );

  const triggerDailyLogin = useCallback(async () => {
    if (!actor) return;
    await actor.dailyLogin();
    if (identity) {
      const u = await actor.getUser(identity.getPrincipal());
      setUser(u ?? null);
    }
  }, [actor, identity]);

  const refreshUser = useCallback(async () => {
    if (!actor || !identity) return;
    const u = await actor.getUser(identity.getPrincipal());
    setUser(u ?? null);
  }, [actor, identity]);

  const logout = useCallback(() => {
    setUser(null);
    clear();
  }, [clear]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        isInitializing,
        login,
        logout,
        user,
        principal,
        registerUser,
        triggerDailyLogin,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

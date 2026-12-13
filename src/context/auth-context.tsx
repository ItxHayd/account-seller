import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, supabase } from "../utils/api";
import type { AuthState, RegisterInput, User, UserProfile } from "../types";

const TOKEN_KEY = "assetora_token";
const USER_KEY = "assetora_user";

const AuthContext = createContext<AuthState | undefined>(undefined);

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

function readStoredUser(): User | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as User) : null;
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Hydrate the session from Supabase session / local storage
  useEffect(() => {
    let cancelled = false;

    async function initAuth() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.access_token) {
          localStorage.setItem(TOKEN_KEY, session.access_token);
        }

        const fresh = await api.getMe();
        if (cancelled) return;
        setUser(fresh);
        setIsAuthenticated(true);
        localStorage.setItem(USER_KEY, JSON.stringify(fresh));
      } catch {
        if (cancelled) return;
        const stored = readStoredUser();
        const token = localStorage.getItem(TOKEN_KEY);
        if (token && stored) {
          setUser(stored);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.access_token) {
        localStorage.setItem(TOKEN_KEY, session.access_token);
        try {
          const fresh = await api.getMe();
          setUser(fresh);
          setIsAuthenticated(true);
          localStorage.setItem(USER_KEY, JSON.stringify(fresh));
        } catch {
          // ignore
        }
      } else {
        setUser(null);
        setIsAuthenticated(false);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      }
    });

    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, []);

  const persistSession = useCallback((nextUser: User, token: string) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
    setUser(nextUser);
    setIsAuthenticated(true);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await api.login(email, password);
      persistSession(response.user, response.token);
    },
    [persistSession],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const response = await api.register({
        email: input.email,
        password: input.password,
        role: input.role,
        firstName: input.firstName,
        lastName: input.lastName,
      });
      persistSession(response.user, response.token);
    },
    [persistSession],
  );

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } catch {
      // Even if the server call fails the local session must end.
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  const verifyEmail = useCallback(async (token: string) => {
    await api.verifyEmail(token);
    setUser((current) => (current ? { ...current, emailVerified: true } : current));
    const stored = readStoredUser();
    if (stored) localStorage.setItem(USER_KEY, JSON.stringify({ ...stored, emailVerified: true }));
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    await api.requestPasswordReset(email);
  }, []);

  const updateProfile = useCallback(async (patch: Partial<UserProfile>) => {
    setUser((current) => {
      if (!current) return current;
      const next: User = { ...current, userProfile: { ...current.userProfile!, ...patch } as UserProfile };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
    try {
      const me = await api.getMe();
      if (me.userProfile) {
        await supabase.from("user_profiles").update(patch).eq("user_id", me.id);
      } else {
        await supabase.from("user_profiles").insert({ user_id: me.id, ...patch });
      }
    } catch {
      // Fallback local update already applied
    }
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      user,
      isAuthenticated,
      isLoading,
      login,
      register: register as AuthState["register"],
      logout,
      verifyEmail,
      requestPasswordReset,
      updateProfile: updateProfile as AuthState["updateProfile"],
    }),
    [user, isAuthenticated, isLoading, login, register, logout, verifyEmail, requestPasswordReset, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthContext;

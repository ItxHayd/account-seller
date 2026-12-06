import { type ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/auth-context";
import type { UserRole } from "../types";
import { LinkButton } from "./ui/Button";

function FullPageSpinner({ label }: { label: string }) {
  return (
    <div className="grid min-h-screen place-items-center" role="status" aria-live="polite">
      <div className="flex flex-col items-center gap-3 text-muted">
        <Loader2 className="h-6 w-6 animate-spin text-primary-500" aria-hidden />
        <p className="text-sm">{label}</p>
      </div>
    </div>
  );
}

function Forbidden({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-2xl font-bold text-ink">Not available for your account</h1>
      <p className="mt-3 text-slate-600">{message}</p>
      <div className="mt-6 flex items-center justify-center gap-3">
        <LinkButton to="/marketplace" variant="outline">Browse assets</LinkButton>
        <LinkButton to="/">Go home</LinkButton>
      </div>
    </div>
  );
}

/**
 * Requires a signed-in session. Unauthenticated visitors are sent to the login
 * page and returned to the page they wanted afterwards.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageSpinner label="Checking your session…" />;
  if (!isAuthenticated) {
    return (
      <Navigate
        to="/auth/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }
  return <>{children}</>;
}

/**
 * Requires one of the listed roles. Admins pass every role check so the
 * dashboard stays reachable for support and oversight work.
 */
export function RequireRole({ roles, children }: { roles: UserRole[]; children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageSpinner label="Checking your session…" />;
  if (!isAuthenticated) {
    return <Navigate to="/auth/login" replace state={{ from: location.pathname + location.search }} />;
  }
  if (!user) return <Navigate to="/auth/login" replace />;

  if (user.role === "admin") return <>{children}</>;
  if (!roles.includes(user.role)) {
    return (
      <Forbidden
        message="This area is limited to a different account type. Switch accounts or contact support if you believe you are seeing this in error."
      />
    );
  }
  return <>{children}</>;
}

/** Sends already-signed-in users away from the login and register screens. */
export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <FullPageSpinner label="Checking your session…" />;
  if (isAuthenticated) return <Navigate to="/buyer" replace />;
  return <>{children}</>;
}

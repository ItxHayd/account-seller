import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import { RedirectIfAuthenticated, RequireAuth, RequireRole } from "./components/RouteGuards";
import RouteLoading from "./components/RouteLoading";

/*
 * Public marketing and marketplace screens are lazy-loaded so the initial bundle
 * stays small; everything below the fold of a first visit loads on demand.
 */
const HomePage = lazy(() => import("./pages/HomePage"));
const MarketplacePage = lazy(() => import("./pages/MarketplacePage"));
const AssetDetailPage = lazy(() => import("./pages/AssetDetailPage"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const TrustPage = lazy(() => import("./pages/TrustPage"));
const AboutPage = lazy(() => import("./pages/AboutPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const RegisterPage = lazy(() => import("./pages/auth/RegisterPage"));
const ForgotPasswordPage = lazy(() => import("./pages/auth/ForgotPasswordPage"));
const VerifyEmailPage = lazy(() => import("./pages/auth/VerifyEmailPage"));

const SellerDashboardPage = lazy(() => import("./pages/seller/SellerDashboardPage"));
const CreateListingPage = lazy(() => import("./pages/seller/CreateListingPage"));
const SellerListingsPage = lazy(() => import("./pages/seller/SellerListingsPage"));
const SellerTransactionsPage = lazy(() => import("./pages/seller/SellerTransactionsPage"));
const SellerVerificationPage = lazy(() => import("./pages/seller/SellerVerificationPage"));

const BuyerDashboardPage = lazy(() => import("./pages/buyer/BuyerDashboardPage"));
const BuyerTransactionsPage = lazy(() => import("./pages/buyer/BuyerTransactionsPage"));
const BuyerSavedPage = lazy(() => import("./pages/buyer/BuyerSavedPage"));
const TransactionDetailPage = lazy(() => import("./pages/buyer/TransactionDetailPage"));

const AdminDashboardPage = lazy(() => import("./pages/admin/AdminDashboardPage"));
const AdminListingsPage = lazy(() => import("./pages/admin/AdminListingsPage"));
const AdminUsersPage = lazy(() => import("./pages/admin/AdminUsersPage"));
const AdminClaimsPage = lazy(() => import("./pages/admin/AdminClaimsPage"));

/** Wraps a lazy element in the shared layout + Suspense boundary. */
function withLayout(element: React.ReactNode) {
  return (
    <Layout>
      <Suspense fallback={<RouteLoading />}>{element}</Suspense>
    </Layout>
  );
}

export const router = createBrowserRouter([
  /* -------------------------------- Public -------------------------------- */
  { path: "/", element: withLayout(<HomePage />) },
  { path: "/marketplace", element: withLayout(<MarketplacePage />) },
  { path: "/asset/:slug", element: withLayout(<AssetDetailPage />) },
  { path: "/how-it-works", element: withLayout(<HowItWorksPage />) },
  { path: "/trust", element: withLayout(<TrustPage />) },
  { path: "/about", element: withLayout(<AboutPage />) },
  { path: "/contact", element: withLayout(<ContactPage />) },
  { path: "/legal/:slug", element: withLayout(<LegalPage />) },

  /* --------------------------------- Auth --------------------------------- */
  {
    path: "/auth/login",
    element: withLayout(
      <RedirectIfAuthenticated>
        <LoginPage />
      </RedirectIfAuthenticated>,
    ),
  },
  {
    path: "/auth/register",
    element: withLayout(
      <RedirectIfAuthenticated>
        <RegisterPage />
      </RedirectIfAuthenticated>,
    ),
  },
  { path: "/auth/forgot-password", element: withLayout(<ForgotPasswordPage />) },
  { path: "/auth/verify-email", element: withLayout(<VerifyEmailPage />) },

  /* ------------------------------- Seller --------------------------------- */
  {
    path: "/seller",
    element: withLayout(
      <RequireRole roles={["seller"]}>
        <SellerDashboardPage />
      </RequireRole>,
    ),
  },
  {
    path: "/seller/listings",
    element: withLayout(
      <RequireRole roles={["seller"]}>
        <SellerListingsPage />
      </RequireRole>,
    ),
  },
  {
    path: "/seller/listings/new",
    element: withLayout(
      <RequireRole roles={["seller"]}>
        <CreateListingPage />
      </RequireRole>,
    ),
  },
  {
    path: "/seller/transactions",
    element: withLayout(
      <RequireRole roles={["seller"]}>
        <SellerTransactionsPage />
      </RequireRole>,
    ),
  },
  {
    path: "/seller/verification",
    element: withLayout(
      <RequireAuth>
        <SellerVerificationPage />
      </RequireAuth>,
    ),
  },

  /* -------------------------------- Buyer --------------------------------- */
  {
    path: "/buyer",
    element: withLayout(
      <RequireAuth>
        <BuyerDashboardPage />
      </RequireAuth>,
    ),
  },
  {
    path: "/buyer/transactions",
    element: withLayout(
      <RequireAuth>
        <BuyerTransactionsPage />
      </RequireAuth>,
    ),
  },
  {
    path: "/buyer/transactions/:id",
    element: withLayout(
      <RequireAuth>
        <TransactionDetailPage />
      </RequireAuth>,
    ),
  },
  {
    path: "/buyer/saved",
    element: withLayout(
      <RequireAuth>
        <BuyerSavedPage />
      </RequireAuth>,
    ),
  },

  /* -------------------------------- Admin --------------------------------- */
  {
    path: "/admin",
    element: withLayout(
      <RequireRole roles={["admin"]}>
        <AdminDashboardPage />
      </RequireRole>,
    ),
  },
  {
    path: "/admin/listings",
    element: withLayout(
      <RequireRole roles={["admin"]}>
        <AdminListingsPage />
      </RequireRole>,
    ),
  },
  {
    path: "/admin/users",
    element: withLayout(
      <RequireRole roles={["admin"]}>
        <AdminUsersPage />
      </RequireRole>,
    ),
  },
  {
    path: "/admin/claims",
    element: withLayout(
      <RequireRole roles={["admin"]}>
        <AdminClaimsPage />
      </RequireRole>,
    ),
  },

  /* ------------------------------ Redirects ------------------------------- */
  { path: "/login", element: <Navigate to="/auth/login" replace /> },
  { path: "/register", element: <Navigate to="/auth/register" replace /> },
  { path: "/legal", element: <Navigate to="/legal/terms" replace /> },

  /* -------------------------------- 404 ----------------------------------- */
  { path: "*", element: withLayout(<NotFoundPage />) },
]);

export default router;

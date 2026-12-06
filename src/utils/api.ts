import type {
  Asset,
  User,
  UserRole,
  Transaction,
  Notification,
  Listing,
  SellerVerification,
  Enquiry,
  Claim,
  Paginated,
  AssetFilters,
  AuthResponse,
} from "../types";
import { ApiError } from "./errors";
import { mockApi } from "./mock-api";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

/**
 * Typed API client for the Assetora backend.
 *
 * Every method returns parsed domain objects; auth tokens are attached
 * automatically and non-2xx responses throw `ApiError` with a usable message.
 */
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem("assetora_token");

    const headers: Record<string, string> = {
      Accept: "application/json",
      ...options.headers as Record<string, string>,
    };

    // Only set JSON content-type when we actually have a body to encode.
    if (options.body != null && !(options.body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    let response: Response;
    try {
      response = await fetch(url, { ...options, headers });
    } catch {
      throw new ApiError(
        "Cannot reach the Assetora service. Check your connection and try again.",
        0,
        "network_error",
      );
    }

    // 204 No Content resolves to null instead of blowing up on response.json().
    if (response.status === 204) {
      return null as T;
    }

    const payload = await response.json().catch(() => ({} as Record<string, unknown>));

    if (!response.ok) {
      const message =
        (payload as { message?: string }).message ||
        (payload as { error?: string }).error ||
        `Request failed (${response.status})`;
      throw new ApiError(
        message,
        response.status,
        (payload as { code?: string }).code ?? "api_error",
        (payload as { fieldErrors?: Record<string, string> }).fieldErrors,
      );
    }

    return payload as T;
  }

  /* ----------------------------- Authentication ---------------------------- */

  login(email: string, password: string) {
    return this.request<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  }

  register(input: { email: string; password: string; role?: UserRole; firstName?: string; lastName?: string }) {
    return this.request<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
  }

  logout() {
    return this.request<void>("/auth/logout", { method: "POST" });
  }

  verifyEmail(token: string) {
    return this.request<void>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    });
  }

  requestPasswordReset(email: string) {
    return this.request<void>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  }

  getMe() {
    return this.request<User>("/auth/me");
  }

  /* ---------------------------- Assets & Listings -------------------------- */

  getAssets(params: AssetFilters = {}) {
    const query = new URLSearchParams();
    if (params.category) query.set("category", params.category);
    if (params.search) query.set("search", params.search);
    if (params.minPrice != null) query.set("minPrice", String(params.minPrice));
    if (params.maxPrice != null) query.set("maxPrice", String(params.maxPrice));
    if (params.verifiedOnly) query.set("verifiedOnly", "true");
    if (params.sort) query.set("sort", params.sort);
    query.set("page", String(params.page ?? 1));
    query.set("limit", String(params.limit ?? 20));

    const qs = query.toString();
    return this.request<Paginated<Asset>>(`/assets${qs ? `?${qs}` : ""}`);
  }

  getAsset(slug: string) {
    return this.request<Asset>(`/assets/${encodeURIComponent(slug)}`);
  }

  createListing(data: Record<string, unknown>) {
    return this.request<Asset>("/listings", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateListing(id: string, data: Record<string, unknown>) {
    return this.request<Asset>(`/listings/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    });
  }

  getMyListings() {
    return this.request<Paginated<Listing>>("/listings/mine");
  }

  /* ------------------------------ Categories ------------------------------- */

  getCategories() {
    return this.request<{
      categories: Array<{ id: string; name: string; slug: string; description: string | null; count: number }>;
    }>("/categories");
  }

  /* ------------------------------ Transactions ----------------------------- */

  getTransactions() {
    return this.request<{ transactions: Transaction[] }>("/transactions");
  }

  getTransaction(id: string) {
    return this.request<Transaction>(`/transactions/${id}`);
  }

  createTransaction(data: { assetId: string; offerPrice?: number; message?: string }) {
    return this.request<Transaction>("/transactions", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  updateTransactionStatus(id: string, status: string) {
    return this.request<Transaction>(`/transactions/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  /* ------------------------------ Enquiries -------------------------------- */

  getEnquiries() {
    return this.request<{ enquiries: Enquiry[] }>("/enquiries");
  }

  createEnquiry(data: { assetId: string; message: string }) {
    return this.request<Enquiry>("/enquiries", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  /* ------------------------------ Saved listings --------------------------- */

  getSavedListings() {
    return this.request<Paginated<Asset>>("/saved");
  }

  saveListing(assetId: string) {
    return this.request<void>("/saved", {
      method: "POST",
      body: JSON.stringify({ assetId }),
    });
  }

  unsaveListing(assetId: string) {
    return this.request<void>(`/saved/${assetId}`, { method: "DELETE" });
  }

  /* ------------------------------ Verification ----------------------------- */

  getSellerVerification() {
    return this.request<SellerVerification>("/seller-verifications/me");
  }

  submitSellerVerification(data: Record<string, unknown>) {
    return this.request<SellerVerification>("/seller-verifications", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  /* --------------------------------- Claims -------------------------------- */

  createClaim(data: Record<string, unknown>) {
    return this.request<Claim>("/claims", {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  getClaims() {
    return this.request<{ claims: Claim[] }>("/claims");
  }

  /* ------------------------------ Notifications ---------------------------- */

  getNotifications() {
    return this.request<{ notifications: Notification[] }>("/notifications");
  }

  markNotificationRead(id: string) {
    return this.request<void>(`/notifications/${id}/read`, { method: "POST" });
  }

  /* --------------------------------- Admin --------------------------------- */

  getUsers() {
    return this.request<Paginated<User>>("/admin/users");
  }

  getAdminListings() {
    return this.request<Paginated<Listing>>("/admin/listings");
  }

  updateListingStatus(id: string, status: string) {
    return this.request<Listing>(`/admin/listings/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  }

  getAuditLogs() {
    return this.request<{ logs: AuditLogEntry[] }>("/admin/audit-logs");
  }
}

export type AuditLogEntry = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorId: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
};

/** Error type thrown by every failed API call. */
export { ApiError };

/**
 * The public surface of the Assetora API. Both the HTTP client and the
 * in-memory mock satisfy this interface, so pages never know which is active.
 */
export type Api = Omit<ApiClient, "request">;

const USE_MOCK = import.meta.env.VITE_USE_MOCK_API !== "false";

/**
 * Builds the active API facade.
 *
 * In mock mode every method implemented by `mockApi` is served locally and any
 * method it does not implement falls through to the real HTTP client, so the
 * app runs end-to-end before the backend exists and flips over to live data by
 * setting VITE_USE_MOCK_API="false".
 */
function createApi(): Api {
  const http = new ApiClient(API_BASE_URL);
  if (!USE_MOCK) return http;

  const mock = mockApi as unknown as Record<string, unknown>;
  return new Proxy(http, {
    get(target, property, receiver) {
      const impl = mock[property as string];
      if (typeof impl === "function") return (impl as (...a: unknown[]) => unknown).bind(mock);
      const value = Reflect.get(target, property, receiver);
      return typeof value === "function" ? value.bind(target) : value;
    },
  });
}

export const api: Api = createApi();

/* --------------------------------------------------------------------------
 * Convenience wrappers — pages import these instead of reaching for `api`.
 * ----------------------------------------------------------------------- */

export const getAssets = (params?: AssetFilters) => api.getAssets(params ?? {});
export const getAsset = (slug: string) => api.getAsset(slug);
export const getCategories = () => api.getCategories();
export const getTransactions = () => api.getTransactions();
export const getSavedListings = () => api.getSavedListings();

export default api;

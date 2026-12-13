import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "../utils/api";
import type { AssetFilters, CreateListingInput } from "../types";

/**
 * React Query wrappers for the Assetora API.
 *
 * Query keys live in `queryKeys` so invalidations in mutations stay in sync with
 * the reads that populate each screen.
 */
export const queryKeys = {
  assets: (filters: AssetFilters) => ["assets", filters] as const,
  asset: (slug: string) => ["asset", slug] as const,
  categories: () => ["categories"] as const,
  myListings: () => ["listings", "mine"] as const,
  transactions: () => ["transactions"] as const,
  enquiries: () => ["enquiries"] as const,
  saved: () => ["saved"] as const,
  notifications: () => ["notifications"] as const,
  verification: () => ["verification", "me"] as const,
  adminListings: () => ["admin", "listings"] as const,
  auditLogs: () => ["admin", "audit-logs"] as const,
  adminUsers: () => ["admin", "users"] as const,
  claims: () => ["claims"] as const,
};

export function useAssets(filters: AssetFilters = {}) {
  return useQuery({
    queryKey: queryKeys.assets(filters),
    queryFn: () => api.getAssets(filters),
    placeholderData: (previous) => previous,
  });
}

export function useAsset(slug: string | undefined) {
  return useQuery({
    queryKey: queryKeys.asset(slug ?? ""),
    queryFn: () => api.getAsset(slug as string),
    enabled: Boolean(slug),
  });
}

export function useCategories() {
  return useQuery({
    queryKey: queryKeys.categories(),
    queryFn: () => api.getCategories(),
    staleTime: 1000 * 60 * 30,
  });
}

export function useMyListings(enabled = true) {
  return useQuery({
    queryKey: queryKeys.myListings(),
    queryFn: () => api.getMyListings(),
    enabled,
  });
}

export function useCreateListing() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateListingInput) => api.createListing(input),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.myListings() });
      void client.invalidateQueries({ queryKey: ["assets"] });
    },
  });
}

export function useTransactions(enabled = true) {
  return useQuery({
    queryKey: queryKeys.transactions(),
    queryFn: () => api.getTransactions(),
    enabled,
  });
}

export function useTransaction(id: string | undefined, enabled = true) {
  return useQuery({
    queryKey: ["transaction", id] as const,
    queryFn: () => api.getTransaction(id as string),
    enabled: enabled && Boolean(id),
  });
}

export function useCreatePurchase() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { assetId: string; offerPrice?: number; message?: string }) =>
      api.createTransaction(input),
    onSuccess: () => void client.invalidateQueries({ queryKey: queryKeys.transactions() }),
  });
}

export function useEnquiries(enabled = true) {
  return useQuery({
    queryKey: queryKeys.enquiries(),
    queryFn: () => api.getEnquiries(),
    enabled,
  });
}

export function useCreateEnquiry() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { assetId: string; message: string }) => api.createEnquiry(input),
    onSuccess: () => void client.invalidateQueries({ queryKey: queryKeys.enquiries() }),
  });
}

export function useSavedListings(enabled = true) {
  return useQuery({
    queryKey: queryKeys.saved(),
    queryFn: () => api.getSavedListings(),
    enabled,
  });
}

export function useToggleSavedListing() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { assetId: string; saved: boolean }) =>
      input.saved ? api.saveListing(input.assetId) : api.unsaveListing(input.assetId),
    onSuccess: () => void client.invalidateQueries({ queryKey: queryKeys.saved() }),
  });
}

export function useNotifications(enabled = true) {
  return useQuery({
    queryKey: queryKeys.notifications(),
    queryFn: () => api.getNotifications(),
    enabled,
    refetchInterval: 60_000,
  });
}

export function useSellerVerification(enabled = true) {
  return useQuery({
    queryKey: queryKeys.verification(),
    queryFn: () => api.getSellerVerification(),
    enabled,
  });
}

export function useSubmitVerification() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: Record<string, unknown>) => api.submitSellerVerification(input),
    onSuccess: () => void client.invalidateQueries({ queryKey: queryKeys.verification() }),
  });
}

export function useAdminListings(enabled = true) {
  return useQuery({
    queryKey: queryKeys.adminListings(),
    queryFn: () => api.getAdminListings(),
    enabled,
  });
}

export function useUpdateListingStatus() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string; status: string }) => api.updateListingStatus(input.id, input.status),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: queryKeys.adminListings() });
      void client.invalidateQueries({ queryKey: queryKeys.myListings() });
      void client.invalidateQueries({ queryKey: ["assets"] });
    },
  });
}

export function useAuditLogs(enabled = true) {
  return useQuery({
    queryKey: queryKeys.auditLogs(),
    queryFn: () => api.getAuditLogs(),
    enabled,
  });
}

export function useAdminUsers(enabled = true) {
  return useQuery({
    queryKey: queryKeys.adminUsers(),
    queryFn: () => api.getUsers(),
    enabled,
  });
}

export function useClaims(enabled = true) {
  return useQuery({
    queryKey: queryKeys.claims(),
    queryFn: () => api.getClaims(),
    enabled,
  });
}

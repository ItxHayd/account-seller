import { createClient } from "@supabase/supabase-js";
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

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://placeholder.supabase.co";
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "placeholder-key";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const USE_MOCK = import.meta.env.VITE_USE_MOCK_API !== "false";

/**
 * Supabase-backed API Client implementation matching the Api contract.
 */
class SupabaseApiClient {
  /* ----------------------------- Authentication ---------------------------- */

  async login(email: string, password: string): Promise<AuthResponse> {
    if (USE_MOCK) return mockApi.login(email, password);

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new ApiError(error.message, 400, "auth_error");

    const user = await this.getMe();
    return {
      user,
      token: data.session.access_token,
      expiresAt: data.session.expires_at ? new Date(data.session.expires_at * 1000).toISOString() : null,
    };
  }

  async register(input: { email: string; password: string; role?: UserRole; firstName?: string; lastName?: string }): Promise<AuthResponse> {
    if (USE_MOCK) return mockApi.register(input);

    const { data, error } = await supabase.auth.signUp({
      email: input.email,
      password: input.password,
      options: {
        data: {
          role: input.role || "buyer",
          firstName: input.firstName || "",
          lastName: input.lastName || "",
        },
      },
    });

    if (error) throw new ApiError(error.message, 400, "auth_error");
    if (!data.user) throw new ApiError("Registration failed", 400, "auth_error");

    // When "Confirm email" is enabled in Supabase, no session is issued yet —
    // the user must click the link in their inbox before they can sign in.
    if (!data.session) {
      throw new ApiError("A confirmation email has been sent. Please check your inbox to activate your account.", 200, "email_confirmation_required");
    }

    const user = await this.getMe();
    return {
      user,
      token: data.session?.access_token || "",
      expiresAt: data.session?.expires_at ? new Date(data.session.expires_at * 1000).toISOString() : null,
    };
  }

  async logout(): Promise<void> {
    if (USE_MOCK) return mockApi.logout();
    await supabase.auth.signOut();
  }

  async verifyEmail(token: string): Promise<void> {
    if (USE_MOCK) return mockApi.verifyEmail();
    // Supabase handles email verification via token_hash / type
    const { error } = await supabase.auth.verifyOtp({ token_hash: token, type: "email" });
    if (error) throw new ApiError(error.message, 400, "verification_error");
  }

  async requestPasswordReset(email: string): Promise<void> {
    if (USE_MOCK) return mockApi.requestPasswordReset();
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw new ApiError(error.message, 400, "reset_error");
  }

  async getMe(): Promise<User> {
    if (USE_MOCK) return mockApi.getMe();

    const { data: { user: authUser }, error: authError } = await supabase.auth.getUser();
    if (authError || !authUser) throw new ApiError("Unauthorized", 401, "unauthorized");

    const { data: dbUser, error: dbError } = await supabase
      .from("users")
      .select("*, user_profile:user_profiles(*), seller_verification:seller_verifications(*)")
      .eq("id", authUser.id)
      .single();

    if (dbError || !dbUser) {
      // Fallback user object if profile not yet seeded
      return {
        id: authUser.id,
        email: authUser.email || "",
        role: (authUser.user_metadata?.role as UserRole) || "buyer",
        status: "active",
        emailVerified: Boolean(authUser.email_confirmed_at),
        createdAt: authUser.created_at,
        updatedAt: authUser.updated_at || authUser.created_at,
        userProfile: null,
        sellerVerification: null,
      };
    }

    return {
      id: dbUser.id,
      email: dbUser.email,
      role: dbUser.role,
      status: dbUser.status,
      emailVerified: dbUser.email_verified,
      createdAt: dbUser.created_at,
      updatedAt: dbUser.updated_at,
      userProfile: dbUser.user_profile ? {
        id: dbUser.user_profile.id,
        userId: dbUser.user_profile.user_id,
        firstName: dbUser.user_profile.first_name,
        lastName: dbUser.user_profile.last_name,
        businessName: dbUser.user_profile.business_name,
        phoneNumber: dbUser.user_profile.phone_number,
        website: dbUser.user_profile.website,
        location: dbUser.user_profile.location,
        bio: dbUser.user_profile.bio,
        avatarUrl: dbUser.user_profile.avatar_url,
        createdAt: dbUser.user_profile.created_at,
        updatedAt: dbUser.user_profile.updated_at,
      } : null,
      sellerVerification: dbUser.seller_verification,
    };
  }

  /* ---------------------------- Assets & Listings -------------------------- */

  async getAssets(params: AssetFilters = {}): Promise<Paginated<Asset>> {
    if (USE_MOCK) return mockApi.getAssets(params);

    // Only published assets belong in the marketplace. RLS already hides
    // un-published rows from anonymous visitors, but signed-in owners/admins
    // can see their own rows — so filter explicitly for consistent results.
    let query = supabase
      .from("assets")
      .select("*, category:categories(*), images:asset_images(*), documents:asset_documents(*)", { count: "exact" })
      .eq("status", "published");

    if (params.category) {
      const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (UUID_RE.test(params.category)) {
        query = query.eq("category_id", params.category);
      } else {
        // params.category is a slug (from the URL) — resolve it to the UUID.
        // category_id is a uuid column, so a slug would 400 as an invalid UUID.
        const { data: cat } = await supabase
          .from("categories")
          .select("id")
          .eq("slug", params.category)
          .maybeSingle();
        query = query.eq("category_id", cat?.id ?? "00000000-0000-0000-0000-000000000000");
      }
    }
    if (params.search) {
      query = query.or(`title.ilike.%${params.search}%,short_description.ilike.%${params.search}%`);
    }
    if (params.minPrice != null) {
      query = query.gte("asking_price", params.minPrice);
    }
    if (params.maxPrice != null) {
      query = query.lte("asking_price", params.maxPrice);
    }
    if (params.verifiedOnly) {
      query = query.eq("eligibility_status", "eligible");
    }

    // Server-side sort (stable order also keeps range pagination stable)
    switch (params.sort) {
      case "newest":
        query = query.order("created_at", { ascending: false });
        break;
      case "price_asc":
        query = query.order("asking_price", { ascending: true });
        break;
      case "price_desc":
        query = query.order("asking_price", { ascending: false });
        break;
      default:
        break;
    }

    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    query = query.range(from, to);

    const { data, count, error } = await query;
    if (error) throw new ApiError(error.message, 400, "fetch_error");

    const items = (data || []).map((row: any) => ({
      id: row.id,
      categoryId: row.category_id,
      sellerId: row.seller_id,
      title: row.title,
      slug: row.slug,
      shortDescription: row.short_description,
      longDescription: row.long_description,
      askingPrice: String(row.asking_price),
      priceNegotiable: row.price_negotiable,
      currency: row.currency,
      status: row.status,
      transferable: row.transferable,
      eligibilityStatus: row.eligibility_status,
      monthlyRevenue: row.monthly_revenue ? String(row.monthly_revenue) : null,
      yearsOperating: row.years_operating ? Number(row.years_operating) : null,
      location: row.location,
      category: row.category,
      images: row.images,
      documents: row.documents,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    return {
      items,
      total: count || 0,
      page,
      limit,
      totalPages: Math.ceil((count || 0) / limit),
    };
  }

  async getAsset(slug: string): Promise<Asset> {
    if (USE_MOCK) return mockApi.getAsset(slug);

    const { data, error } = await supabase
      .from("assets")
      .select("*, category:categories(*), images:asset_images(*), documents:asset_documents(*)")
      .eq("slug", slug)
      .single();

    if (error || !data) throw new ApiError("Asset not found", 404, "not_found");

    return {
      id: data.id,
      categoryId: data.category_id,
      sellerId: data.seller_id,
      title: data.title,
      slug: data.slug,
      shortDescription: data.short_description,
      longDescription: data.long_description,
      askingPrice: String(data.asking_price),
      priceNegotiable: data.price_negotiable,
      currency: data.currency,
      status: data.status,
      transferable: data.transferable,
      eligibilityStatus: data.eligibility_status,
      monthlyRevenue: data.monthly_revenue ? String(data.monthly_revenue) : null,
      yearsOperating: data.years_operating ? Number(data.years_operating) : null,
      location: data.location,
      category: data.category,
      images: data.images,
      documents: data.documents,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  async createListing(data: Record<string, unknown>): Promise<Asset> {
    if (USE_MOCK) return mockApi.createListing(data);

    const me = await this.getMe();
    const slug = String(data.title || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Math.random().toString(36).substring(2, 6);

    const { data: assetData, error } = await supabase
      .from("assets")
      .insert({
        seller_id: me.id,
        category_id: data.categoryId,
        title: data.title,
        slug,
        short_description: data.shortDescription,
        long_description: data.longDescription,
        asking_price: data.askingPrice,
        price_negotiable: data.priceNegotiable ?? true,
        transferable: data.transferable ?? true,
        status: "submitted",
      })
      .select("*, category:categories(*), images:asset_images(*), documents:asset_documents(*)")
      .single();

    if (error) throw new ApiError(error.message, 400, "create_error");

    // The listing wrapper row is what surfaces this asset on the seller's
    // dashboard and in the admin review queue. It stays out of the
    // marketplace until an admin approves it (status → "published").
    const { error: listingError } = await supabase
      .from("listings")
      .insert({
        asset_id: assetData.id,
        seller_id: me.id,
        status: "submitted",
        visibility: "public",
      });
    if (listingError) throw new ApiError(listingError.message, 400, "create_error");

    return assetData as Asset;
  }

  async updateListing(id: string, data: Record<string, unknown>): Promise<Asset> {
    if (USE_MOCK) {
      const mock = mockApi as unknown as { updateListing?: (id: string, data: Record<string, unknown>) => Promise<Asset> };
      if (mock.updateListing) return mock.updateListing(id, data);
    }

    const { data: assetData, error } = await supabase
      .from("assets")
      .update(data)
      .eq("id", id)
      .select("*, category:categories(*), images:asset_images(*), documents:asset_documents(*)")
      .single();

    if (error) throw new ApiError(error.message, 400, "update_error");
    return assetData as Asset;
  }

  async getMyListings(): Promise<Paginated<Listing>> {
    if (USE_MOCK) return mockApi.getMyListings();

    const me = await this.getMe();
    const { data, count, error } = await supabase
      .from("listings")
      .select("*, asset:assets(*, category:categories(*), images:asset_images(*))", { count: "exact" })
      .eq("seller_id", me.id);

    if (error) throw new ApiError(error.message, 400, "fetch_error");

    return {
      items: (data || []) as Listing[],
      total: count || 0,
      page: 1,
      limit: 20,
      totalPages: 1,
    };
  }

  /* ------------------------------ Categories ------------------------------- */

  async getCategories() {
    if (USE_MOCK) return mockApi.getCategories();

    const { data, error } = await supabase.from("categories").select("*");
    if (error) throw new ApiError(error.message, 400, "fetch_error");

    const categories = (data || []).map((c: any) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      count: 0,
    }));

    return { categories };
  }

  /* ------------------------------ Transactions ----------------------------- */

  async getTransactions() {
    if (USE_MOCK) return mockApi.getTransactions();

    const { data, error } = await supabase.from("transactions").select("*");
    if (error) throw new ApiError(error.message, 400, "fetch_error");
    return { transactions: (data || []) as Transaction[] };
  }

  async getTransaction(id: string): Promise<Transaction> {
    if (USE_MOCK) return mockApi.getTransaction(id);

    const { data, error } = await supabase.from("transactions").select("*").eq("id", id).single();
    if (error || !data) throw new ApiError("Transaction not found", 404, "not_found");
    return data as Transaction;
  }

  async createTransaction(data: { assetId: string; offerPrice?: number; message?: string }): Promise<Transaction> {
    if (USE_MOCK) return mockApi.createTransaction(data);

    const me = await this.getMe();
    const { data: asset } = await supabase.from("assets").select("*").eq("id", data.assetId).single();
    if (!asset) throw new ApiError("Asset not found", 404, "not_found");

    const agreedPrice = data.offerPrice || asset.asking_price;
    const commissionRate = 0.05;
    const platformCommission = Number(agreedPrice) * commissionRate;
    const sellerPayout = Number(agreedPrice) - platformCommission;

    const { data: tx, error } = await supabase
      .from("transactions")
      .insert({
        asset_id: asset.id,
        buyer_id: me.id,
        seller_id: asset.seller_id,
        agreed_price: agreedPrice,
        commission_rate: commissionRate,
        platform_commission: platformCommission,
        seller_payout: sellerPayout,
        transaction_status: "purchase_requested",
      })
      .select("*")
      .single();

    if (error) throw new ApiError(error.message, 400, "create_error");
    return tx as Transaction;
  }

  async updateTransactionStatus(id: string, status: string): Promise<Transaction> {
    if (USE_MOCK) return mockApi.updateTransactionStatus(id, status);

    const { data, error } = await supabase
      .from("transactions")
      .update({ transaction_status: status })
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw new ApiError(error.message, 400, "update_error");
    return data as Transaction;
  }

  /* ------------------------------ Enquiries -------------------------------- */

  async getEnquiries() {
    if (USE_MOCK) return mockApi.getEnquiries();
    const { data, error } = await supabase.from("enquiries").select("*");
    if (error) throw new ApiError(error.message, 400, "fetch_error");
    return { enquiries: (data || []) as Enquiry[] };
  }

  async createEnquiry(data: { assetId: string; message: string }): Promise<Enquiry> {
    if (USE_MOCK) return mockApi.createEnquiry(data);
    const me = await this.getMe();
    const { data: enq, error } = await supabase
      .from("enquiries")
      .insert({ asset_id: data.assetId, buyer_id: me.id, message: data.message })
      .select("*")
      .single();

    if (error) throw new ApiError(error.message, 400, "create_error");
    return enq as Enquiry;
  }

  /* ------------------------------ Saved listings --------------------------- */

  async getSavedListings(): Promise<Paginated<Asset>> {
    if (USE_MOCK) return mockApi.getSavedListings();
    const me = await this.getMe();
    const { data, error } = await supabase
      .from("saved_listings")
      .select("asset:assets(*, category:categories(*), images:asset_images(*))")
      .eq("user_id", me.id);

    if (error) throw new ApiError(error.message, 400, "fetch_error");
    const items = (data || []).map((d: any) => d.asset).filter(Boolean);
    return {
      items,
      total: items.length,
      page: 1,
      limit: 20,
      totalPages: 1,
    };
  }

  async saveListing(assetId: string): Promise<void> {
    if (USE_MOCK) return mockApi.saveListing();
    const me = await this.getMe();
    await supabase.from("saved_listings").insert({ user_id: me.id, asset_id: assetId });
  }

  async unsaveListing(assetId: string): Promise<void> {
    if (USE_MOCK) return mockApi.unsaveListing();
    const me = await this.getMe();
    await supabase.from("saved_listings").delete().eq("user_id", me.id).eq("asset_id", assetId);
  }

  /* ------------------------------ Verification ----------------------------- */

  async getSellerVerification(): Promise<SellerVerification> {
    if (USE_MOCK) return mockApi.getSellerVerification();
    const me = await this.getMe();
    const { data } = await supabase.from("seller_verifications").select("*").eq("user_id", me.id).single();
    if (data) return data as SellerVerification;
    return {
      id: "mock-ver",
      userId: me.id,
      status: "pending",
      identityDocument: null,
      contactVerified: false,
      ownershipAuthority: null,
      verificationLevel: "Standard",
      documentsRequired: 2,
      documentsSubmitted: 0,
      reviewedBy: null,
      reviewedAt: null,
      reviewNotes: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async submitSellerVerification(data: Record<string, unknown>): Promise<SellerVerification> {
    if (USE_MOCK) return mockApi.submitSellerVerification();
    const me = await this.getMe();
    const { data: ver, error } = await supabase
      .from("seller_verifications")
      .upsert({ user_id: me.id, status: "pending", ...data })
      .select("*")
      .single();

    if (error) throw new ApiError(error.message, 400, "submit_error");
    return ver as SellerVerification;
  }

  /* --------------------------------- Claims -------------------------------- */

  async createClaim(data: Record<string, unknown>): Promise<Claim> {
    if (USE_MOCK) return mockApi.createClaim(data);
    const me = await this.getMe();
    const { data: claim, error } = await supabase
      .from("claims")
      .insert({ claimant_id: me.id, ...data })
      .select("*")
      .single();

    if (error) throw new ApiError(error.message, 400, "create_error");
    return claim as Claim;
  }

  async getClaims() {
    if (USE_MOCK) return mockApi.getClaims();
    const { data } = await supabase.from("claims").select("*");
    return { claims: (data || []) as Claim[] };
  }

  /* ------------------------------ Notifications ---------------------------- */

  async getNotifications() {
    if (USE_MOCK) return mockApi.getNotifications();
    const { data } = await supabase.from("notifications").select("*");
    return { notifications: (data || []) as Notification[] };
  }

  async markNotificationRead(id: string): Promise<void> {
    if (USE_MOCK) return mockApi.markNotificationRead(id);
    await supabase.from("notifications").update({ read: true }).eq("id", id);
  }

  /* --------------------------------- Admin --------------------------------- */

  async getUsers() {
    if (USE_MOCK) return mockApi.getUsers();
    const { data, count } = await supabase.from("users").select("*", { count: "exact" });
    return {
      items: (data || []) as User[],
      total: count || 0,
      page: 1,
      limit: 20,
      totalPages: 1,
    };
  }

  async getAdminListings() {
    if (USE_MOCK) return mockApi.getAdminListings();
    const { data, count } = await supabase.from("listings").select("*, asset:assets(*)", { count: "exact" });
    return {
      items: (data || []) as Listing[],
      total: count || 0,
      page: 1,
      limit: 20,
      totalPages: 1,
    };
  }

  async updateListingStatus(id: string, status: string): Promise<Listing> {
    if (USE_MOCK) return mockApi.updateListingStatus(id, status);
    const { data: listing, error } = await supabase
      .from("listings")
      .update({ status })
      .eq("id", id)
      .select("*, asset:assets(*)")
      .single();
    if (error || !listing) throw new ApiError(error?.message ?? "Listing not found", 404, "not_found");

    // Mirror the status onto the asset itself so the marketplace filter
    // (assets.status = 'published') picks up approvals and suspensions.
    if (listing.asset?.id) {
      const { error: assetError } = await supabase
        .from("assets")
        .update({ status })
        .eq("id", listing.asset.id);
      if (assetError) throw new ApiError(assetError.message, 400, "update_error");
    }

    return listing as Listing;
  }

  async getAuditLogs() {
    if (USE_MOCK) return mockApi.getAuditLogs();
    const { data } = await supabase.from("audit_logs").select("*");
    return { logs: (data || []) as any[] };
  }
}

export const api = new SupabaseApiClient() as unknown as Omit<SupabaseApiClient, "request">;

export const getAssets = (params?: AssetFilters) => api.getAssets(params ?? {});
export const getAsset = (slug: string) => api.getAsset(slug);
export const getCategories = () => api.getCategories();
export const getTransactions = () => api.getTransactions();
export const getSavedListings = () => api.getSavedListings();

export default api;

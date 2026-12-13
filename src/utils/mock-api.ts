import type {
  Asset,
  AssetCategory,
  Claim,
  Enquiry,
  Listing,
  Notification,
  Paginated,
  SellerVerification,
  Transaction,
  User,
} from "../types";
import type { AssetFilters } from "../types";
import { ApiError } from "./errors";

/* --------------------------------------------------------------------------
 * In-memory mock backend.
 *
 * Mirrors the NestJS API contract so every page is fully functional before
 * the real service exists. Enabled by default; set VITE_USE_MOCK_API="false"
 * in .env once the backend is running.
 * ----------------------------------------------------------------------- */

const CURRENCY = "USD";

const categories: AssetCategory[] = [
  { id: "cat-websites", name: "Websites", slug: "websites", description: "Content and lead-generation sites", parentCategoryId: null, sortOrder: 1, isActive: true },
  { id: "cat-domains", name: "Domains", slug: "domains", description: "Premium and aged domain names", parentCategoryId: null, sortOrder: 2, isActive: true },
  { id: "cat-ecommerce", name: "E-commerce businesses", slug: "e-commerce", description: "Operating online retail stores", parentCategoryId: null, sortOrder: 3, isActive: true },
  { id: "cat-mobile", name: "Mobile applications", slug: "mobile", description: "iOS and Android applications", parentCategoryId: null, sortOrder: 4, isActive: true },
  { id: "cat-saas", name: "SaaS products", slug: "saas", description: "Subscription software businesses", parentCategoryId: null, sortOrder: 5, isActive: true },
  { id: "cat-software", name: "Software and digital products", slug: "software", description: "Licensed software and digital goods", parentCategoryId: null, sortOrder: 6, isActive: true },
  { id: "cat-brands", name: "Digital brands", slug: "digital-brands", description: "Established online brands", parentCategoryId: null, sortOrder: 7, isActive: true },
  { id: "cat-content", name: "Content libraries", slug: "content", description: "Article, media and course libraries", parentCategoryId: null, sortOrder: 8, isActive: true },
  { id: "cat-social", name: "Social-media assets", slug: "social", description: "Eligible social pages and channels", parentCategoryId: null, sortOrder: 9, isActive: true },
  { id: "cat-other", name: "Other digital assets", slug: "other", description: "Remaining transferable digital assets", parentCategoryId: null, sortOrder: 10, isActive: true },
];

type SeedAsset = Omit<Asset, "currency" | "images" | "createdAt" | "updatedAt"> &
  Partial<Pick<Asset, "currency" | "images">> & { ageDays: number };

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

const assets: Asset[] = (
  [
    {
      id: "asset-1", categoryId: "cat-saas", sellerId: "user-seller-1",
      title: "B2B analytics SaaS with $8.4k MRR",
      slug: "b2b-analytics-saas-8k-mrr",
      shortDescription: "Profitable multi-tenant analytics platform, 74 paying accounts, churn under 3%.",
      longDescription:
        "Full-stack SaaS built on Node and PostgreSQL with a React dashboard. 74 active subscriptions across three tiers, Stripe billing integrated, automated onboarding and 41 documentation pages. Includes the entire codebase, CI/CD pipeline, and 18 months of financial records showing consistent profitability.",
      askingPrice: "45000", priceNegotiable: true, currency: CURRENCY, status: "published",
      transferable: true, eligibilityStatus: "eligible", monthlyRevenue: "8400", yearsOperating: 3,
      location: "United Kingdom", ageDays: 4,
    },
    {
      id: "asset-2", categoryId: "cat-domains", sellerId: "user-seller-2",
      title: "TechStaff.io — aged exact-match domain",
      slug: "techstaff-io-aged-domain",
      shortDescription: "A 12-year-old domain with a clean history and 340 referring domains.",
      longDescription:
        "Registered in 2014 with no history of penalties or spam. Verified Ahrefs DR of 28 and 340 referring domains. Currently parked with an email capture page converting at 1.2%.",
      askingPrice: "25000", priceNegotiable: false, status: "published",
      transferable: true, eligibilityStatus: "eligible", yearsOperating: 12,
      location: "Germany", ageDays: 9,
    },
    {
      id: "asset-3", categoryId: "cat-ecommerce", sellerId: "user-seller-3",
      title: "Home goods Shopify store, 11.4k repeat customers",
      slug: "home-goods-shopify-11k-customers",
      shortDescription: "Six-figure revenue store with private-label suppliers and an email list of 28k.",
      longDescription:
        "Operating since 2021 with 11,400 unique buyers and a 34% repeat rate. Includes four private-label product lines, supplier agreements, the full Shopify theme, and all creative assets. Average order value of $86 with a 3.1% conversion rate.",
      askingPrice: "75000", priceNegotiable: true, status: "published",
      transferable: true, eligibilityStatus: "eligible", monthlyRevenue: "19500", yearsOperating: 5,
      location: "United States", ageDays: 2,
    },
    {
      id: "asset-4", categoryId: "cat-mobile", sellerId: "user-seller-1",
      title: "Fitness app with 52k installs on iOS and Android",
      slug: "fitness-app-52k-installs",
      shortDescription: "React Native app, ad and subscription revenue, 4.7 star average rating.",
      longDescription:
        "Cross-platform fitness application with 52,000 lifetime installs and 3,900 monthly active users. Monetised through subscriptions and AdMob. Codebase, design files, store listings and analytics access are all included in the transfer.",
      askingPrice: "18000", priceNegotiable: true, status: "published",
      transferable: true, eligibilityStatus: "eligible", monthlyRevenue: "1600", yearsOperating: 2,
      location: "Canada", ageDays: 16,
    },
    {
      id: "asset-5", categoryId: "cat-content", sellerId: "user-seller-4",
      title: "Travel content library — 9,800 indexed articles",
      slug: "travel-content-library-9800",
      shortDescription: "Editorial library earning from display advertising, 240k monthly pageviews.",
      longDescription:
        "Nine years of original travel editorial with 9,800 articles indexed in Google. Revenue comes from display advertising and affiliate placements. Transfer includes the CMS, all media assets and ad network relationships.",
      askingPrice: "12000", priceNegotiable: false, status: "published",
      transferable: true, eligibilityStatus: "restricted", monthlyRevenue: "1100", yearsOperating: 9,
      location: "Spain", ageDays: 21,
    },
    {
      id: "asset-6", categoryId: "cat-brands", sellerId: "user-seller-5",
      title: "Registered digital brand with trademark and product line",
      slug: "registered-digital-brand-trademark",
      shortDescription: "Transferable trademark in two classes plus the storefront and supplier network.",
      longDescription:
        "An established brand with a granted trademark in NIce classes 9 and 42, a supplier network across three regions, and an active customer base of 4,200. Includes all brand assets, packaging artwork and the trademark assignment.",
      askingPrice: "35000", priceNegotiable: true, status: "published",
      transferable: true, eligibilityStatus: "eligible", yearsOperating: 6,
      location: "Australia", ageDays: 33,
    },
    {
      id: "asset-7", categoryId: "cat-websites", sellerId: "user-seller-6",
      title: "Lead-generation site network in the trades niche",
      slug: "trades-lead-gen-network",
      shortDescription: "Eleven local sites feeding a shared quote-request inbox, sold with exclusivity.",
      longDescription:
        "A network of eleven hyperlocal trade websites producing roughly 380 qualified quote requests each month. Sold with a non-compete and a full handover of hosting, content and the lead routing system.",
      askingPrice: "27500", priceNegotiable: false, status: "published",
      transferable: true, eligibilityStatus: "eligible", monthlyRevenue: "2400", yearsOperating: 4,
      location: "Netherlands", ageDays: 6,
    },
    {
      id: "asset-8", categoryId: "cat-software", sellerId: "user-seller-7",
      title: "Desktop invoicing product with 3,100 lifetime licences",
      slug: "desktop-invoicing-3100-licences",
      shortDescription: "Self-contained desktop product, source code, and an active support queue.",
      longDescription:
        "Windows and macOS invoicing software sold as a one-time licence. 3,100 licences sold to date, with a small but loyal support workload. Includes source code, build pipeline, and the licence key infrastructure.",
      askingPrice: "9500", priceNegotiable: true, status: "published",
      transferable: true, eligibilityStatus: "eligible", yearsOperating: 7,
      location: "Poland", ageDays: 47,
    },
    {
      id: "asset-9", categoryId: "cat-social", sellerId: "user-seller-8",
      title: "Niche newsletter with 21,400 verified subscribers",
      slug: "niche-newsletter-21400-subscribers",
      shortDescription: "Weekly newsletter at a 46% open rate with two recurring sponsorship buyers.",
      longDescription:
        "A five-year-old weekly newsletter covering a specialist professional niche. Double-opt-in list of 21,400 subscribers, 46% average open rate, and two retained sponsorship contracts. Transfer covers the ESP account, archive, and sponsor relationships.",
      askingPrice: "16500", priceNegotiable: false, status: "published",
      transferable: true, eligibilityStatus: "eligible", monthlyRevenue: "1900", yearsOperating: 5,
      location: "United States", ageDays: 11,
    },
    {
      id: "asset-10", categoryId: "cat-saas", sellerId: "user-seller-9",
      title: "White-label scheduling tool, 19 agency clients",
      slug: "white-label-scheduling-19-agencies",
      shortDescription: "B2B scheduling platform licensed to agencies on monthly retainers.",
      longDescription:
        "Nineteen agency clients on monthly retainers using the platform under their own branding. Built on Laravel and Vue, with a documented API and webhooks. Churn has stayed below 4% for the last twelve months.",
      askingPrice: "62000", priceNegotiable: true, status: "published",
      transferable: true, eligibilityStatus: "eligible", monthlyRevenue: "11200", yearsOperating: 4,
      location: "Portugal", ageDays: 3,
    },
    {
      id: "asset-11", categoryId: "cat-ecommerce", sellerId: "user-seller-10",
      title: "Print-on-demand storefront, four product lines",
      slug: "print-on-demand-storefront",
      shortDescription: "Low-overhead POD business with 620 SKUs and supplier agreements in place.",
      longDescription:
        "Operates with two print-on-demand suppliers, no inventory risk, and 620 live SKUs. Average monthly net of $1,300 over the past year. Includes the storefront, design library and ad accounts.",
      askingPrice: "8800", priceNegotiable: true, status: "published",
      transferable: true, eligibilityStatus: "ineligible", monthlyRevenue: "2100", yearsOperating: 2,
      location: "United Kingdom", ageDays: 58,
    },
    {
      id: "asset-12", categoryId: "cat-websites", sellerId: "user-seller-11",
      title: "Comparison site earning from affiliate partnerships",
      slug: "affiliate-comparison-site",
      shortDescription: "Ten-month-old comparison site with strong long-tail rankings.",
      longDescription:
        "Covers a narrow consumer category with 480 published comparison pages. Revenue is affiliate-based across five partner programmes. The listing was returned for additional evidence of ranking source and is pending re-review.",
      askingPrice: "14200", priceNegotiable: false, status: "under_review",
      transferable: true, eligibilityStatus: null, monthlyRevenue: "980", yearsOperating: 1,
      location: "Italy", ageDays: 1,
    },
  ] as SeedAsset[]
).map((a) => {
  const { ageDays, ...rest } = a;
  return {
    ...rest,
    currency: rest.currency ?? CURRENCY,
    images: [],
    createdAt: daysAgo(ageDays),
    updatedAt: daysAgo(Math.max(0, ageDays - 1)),
  } satisfies Asset;
});

const published = () => assets.filter((a) => a.status === "published");

let listingSeed = 0;
const myListings: Listing[] = [
  { id: "listing-1", assetId: "asset-1", sellerId: "user-seller-1", status: "approved", visibility: "public", createdAt: daysAgo(4), updatedAt: daysAgo(2) },
  { id: "listing-2", assetId: "asset-12", sellerId: "user-seller-1", status: "under_review", visibility: "private", createdAt: daysAgo(1), updatedAt: daysAgo(1) },
];

let transactionSeed = 0;
const transactions: Transaction[] = [
  {
    id: "txn-1001", assetId: "asset-3", buyerId: "user-buyer-1", sellerId: "user-seller-3",
    agreedPrice: "75000", commissionRate: "0.0600", platformCommission: "4500", sellerPayout: "70500",
    paymentStatus: "captured", transactionStatus: "completed", transferInitiated: true,
    transferCompleted: true, buyerVerified: true, completedAt: daysAgo(12), cancelledAt: null,
    createdAt: daysAgo(30), updatedAt: daysAgo(12),
  },
  {
    id: "txn-1002", assetId: "asset-9", buyerId: "user-buyer-1", sellerId: "user-seller-8",
    agreedPrice: "16500", commissionRate: "0.0600", platformCommission: "990", sellerPayout: "15510",
    paymentStatus: "authorised", transactionStatus: "transfer_in_progress", transferInitiated: true,
    transferCompleted: false, buyerVerified: false, completedAt: null, cancelledAt: null,
    createdAt: daysAgo(5), updatedAt: daysAgo(2),
  },
];

const claims: Claim[] = [
  {
    id: "claim-1",
    transactionId: "txn-1002",
    claimantId: "user-buyer-1",
    type: "transfer_dispute",
    title: "Transfer not reflected after confirmation",
    description: "The platform confirmed the transfer, but the credential handover has not been completed on our end.",
    status: "under_review",
    evidenceRequired: true,
    evidenceDeadline: daysAgo(-3),
    resolution: null,
    resolutionNotes: null,
    resolvedAt: null,
    administratorId: null,
    createdAt: daysAgo(2),
  },
];

const enquiries: Enquiry[] = [
  { id: "enq-1", buyerId: "user-buyer-2", assetId: "asset-1", message: "Are the last twelve months of bank statements available during due diligence?", status: "open", createdAt: daysAgo(1), readAt: null },
  { id: "enq-2", buyerId: "user-buyer-3", assetId: "asset-4", message: "What is the current split between subscription and ad revenue?", status: "answered", createdAt: daysAgo(6), readAt: daysAgo(5) },
];

const notifications: Notification[] = [
  { id: "ntf-1", userId: "user-1", type: "listing_review", title: "Your listing is under review", message: "TechStaff.io is being reviewed by our verification team.", read: false, actionUrl: "/seller", data: null, createdAt: daysAgo(1) },
  { id: "ntf-2", userId: "user-1", type: "enquiry", title: "New buyer enquiry", message: "A buyer asked about your SaaS analytics platform.", read: false, actionUrl: "/seller", data: null, createdAt: daysAgo(2) },
  { id: "ntf-3", userId: "user-1", type: "transfer", title: "Transfer in progress", message: "Seller has begun transferring the newsletter asset.", read: true, actionUrl: "/buyer", data: null, createdAt: daysAgo(4) },
];

const verification: SellerVerification = {
  id: "ver-1", userId: "user-1", status: "verified", identityDocument: "provided",
  contactVerified: true, ownershipAuthority: "declared", verificationLevel: "standard",
  documentsRequired: 3, documentsSubmitted: 3, reviewedBy: "admin-1",
  reviewedAt: daysAgo(20), reviewNotes: null, createdAt: daysAgo(24), updatedAt: daysAgo(20),
};

const currentUser: User = {
  id: "user-1",
  email: "member@assetora.com",
  role: "seller",
  status: "active",
  emailVerified: true,
  createdAt: daysAgo(120),
  updatedAt: daysAgo(20),
  sellerVerification: verification,
  userProfile: {
    id: "profile-1", userId: "user-1", firstName: "Alex", lastName: "Chen",
    businessName: "Chen Digital", phoneNumber: null, website: "https://example.com",
    location: "United Kingdom", bio: "Building and handing over profitable digital businesses.",
    avatarUrl: null, createdAt: daysAgo(120), updatedAt: daysAgo(20),
  },
};

/** Simulates network latency so loading states are exercised in development. */
const delay = (ms = 220) => new Promise((resolve) => setTimeout(resolve, ms));

const paginate = <T>(items: T[], page: number, limit: number): Paginated<T> => ({
  items: items.slice((page - 1) * limit, page * limit),
  total: items.length,
  page,
  limit,
  totalPages: Math.max(1, Math.ceil(items.length / limit)),
});

function withRelations(asset: Asset): Asset {
  return {
    ...asset,
    category: categories.find((c) => c.id === asset.categoryId),
    seller: {
      id: asset.sellerId,
      displayName: "Verified seller",
      verified: asset.eligibilityStatus === "eligible",
      memberSince: daysAgo(400),
      completedTransactions: 4,
    },
  };
}

export const mockApi = {
  enabled: true,

  async login(email: string, password: string): Promise<{ user: User; token: string; expiresAt: string }> {
    await delay();
    if (!email.includes("@") || password.length < 8) {
      throw new ApiError("Invalid email or password.", 401, "invalid_credentials");
    }
    return { user: currentUser, token: "mock-token", expiresAt: daysAgo(-1) };
  },

  async register(input: { email: string; password: string; role?: string }) {
    await delay();
    if (input.password.length < 8) {
      throw new ApiError("Password must be at least 8 characters.", 422, "weak_password");
    }
    return { user: { ...currentUser, email: input.email, role: (input.role ?? "buyer") as User["role"] }, token: "mock-token", expiresAt: daysAgo(-1) };
  },

  async logout() {
    await delay(80);
  },

  async verifyEmail() {
    await delay();
  },

  async requestPasswordReset() {
    await delay();
  },

  async getMe() {
    await delay(120);
    return currentUser;
  },

  async getAssets(params: AssetFilters = {}) {
    await delay();
    const page = params.page ?? 1;
    const limit = params.limit ?? 20;
    const categorySlug = params.category ? categories.find((c) => c.slug === params.category)?.id : undefined;

    let items = published();
    if (categorySlug) items = items.filter((a) => a.categoryId === categorySlug);
    if (params.search) {
      const q = params.search.toLowerCase();
      items = items.filter(
        (a) => a.title.toLowerCase().includes(q) || a.shortDescription.toLowerCase().includes(q),
      );
    }
    const price = (a: Asset) => Number(a.askingPrice);
    if (params.minPrice != null) items = items.filter((a) => price(a) >= params.minPrice!);
    if (params.maxPrice != null) items = items.filter((a) => price(a) <= params.maxPrice!);
    if (params.verifiedOnly) items = items.filter((a) => a.eligibilityStatus === "eligible");

    switch (params.sort) {
      case "price_asc":
        items = [...items].sort((a, b) => price(a) - price(b));
        break;
      case "price_desc":
        items = [...items].sort((a, b) => price(b) - price(a));
        break;
      case "newest":
        items = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        break;
      default:
        items = [...items].sort(
          (a, b) => Number(b.eligibilityStatus === "eligible") - Number(a.eligibilityStatus === "eligible"),
        );
    }

    return paginate(items.map(withRelations), page, limit);
  },

  async getAsset(slug: string): Promise<Asset> {
    await delay();
    const found = assets.find((a) => a.slug === slug);
    if (!found) throw new ApiError("That listing is no longer available.", 404, "not_found");
    return withRelations(found);
  },

  async getCategories() {
    await delay(120);
    return {
      categories: categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        count: published().filter((a) => a.categoryId === c.id).length,
      })),
    };
  },

  async createListing(data: Record<string, unknown>) {
    await delay();
    listingSeed += 1;
    const id = `asset-new-${listingSeed}`;
    const created: Asset = {
      id,
      categoryId: String(data.categoryId ?? "cat-other"),
      sellerId: currentUser.id,
      title: String(data.title ?? "Untitled listing"),
      slug: `${String(data.title ?? "listing").toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${listingSeed}`,
      shortDescription: String(data.shortDescription ?? ""),
      longDescription: data.longDescription ? String(data.longDescription) : null,
      askingPrice: String(data.askingPrice ?? "0"),
      priceNegotiable: Boolean(data.priceNegotiable),
      currency: CURRENCY,
      status: "submitted",
      transferable: Boolean(data.transferable),
      eligibilityStatus: null,
      images: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    assets.push(created);
    myListings.unshift({
      id: `listing-${listingSeed}`,
      assetId: id,
      sellerId: currentUser.id,
      status: "submitted",
      visibility: "private",
      createdAt: created.createdAt,
      updatedAt: created.updatedAt,
    });
    return withRelations(created);
  },

  async getMyListings() {
    await delay();
    const rows = myListings.map((l) => ({
      ...l,
      asset: withRelations(assets.find((a) => a.id === l.assetId)!),
    }));
    return { items: rows, total: rows.length, page: 1, limit: 50, totalPages: 1 } satisfies Paginated<Listing>;
  },

  async getTransactions() {
    await delay();
    return { transactions };
  },

  async createTransaction(data: { assetId: string; offerPrice?: number }) {
    await delay();
    transactionSeed += 1;
    const asset = assets.find((a) => a.id === data.assetId)!;
    const price = data.offerPrice ?? Number(asset.askingPrice);
    const commission = Math.round(price * 0.06 * 100) / 100;
    const txn: Transaction = {
      id: `txn-${2000 + transactionSeed}`,
      assetId: asset.id,
      buyerId: currentUser.id,
      sellerId: asset.sellerId,
      agreedPrice: String(price),
      commissionRate: "0.0600",
      platformCommission: String(commission),
      sellerPayout: String(price - commission),
      paymentStatus: "pending",
      transactionStatus: "purchase_requested",
      transferInitiated: false,
      transferCompleted: false,
      buyerVerified: false,
      completedAt: null,
      cancelledAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    transactions.unshift(txn);
    return txn;
  },

  async getTransaction(id: string) {
    await delay(120);
    const found = transactions.find((t) => t.id === id);
    if (!found) throw new ApiError("Transaction not found.", 404, "not_found");
    return found;
  },

  async updateTransactionStatus(id: string, status: string) {
    await delay();
    const found = transactions.find((t) => t.id === id);
    if (!found) throw new ApiError("Transaction not found.", 404, "not_found");
    found.transactionStatus = status as Transaction["transactionStatus"];
    found.updatedAt = new Date().toISOString();
    return found;
  },

  async getEnquiries() {
    await delay();
    return { enquiries };
  },

  async createEnquiry(data: { assetId: string; message: string }) {
    await delay();
    const created: Enquiry = {
      id: `enq-${Date.now()}`,
      buyerId: currentUser.id,
      assetId: data.assetId,
      message: data.message,
      status: "open",
      createdAt: new Date().toISOString(),
      readAt: null,
    };
    enquiries.unshift(created);
    return created;
  },

  async getSavedListings() {
    await delay(120);
    return paginate(published().slice(0, 3).map(withRelations), 1, 20);
  },

  async saveListing() {
    await delay(80);
  },

  async unsaveListing() {
    await delay(80);
  },

  async getSellerVerification() {
    await delay(120);
    return verification;
  },

  async submitSellerVerification() {
    await delay();
    return { ...verification, status: "pending" as const, documentsSubmitted: verification.documentsRequired };
  },

  async getNotifications() {
    await delay(120);
    return { notifications };
  },

  async markNotificationRead(id: string) {
    await delay(80);
    const note = notifications.find((n) => n.id === id);
    if (note) note.read = true;
  },

  async createClaim(data: Record<string, unknown>) {
    await delay();
    const created: Claim = {
      id: "claim-1",
      transactionId: String(data.transactionId ?? "txn-2001"),
      claimantId: currentUser.id,
      type: String(data.type ?? "dispute"),
      title: String(data.title ?? "New claim"),
      description: String(data.description ?? ""),
      status: "submitted",
      evidenceRequired: Boolean(data.evidenceRequired),
      evidenceDeadline: null,
      resolution: null,
      resolutionNotes: null,
      resolvedAt: null,
      administratorId: null,
      createdAt: new Date().toISOString(),
    };
    claims.unshift(created);
    return created;
  },

  async getClaims() {
    await delay(120);
    return { claims };
  },

  async getUsers() {
    await delay();
    return paginate([currentUser], 1, 20);
  },

  async getAdminListings() {
    await delay();
    const pending = assets
      .filter((a) => a.status === "submitted" || a.status === "under_review")
      .map(
        (a): Listing => ({
          id: `admin-listing-${a.id}`,
          assetId: a.id,
          sellerId: a.sellerId,
          status: a.status,
          visibility: "public",
          createdAt: a.createdAt,
          updatedAt: a.updatedAt,
          asset: withRelations(a),
        }),
      );
    return paginate(pending, 1, 50);
  },

  async updateListingStatus(id: string, status: string) {
    await delay();
    const asset = assets.find((a) => a.id === id.replace("listing-", "asset-")) ?? assets.find((a) => a.id === id);
    if (asset) asset.status = status as Asset["status"];
    const listing = myListings.find((l) => l.id === id);
    if (listing) listing.status = status as Listing["status"];
    return listing ?? ({ id, status } as Listing);
  },

  async getAuditLogs() {
    await delay(120);
    return {
      logs: [
        { id: "log-1", action: "listing.approved", entityType: "listing", entityId: "listing-1", actorId: "admin-1", metadata: null, createdAt: daysAgo(1) },
        { id: "log-2", action: "verification.completed", entityType: "user", entityId: "user-1", actorId: "admin-1", metadata: null, createdAt: daysAgo(20) },
        { id: "log-3", action: "transaction.completed", entityType: "transaction", entityId: "txn-1001", actorId: null, metadata: null, createdAt: daysAgo(12) },
      ],
    };
  },
};

export type MockApi = typeof mockApi;

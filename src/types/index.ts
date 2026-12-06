export type AssetCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentCategoryId: string | null;
  sortOrder: number;
  isActive: boolean;
};

export type AssetStatus =
  | "draft"
  | "submitted"
  | "under_review"
  | "approved"
  | "published"
  | "sold"
  | "suspended";

export type EligibilityStatus = "eligible" | "ineligible" | "restricted";

export type Asset = {
  id: string;
  categoryId: string;
  sellerId: string;
  title: string;
  slug: string;
  shortDescription: string;
  longDescription: string | null;
  askingPrice: string;
  priceNegotiable: boolean;
  currency: string;
  status: AssetStatus;
  transferable: boolean;
  eligibilityStatus: EligibilityStatus | null;
  /** Optional denormalised metrics surfaced on public listings. */
  monthlyRevenue?: string | null;
  yearsOperating?: number | null;
  location?: string | null;
  category?: AssetCategory;
  images?: AssetImage[];
  documents?: AssetDocument[];
  seller?: PublicSeller;
  createdAt: string;
  updatedAt: string;
};

export type AssetImage = {
  id: string;
  assetId: string;
  url: string;
  altText: string | null;
  sortOrder: number;
  createdAt: string;
};

/** Verification evidence attached to an asset (traffic proofs, ownership docs). */
export type AssetDocument = {
  id: string;
  assetId: string;
  label: string;
  kind: "analytics" | "ownership" | "financial" | "other";
  url: string | null;
  verified: boolean;
  createdAt: string;
};

/** Seller information that is safe to render on a public listing. */
export type PublicSeller = {
  id: string;
  displayName: string;
  verified: boolean;
  memberSince: string;
  completedTransactions: number;
};

export type UserRole = "buyer" | "seller" | "admin";
export type UserStatus = "active" | "suspended";

export type User = {
  id: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  userProfile?: UserProfile | null;
  sellerVerification?: SellerVerification | null;
};

export type UserProfile = {
  id: string;
  userId: string;
  firstName: string | null;
  lastName: string | null;
  businessName: string | null;
  phoneNumber: string | null;
  website: string | null;
  location: string | null;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SellerVerification = {
  id: string;
  userId: string;
  status: VerificationStatus;
  identityDocument: string | null;
  contactVerified: boolean;
  ownershipAuthority: string | null;
  verificationLevel: string | null;
  documentsRequired: number;
  documentsSubmitted: number;
  reviewedBy: string | null;
  reviewedAt: string | null;
  reviewNotes: string | null;
  createdAt: string;
  updatedAt: string;
};

export type VerificationStatus = "pending" | "verified" | "rejected" | "expired";

export type Listing = {
  id: string;
  assetId: string;
  sellerId: string;
  status: "draft" | "submitted" | "under_review" | "approved" | "published" | "suspended" | "sold";
  visibility: "public" | "draft" | "private";
  createdAt: string;
  updatedAt: string;
  asset?: Asset;
};

export type TransactionStatus =
  | "purchase_requested"
  | "seller_accepted"
  | "awaiting_payment"
  | "payment_confirmed"
  | "transfer_in_progress"
  | "awaiting_buyer_verification"
  | "completed"
  | "disputed"
  | "cancelled"
  | "refund_pending"
  | "refunded";

export type Transaction = {
  id: string;
  assetId: string;
  buyerId: string;
  sellerId: string;
  agreedPrice: string;
  commissionRate: string;
  platformCommission: string;
  sellerPayout: string;
  paymentStatus: string;
  transactionStatus: TransactionStatus;
  transferInitiated: boolean;
  transferCompleted: boolean;
  buyerVerified: boolean;
  completedAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Enquiry = {
  id: string;
  buyerId: string;
  assetId: string;
  message: string;
  status: "open" | "answered" | "closed";
  createdAt: string;
  readAt: string | null;
};

export type Claim = {
  id: string;
  transactionId: string;
  claimantId: string;
  type: string;
  title: string;
  description: string;
  status: "submitted" | "under_review" | "evidence_requested" | "resolved" | "rejected" | "escalated";
  evidenceRequired: boolean;
  evidenceDeadline: string | null;
  resolution: string | null;
  resolutionNotes: string | null;
  resolvedAt: string | null;
  administratorId: string | null;
  createdAt: string;
};

export type Notification = {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  actionUrl: string | null;
  data: Record<string, any> | null;
  createdAt: string;
};

export type SavedListing = {
  id: string;
  userId: string;
  assetId: string;
  createdAt: string;
};

export type BrandConfig = {
  name: string;
  tagline: string;
};

export type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (input: RegisterInput) => Promise<void>;
  logout: () => Promise<void>;
  verifyEmail: (token: string) => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => void;
};

/* --------------------------------------------------------------------------
 * API contract types — shared by the client, the mock backend and the pages.
 * ----------------------------------------------------------------------- */

export type AuthResponse = {
  user: User;
  token: string;
  expiresAt: string | null;
};

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type AssetSort = "featured" | "newest" | "price_asc" | "price_desc";

export type AssetFilters = {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  verifiedOnly?: boolean;
  sort?: AssetSort;
  page?: number;
  limit?: number;
};

export type RegisterInput = {
  email: string;
  password: string;
  role: UserRole;
  firstName?: string;
  lastName?: string;
  acceptedTerms: boolean;
};

export type CreateListingInput = {
  title: string;
  categoryId: string;
  shortDescription: string;
  longDescription?: string;
  askingPrice: number;
  priceNegotiable: boolean;
  transferable: boolean;
  evidenceNotes?: string;
};

export type CreateOfferInput = {
  assetId: string;
  offerPrice?: number;
  message?: string;
};

export type ClaimType =
  | "misrepresentation"
  | "ownership_fraud"
  | "transfer_failure"
  | "undisclosed_restrictions"
  | "reclaimed_access"
  | "other";

export type ClaimInput = {
  transactionId: string;
  type: ClaimType;
  title: string;
  description: string;
};

/** Counters rendered by the seller and buyer dashboards. */
export type DashboardSummary = {
  activeListings: number;
  reviewListings: number;
  pendingTransactions: number;
  completedTransactions: number;
  totalPayouts: number;
  unreadEnquiries: number;
  savedListings: number;
  currency: string;
};

export type AdminSummary = {
  pendingListings: number;
  activeTransactions: number;
  openClaims: number;
  totalRevenue: number;
  totalUsers: number;
  verificationQueue: number;
  currency: string;
};


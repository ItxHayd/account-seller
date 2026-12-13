import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  FileText,
  Heart,
  MessageSquare,
  MapPin,
  ShieldCheck,
  TrendingUp,
  Calendar,
} from "lucide-react";
import {
  useAsset,
  useAssets,
  useCategories,
  useCreateEnquiry,
  useToggleSavedListing,
} from "../hooks/queries";
import { useAuth } from "../context/auth-context";
import { api } from "../utils/api";
import { formatDate, formatMoney, formatPercent } from "../utils/format";
import { EligibilityBadge } from "../components/ui/Badge";
import Button, { LinkButton } from "../components/ui/Button";
import { Card, CardBody, CardHeader, CardTitle } from "../components/ui/Card";
import { ErrorState, Spinner } from "../components/ui/States";
import ListingCard from "../components/ui/ListingCard";
import PageSEO from "../components/PageSEO";
import JsonLd from "../components/JsonLd";

/**
 * Public asset detail. Unauthenticated visitors can browse everything but must
 * sign in to enquire, save or buy, which the guard redirects into cleanly.
 */
export default function AssetDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: asset, isPending, isError, refetch } = useAsset(slug);
  const { isAuthenticated, user } = useAuth();
  const toggleSaved = useToggleSavedListing();
  const [saved, setSaved] = useState(false);
  const [askOpen, setAskOpen] = useState(false);

  if (isPending) return <Spinner label="Loading listing…" />;

  if (isError || !asset) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <ErrorState
          title="Listing not found"
          message="This asset may have been sold, withdrawn, or is no longer eligible. It may still appear in search results for a short time."
          onRetry={() => void refetch()}
        />
        <div className="mt-6 text-center">
          <LinkButton to="/marketplace" variant="outline">
            <ArrowLeft className="h-4 w-4" aria-hidden />
            Back to marketplace
          </LinkButton>
        </div>
      </div>
    );
  }

  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": asset.title,
    "description": asset.shortDescription,
    "offers": {
      "@type": "Offer",
      "price": asset.askingPrice,
      "priceCurrency": asset.currency ?? "USD",
      "availability": "https://schema.org/InStock"
    }
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Marketplace",
        "item": `${window.location.origin}/marketplace`
      },
      ...(asset.category ? [{
        "@type": "ListItem",
        "position": 2,
        "name": asset.category.name,
        "item": `${window.location.origin}/marketplace?category=${asset.category.slug}`
      }] : []),
      {
        "@type": "ListItem",
        "position": asset.category ? 3 : 2,
        "name": asset.title,
        "item": window.location.href
      }
    ]
  };

  return (
    <PageSEO title={asset.title} description={asset.shortDescription}>
      <JsonLd data={productSchema} />
      <JsonLd data={breadcrumbSchema} />
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link to="/marketplace" className="hover:text-primary-700">
              Marketplace
            </Link>
          </li>
          {asset.category?.name && (
            <>
              <li aria-hidden>·</li>
              <li>
                <Link to={`/marketplace?category=${asset.category.slug}`} className="hover:text-primary-700">
                  {asset.category.name}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden>·</li>
          <li aria-current="page" className="text-slate-500">
            {asset.title}
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <EligibilityBadge status={asset.eligibilityStatus} />
            {asset.transferable && (
              <span className="inline-flex items-center gap-1 rounded-md bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                <CheckCircle className="h-3.5 w-3.5" aria-hidden />
                Transferable
              </span>
            )}
            {asset.priceNegotiable && (
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-inset ring-slate-500/20">
                Offers considered
              </span>
            )}
          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">{asset.title}</h1>
          <p className="mt-2 max-w-3xl text-lg text-slate-600">{asset.shortDescription}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4" aria-hidden />
              Listed {formatDate(asset.createdAt)}
            </span>
            {asset.location && (
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-4 w-4" aria-hidden />
                {asset.location}
              </span>
            )}
            {asset.seller?.verified && (
              <span className="inline-flex items-center gap-1 text-success">
                <ShieldCheck className="h-4 w-4" aria-hidden />
                Verified seller
              </span>
            )}
          </div>

          {/* Key metrics */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {asset.monthlyRevenue && (
              <Metric
                label="Monthly revenue"
                value={formatMoney(asset.monthlyRevenue, asset.currency)}
                icon={TrendingUp}
              />
            )}
            {asset.yearsOperating != null && (
              <Metric
                label="Years operating"
                value={String(asset.yearsOperating)}
                icon={Calendar}
              />
            )}
            {asset.eligibilityStatus && (
              <Metric
                label="Eligibility"
                value={asset.eligibilityStatus === "eligible" ? "Verified" : "Reviewed"}
                icon={ShieldCheck}
              />
            )}
            {asset.seller && (
              <Metric
                label="Seller transactions"
                value={String(asset.seller.completedTransactions)}
                icon={CheckCircle}
              />
            )}
          </div>

          {/* Description */}
          {asset.longDescription && (
            <Card className="mt-8">
              <CardBody>
                <h2 className="text-lg font-semibold text-ink">About this asset</h2>
                <div className="mt-3 space-y-4 leading-relaxed text-slate-700">
                  {asset.longDescription.split("\n\n").map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </CardBody>
            </Card>
          )}

          {/* Evidence / documents */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Verification evidence on file</CardTitle>
            </CardHeader>
            <CardBody>
              {asset.documents && asset.documents.length > 0 ? (
                <ul className="divide-y divide-line">
                  {asset.documents.map((doc) => (
                    <li key={doc.id} className="flex items-center justify-between gap-4 py-3">
                      <div className="flex items-center gap-3">
                        <FileText className="h-4.5 w-4.5 shrink-0 text-muted" aria-hidden />
                        <div>
                          <p className="text-sm font-medium text-ink">{doc.label}</p>
                          <p className="text-xs text-muted capitalize">{doc.kind}</p>
                        </div>
                      </div>
                      {doc.verified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                          Verified
                        </span>
                      ) : (
                        <span className="text-xs text-muted">On file</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted">
                  Evidence pack is being assembled by the seller. You can still enquire about it.
                </p>
              )}
            </CardBody>
          </Card>

          {/* ------------------------------ Purchase panel ------------------------ */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <Card className="overflow-hidden">
              <div className="bg-primary-50/50 px-5 py-4">
                <p className="text-sm text-muted">Asking price</p>
                <p className="mt-0.5 text-3xl font-bold tracking-tight text-ink">
                  {formatMoney(asset.askingPrice, asset.currency)}
                </p>
                {asset.priceNegotiable && (
                  <p className="mt-1 text-xs text-muted">Negotiable — the seller considers reasonable offers.</p>
                )}
              </div>
              <CardBody className="space-y-3">
                <div className="flex items-center justify-between rounded-lg border border-line px-3.5 py-2.5 text-sm">
                  <span className="text-muted">Platform fee</span>
                  <span className="font-medium text-ink">{formatPercent(0.06)}</span>
                </div>
                <div className="flex items-center justify-between rounded-lg border border-line px-3.5 py-2.5 text-sm">
                  <span className="text-muted">Buyer protection</span>
                  <span className="font-medium text-success">Included</span>
                </div>

                {!isAuthenticated && (
                  <div className="rounded-lg bg-slate-50 p-3.5 text-sm text-slate-600">
                    Sign in to enquire or make an offer. Registration is free and takes under a minute.
                  </div>
                )}

                {isAuthenticated && user?.role === "buyer" && (
                  <PurchaseActions assetId={asset.id} />
                )}

                <div className="flex flex-col gap-2.5">
                  {isAuthenticated ? (
                    <Button
                      variant="outline"
                      loading={toggleSaved.isPending}
                      onClick={() => {
                        setSaved((current) => !current);
                        toggleSaved.mutate({ assetId: asset.id, saved });
                      }}
                    >
                      <Heart
                        className={`h-4 w-4 ${saved ? "fill-red-500 text-red-500" : ""}`}
                        aria-hidden
                      />
                      {saved ? "Saved" : "Save listing"}
                    </Button>
                  ) : (
                    <LinkButton to="/auth/login" variant="outline">
                      <Heart className="h-4 w-4" aria-hidden />
                      Save listing
                    </LinkButton>
                  )}
                  <Button
                    variant="ghost"
                    className="justify-center"
                    onClick={() => setAskOpen((open) => !open)}
                    aria-expanded={askOpen}
                  >
                    <MessageSquare className="h-4 w-4" aria-hidden />
                    {askOpen ? "Hide enquiry" : "Ask a question"}
                  </Button>
                  {askOpen && isAuthenticated && <EnquiryForm assetId={asset.id} />}
                </div>

                <p className="pt-1 text-xs leading-relaxed text-slate-500">
                  Payment is held and only released after you confirm receipt of the asset. A dispute
                  window applies to every completed sale.
                </p>
              </CardBody>
            </Card>
          </aside>
        </div>

        <RelatedAssets slug={slug} categoryId={asset.categoryId} />

        {/* Due Diligence & Technical Handover Guide */}
        <section className="mt-20 border-t border-line pt-16">
          <div className="grid gap-12 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-bold tracking-tight text-ink mb-6">
                Due Diligence & Technical Handover
              </h2>
              <div className="space-y-8">
                <div className="grid gap-6 sm:grid-cols-2">
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-ink flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-primary-600" />
                      Verification Check
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      Our team has reviewed the initial evidence for this {asset.category?.name.toLowerCase() ?? "asset"}. 
                      As part of the purchase process, you will receive access to the full due diligence pack, 
                      including verified revenue records and ownership authority documentation.
                    </p>
                  </div>
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-ink flex items-center gap-2">
                      <TrendingUp className="h-5 w-5 text-primary-600" />
                      Growth Potential
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      This listing in the <span className="font-medium text-ink">{asset.category?.name ?? "Marketplace"}</span> category 
                      has been identified as having verified organic growth. During the enquiry stage, 
                      you can request detailed traffic breakdowns and operational cost summaries.
                    </p>
                  </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
                  <h3 className="font-bold text-ink mb-4">Recommended Due Diligence Checklist</h3>
                  <ul className="grid gap-3 sm:grid-cols-2 text-sm text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      Verify 12-month trailing revenue
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      Inspect organic search profiles
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      Review server and operational costs
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      Confirm IP and trademark status
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      Validate customer churn/retention
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-success" />
                      Audit technical debt and dependencies
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="bg-primary-900 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden self-start">
              <div className="relative z-10">
                <h3 className="text-xl font-bold mb-4">Why buy {asset.title} on Assetora?</h3>
                <div className="space-y-6 text-sm text-primary-100">
                  <p>
                    Buying a {asset.category?.name.toLowerCase() ?? "digital asset"} is a major commitment. 
                    Assetora ensures your investment is protected by a professional escrow and handover record.
                  </p>
                  <ul className="space-y-4">
                    <li className="flex items-start gap-3">
                      <ShieldCheck className="h-5 w-5 text-primary-400 mt-0.5 shrink-0" />
                      <span>Funds are only released after you confirm full control of the assets.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <MessageSquare className="h-5 w-5 text-primary-400 mt-0.5 shrink-0" />
                      <span>Documented messaging trail for all technical handover agreements.</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-primary-400 mt-0.5 shrink-0" />
                      <span>Standardized legal transfer documents provided by the platform.</span>
                    </li>
                  </ul>
                </div>
              </div>
              <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-64 h-64 bg-primary-800 rounded-full blur-3xl opacity-50" />
            </div>
          </div>
        </section>
      </div>
    </div>
    </PageSEO>
  );
}

function Metric({ label, value, icon: Icon }: { label: string; value: string; icon: React.ElementType }) {
  return (
    <div className="rounded-card border border-line bg-white p-4">
      <span className="grid h-7 w-7 place-items-center rounded-md bg-primary-50 text-primary-700">
        <Icon className="h-3.5 w-3.5" aria-hidden />
      </span>
      <p className="mt-2 text-sm font-semibold text-ink tabular-nums">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}

function PurchaseActions({ assetId }: { assetId: string }) {
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit() {
    setStatus("submitting");
    setMessage("");
    try {
      await api.createTransaction({
        assetId,
        offerPrice: price ? Number(price) : undefined,
      });
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "The purchase request could not be sent.");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-3.5 text-sm text-green-800">
        <p className="font-medium">Purchase request sent</p>
        <p className="mt-1 text-xs">
          The seller will accept or decline, and you can track it from your dashboard.
        </p>
        <LinkButton to="/buyer/transactions" variant="secondary" size="sm" className="mt-3 w-full">
          View transactions
        </LinkButton>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div>
        <label htmlFor="offer-price" className="block text-sm font-medium text-ink">
          Your offer (optional)
        </label>
        <div className="mt-1.5 flex items-center gap-2">
          <span className="text-sm text-muted">USD $</span>
          <input
            id="offer-price"
            type="number"
            min="1"
            step="0.01"
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            placeholder="Asking price"
            className="w-full rounded-lg border border-line bg-white px-3 py-2 text-base sm:text-sm text-ink focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200"
          />
        </div>
      </div>
      <Button className="w-full" loading={status === "submitting"} onClick={submit}>
        <ShieldCheck className="h-4 w-4" aria-hidden />
        Buy Asset
      </Button>
      {status === "error" && <p className="text-sm text-danger">{message}</p>}
    </div>
  );
}

function EnquiryForm({ assetId }: { assetId: string }) {
  const [message, setMessage] = useState("");
  const createEnquiry = useCreateEnquiry();

  if (createEnquiry.isSuccess) {
    return (
      <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-xs text-green-800">
        Enquiry sent to the seller.
      </div>
    );
  }

  return (
    <form
      className="space-y-2 rounded-lg border border-line bg-slate-50 p-3"
      onSubmit={(event) => {
        event.preventDefault();
        if (message.trim()) createEnquiry.mutate({ assetId, message: message.trim() });
      }}
    >
      <textarea
        rows={3}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Ask about traffic, handover support, tech stack…"
        className="w-full rounded-md border border-line bg-white p-2 text-base sm:text-xs text-ink placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-primary-400"
      />
      <Button size="sm" className="w-full" loading={createEnquiry.isPending} disabled={!message.trim()}>
        Send question
      </Button>
    </form>
  );
}

function RelatedAssets({ slug, categoryId }: { slug?: string; categoryId: string }) {
  const { data: categories } = useCategories();
  const categorySlug = useMemo(
    () => categories?.categories.find((c) => c.id === categoryId)?.slug,
    [categories, categoryId],
  );
  // A tiny local query so the related rail is independent of the main listing query.
  const { data } = useAssets({ category: categorySlug, limit: 4, sort: "featured" });
  
  const related = (data?.items ?? []).filter((a) => a.slug !== slug).slice(0, 3);
  if (related.length === 0) return null;

  return (
    <section className="mt-14 border-t border-line pt-10">
      <h2 className="text-xl font-bold tracking-tight text-ink">Similar assets</h2>
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {related.map((asset) => (
          <ListingCard key={asset.id} asset={asset} />
        ))}
      </div>
    </section>
  );
}
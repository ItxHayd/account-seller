"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, RotateCcw, ShieldCheck, ChevronDown, Loader2, X } from "lucide-react";
import { useAssets, useCategories } from "../hooks/queries";
import { useAuth } from "../context/auth-context";
import type { AssetSort } from "../types";
import { AnimatedListingCard, AnimatedCard } from "../components/ui/AnimatedCard";
import Pagination from "../components/ui/Pagination";
import { LinkButton } from "../components/ui/Button";
import { ErrorState, NoListings, SkeletonGrid } from "../components/ui/States";
import PageSEO from "../components/PageSEO";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useAnimation, prefersReducedMotion } from "../lib/animations";

const PER_PAGE = 12;

const SORTS: Array<{ value: AssetSort; label: string }> = [
  { value: "featured", label: "Featured" },
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

const PRICE_BANDS = [
  { label: "Under $5,000", min: "", max: "5000" },
  { label: "$5,000 – $20,000", min: "5000", max: "20000" },
  { label: "$20,000 – $50,000", min: "20000", max: "50000" },
  { label: "$50,000 – $150,000", min: "50000", max: "150000" },
  { label: "$150,000+", min: "150000", max: "" },
];

/**
 * Marketplace search and browse screen with bold editorial styling.
 * All filter state lives in the URL so results are shareable and the back
 * button behaves; `useAssets` keys off the parsed params.
 */
export default function MarketplacePage() {
  const [params, setParams] = useSearchParams();
  const { data: categoryData } = useCategories();
  const { user } = useAuth();
  // Signed-in sellers/admins go straight to their listings; signed-in buyers
  // start with seller verification; anonymous visitors register first.
  const listAssetTarget = user
    ? user.role === "buyer"
      ? "/seller/verification"
      : "/seller/listings"
    : "/auth/register?role=seller";
  const [searchTerm, setSearchTerm] = useState("");
  const [priceOpen, setPriceOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const category = params.get("category") ?? "";
  const query = params.get("q") ?? "";
  const minPrice = params.get("min") ?? "";
  const maxPrice = params.get("max") ?? "";
  const verifiedOnly = params.get("verified") === "true";
  const sort = (params.get("sort") ?? "featured") as AssetSort;
  const page = Math.max(1, Number(params.get("page") ?? 1) || 1);

  // Sync local search term with URL param
  useEffect(() => {
    setSearchTerm(query);
  }, [query]);

  const filters = useMemo(
    () => ({
      category: category || undefined,
      search: query || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      verifiedOnly: verifiedOnly || undefined,
      sort,
      page,
      limit: PER_PAGE,
    }),
    [category, query, minPrice, maxPrice, verifiedOnly, sort, page],
  );

  const { data, isPending, isError, refetch } = useAssets(filters);
  const activeFilterCount =
    (category ? 1 : 0) + (query ? 1 : 0) + (minPrice || maxPrice ? 1 : 0) + (verifiedOnly ? 1 : 0);

  const activeCategory = categoryData?.categories.find((c) => c.slug === category);
  const total = data?.total ?? 0;

  /** Writes a patch to the query string and always returns to page 1. */
  function update(patch: Record<string, string | null>, keepPage = false) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    if (!keepPage) next.delete("page");
    setParams(next, { replace: true });
  }

  function reset() {
    setParams(new URLSearchParams(), { replace: true });
    setSearchTerm("");
  }

  // Entrance animation for results
  useAnimation((_ctx) => {
    if (prefersReducedMotion()) return;

    gsap.fromTo(
      ".results-header",
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 0.5, ease: "power3.out" }
    );

    gsap.fromTo(
      ".filter-sidebar",
      { opacity: 0, x: -30 },
      { opacity: 1, x: 0, duration: 0.6, ease: "power3.out", delay: 0.2 }
    );
  }, [data?.items.length]);

  // Scroll-triggered card animations
  useAnimation((_ctx) => {
    if (prefersReducedMotion() || !data?.items.length) return;

    ScrollTrigger.create({
      trigger: ".listings-grid",
      start: "top 85%",
      onEnter: () => {
        gsap.fromTo(
          ".listing-card",
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.5,
            ease: "power3.out",
            stagger: 0.08,
          }
        );
      },
      once: true,
    });
  }, [data?.items.length]);

  return (
    <PageSEO title={activeCategory ? `${activeCategory.name} Listings` : "Digital Asset Marketplace"}>
    <div className="min-h-screen bg-neutral-50">
      {/* Hero header */}
      <header className="bg-white border-b border-neutral-200 relative overflow-hidden isolate">
        <div className="absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-r from-primary-50/50 to-accent-50/50 rounded-full blur-3xl opacity-50" />
        </div>
        <div className="container section-sm relative">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-50 border border-primary-100 text-sm font-semibold text-primary-700">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                Every listing reviewed before it goes live
              </span>
              <h1 className="mt-4 font-display font-bold text-ink tracking-[-0.02em] text-[28px] leading-[34px] sm:text-[32px] sm:leading-[38px]">
                {activeCategory ? activeCategory.name : "Marketplace"}
              </h1>
              <p className="mt-3 text-lg text-neutral-600 max-w-xl">
                {activeCategory
                  ? activeCategory.description ?? "Browse published listings in this category."
                  : "Every listing below has passed eligibility and transferability review."}
              </p>
            </div>
            <div className="flex-shrink-0 w-full lg:w-auto">
              <LinkButton to={listAssetTarget} variant="secondary" size="lg" className="w-full lg:w-auto">
                List your asset
              </LinkButton>
            </div>
          </div>
        </div>
      </header>

      <div className="container section">
        <div className="grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
          {/* ------------------------------- Filters ------------------------------ */}
          <aside className="filter-sidebar" aria-label="Filters">
            <AnimatedCard variant="fade-left" delay={0.1} hover="none" className="sticky top-24 self-start p-0 overflow-hidden">
              <div className="p-5 border-b border-neutral-200">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-2 font-semibold text-ink">
                    <Filter className="h-4 w-4 text-muted" aria-hidden />
                    Filters
                  </h2>
                  {activeFilterCount > 0 && (
                    <button
                      type="button"
                      onClick={reset}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary-700 hover:text-primary-800 transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                      Reset all
                    </button>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-5" role="group" aria-labelledby="filters-heading">
                {/* Search */}
                <div>
                  <label htmlFor="filter-search" className="block text-sm font-medium text-ink mb-1.5">
                    Keyword
                  </label>
                  <div className="relative group">
                    <input
                      ref={searchRef}
                      id="filter-search"
                      type="search"
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault();
                          update({ q: searchTerm.trim() });
                        }
                      }}
                      onBlur={() => update({ q: searchTerm.trim() })}
                      placeholder="Revenue, niche, tech stack…"
                      className="w-full h-11 rounded-xl border border-neutral-200 bg-white px-4 pr-10 py-2.5 text-base sm:text-sm text-ink placeholder:text-neutral-400 focus:border-primary-400 focus:outline-none focus:ring-4 focus:ring-primary-100 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => update({ q: searchTerm.trim() })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-primary-600 transition-colors"
                      aria-label="Search"
                    >
                      <Loader2 className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label htmlFor="filter-category" className="block text-sm font-medium text-ink mb-1.5">
                    Category
                  </label>
                  <div className="relative">
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" aria-hidden />
                    <select
                      id="filter-category"
                      value={category}
                      onChange={(event) => update({ category: event.target.value })}
                      className="w-full h-11 rounded-xl border border-neutral-200 bg-white px-4 pr-10 py-2.5 text-sm text-ink appearance-none focus:border-primary-400 focus:outline-none focus:ring-4 focus:ring-primary-100 transition-all"
                    >
                      <option value="">All categories</option>
                      {categoryData?.categories.map((c) => (
                        <option key={c.id} value={c.slug}>
                          {c.name} ({c.count})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Price Bands */}
                <fieldset>
                  <legend className="block text-sm font-medium text-ink mb-2">Asking price</legend>
                  
                  <button
                    type="button"
                    onClick={() => { update({ min: null, max: null }); setPriceOpen(false); }}
                    className={`w-full rounded-xl px-4 py-3 text-left text-sm transition-all ${
                      !minPrice && !maxPrice
                        ? "bg-primary-50 font-medium text-primary-700 border border-primary-200"
                        : "text-neutral-600 hover:bg-neutral-50 border border-neutral-200"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>Any price</span>
                      {!minPrice && !maxPrice && (
                        <span className="w-2 h-2 rounded-full bg-primary-500" />
                      )}
                    </div>
                  </button>

                  <div className="mt-2 space-y-2" style={{ maxHeight: priceOpen ? "200px" : "0", overflow: "hidden" }}>
                    {PRICE_BANDS.map((band) => {
                      const isActive = minPrice === band.min && maxPrice === band.max;
                      return (
                        <button
                          key={band.label}
                          type="button"
                          onClick={() => { update({ min: band.min, max: band.max }); setPriceOpen(false); }}
                          className={`w-full rounded-xl px-4 py-3 text-left text-sm transition-all ${
                            isActive
                              ? "bg-primary-50 font-medium text-primary-700 border border-primary-200"
                              : "text-neutral-600 hover:bg-neutral-50 border border-neutral-200"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{band.label}</span>
                            {isActive && <span className="w-2 h-2 rounded-full bg-primary-500" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setPriceOpen(!priceOpen)}
                    className="mt-2 w-full flex items-center justify-between px-4 py-2 text-sm font-medium text-primary-600 hover:text-primary-700 transition-colors"
                  >
                    <span>{priceOpen ? "Fewer options" : "More options"}</span>
                    <ChevronDown className={`h-4 w-4 transition-transform ${priceOpen ? "rotate-180" : ""}`} aria-hidden />
                  </button>
                </fieldset>

                {/* Verified Only */}
                <label className="flex cursor-pointer items-start gap-3 p-4 rounded-xl border border-neutral-200 bg-neutral-50/50 hover:border-primary-200 hover:bg-primary-50/50 transition-all">
                  <input
                    type="checkbox"
                    checked={verifiedOnly}
                    onChange={(event) => update({ verified: event.target.checked ? "true" : null })}
                    className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-400 focus:ring-2"
                  />
                  <span className="text-sm text-neutral-700 leading-relaxed">
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                      <ShieldCheck className="h-4 w-4 text-success flex-shrink-0" aria-hidden />
                      Verified sellers only
                    </span>
                    <span className="mt-1 block text-xs text-muted">
                      Eligibility confirmed, evidence on file
                    </span>
                  </span>
                </label>
              </div>
            </AnimatedCard>
          </aside>

          {/* ------------------------------- Results ------------------------------ */}
          <section aria-label="Listing results">
            <div className="results-header mb-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-neutral-500" aria-live="polite">
                {isPending ? "Searching…" : `${total.toLocaleString()} listing${total === 1 ? "" : "s"} found`}
              </p>
              <div className="flex items-center gap-3">
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={reset}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-primary-700 bg-primary-50 rounded-xl hover:bg-primary-100 transition-all"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden />
                    Clear filters
                  </button>
                )}
                <div className="relative">
                  <label htmlFor="sort" className="sr-only">Sort</label>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none" aria-hidden />
                  <select
                    id="sort"
                    value={sort}
                    onChange={(event) => update({ sort: event.target.value })}
                    className="h-11 rounded-xl border border-neutral-200 bg-white px-4 pr-10 py-2 text-sm text-ink appearance-none focus:border-primary-400 focus:outline-none focus:ring-4 focus:ring-primary-100 transition-all"
                  >
                    {SORTS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {isPending && (
              <div className="mt-6">
                <SkeletonGrid count={6} />
              </div>
            )}

            {isError && (
              <div className="mt-6">
                <ErrorState
                  title="We could not load listings"
                  message="The marketplace service did not respond. Check your connection and try again."
                  onRetry={() => void refetch()}
                />
              </div>
            )}

            {data && data.items.length === 0 && (
              <div className="mt-6">
                <NoListings onReset={activeFilterCount > 0 ? reset : undefined} />
              </div>
            )}

            {data && data.items.length > 0 && (
              <>
                <div className="listings-grid mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {data.items.map((asset, index) => (
                    <AnimatedListingCard
                      key={asset.id}
                      to={`/asset/${asset.slug}`}
                      image={asset.images?.[0] ? { url: asset.images[0].url, alt: asset.images[0].altText ?? asset.title } : undefined}
                      category={asset.category?.name}
                      title={asset.title}
                      description={asset.shortDescription}
                      price={Number(asset.askingPrice)}
                      currency={asset.currency}
                      revenue={asset.monthlyRevenue ? Number(asset.monthlyRevenue) : undefined}
                      age={asset.yearsOperating ?? undefined}
                      location={asset.location ?? undefined}
                      verified={asset.seller?.verified}
                      negotiable={asset.priceNegotiable}
                      delay={index * 0.05}
                      className="listing-card"
                    />
                  ))}
                </div>
                <div className="mt-10">
                  <Pagination
                    page={data.page}
                    totalPages={data.totalPages}
                    onChange={(next) => {
                      const nextParams = new URLSearchParams(params);
                      nextParams.set("page", String(next));
                      setParams(nextParams, { replace: true });
                      // Lenis handles smooth scroll
                    }}
                  />
                </div>
                
                {/* SEO-focused Marketplace Guide */}
                <div className="mt-20 border-t border-neutral-200 pt-16">
                  <div className="max-w-4xl mx-auto text-center mb-12">
                    <h2 className="text-3xl font-display font-bold text-ink tracking-tight mb-4">
                      {activeCategory 
                        ? `Buying ${activeCategory.name} assets on Assetora`
                        : "Your guide to buying digital assets"}
                    </h2>
                    <p className="text-lg text-neutral-600">
                      Assetora is the leading platform for verified {activeCategory ? activeCategory.name.toLowerCase() : "digital"} business transfers. 
                      Every listing goes through our proprietary review process to ensure safety and transparency.
                    </p>
                  </div>
                  
                  <div className="grid gap-8 sm:grid-cols-3">
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
                      <h3 className="font-bold text-ink mb-3">Verification Process</h3>
                      <p className="text-sm text-neutral-600 leading-relaxed">
                        We verify ownership, revenue claims, and traffic data for all {activeCategory ? activeCategory.name.toLowerCase() : "featured"} listings. 
                        Look for the "Verified" badge to find assets that have cleared our full due diligence pack.
                      </p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
                      <h3 className="font-bold text-ink mb-3">Secure Handover</h3>
                      <p className="text-sm text-neutral-600 leading-relaxed">
                        Assetora manages the transfer process through documented stages. Payments are held in secure 
                        escrow until you confirm receipt and control of the {activeCategory ? activeCategory.name.toLowerCase() : "purchased asset"}.
                      </p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm">
                      <h3 className="font-bold text-ink mb-3">Buyer Protection</h3>
                      <p className="text-sm text-neutral-600 leading-relaxed">
                        Every transaction on Assetora is covered by our dispute resolution policy. If an asset 
                        doesn't match its description during the handover, our admin team steps in to resolve the claim.
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-12 bg-primary-50 rounded-2xl p-8 border border-primary-100">
                    <h3 className="text-xl font-bold text-primary-900 mb-4 text-center">
                      Topical Authority in {activeCategory ? activeCategory.name : "Digital Assets"}
                    </h3>
                    <div className="grid gap-6 sm:grid-cols-2 text-sm text-neutral-700">
                      <div className="space-y-3">
                        <p className="font-medium text-primary-800">What to look for in {activeCategory ? activeCategory.name.toLowerCase() : "a digital asset"}:</p>
                        <ul className="list-disc pl-5 space-y-1">
                          <li>Documented revenue history (last 12 months)</li>
                          <li>Verified traffic sources and organic growth</li>
                          <li>Clean operational records and low technical debt</li>
                          <li>Scalable infrastructure and handover documentation</li>
                        </ul>
                      </div>
                      <div className="space-y-3">
                        <p className="font-medium text-primary-800">Why buy on a verified marketplace?</p>
                        <ul className="list-disc pl-5 space-y-1">
                          <li>Reduced risk of fraudulent ownership claims</li>
                          <li>Standardized asset transfer agreements</li>
                          <li>Professional mediation during technical handover</li>
                          <li>Access to pre-vetted, high-quality inventory</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
    </PageSEO>
  );
}
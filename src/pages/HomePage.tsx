"use client";

import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle,
  ChevronDown,
  Search,
  ShieldCheck,
  TrendingUp,
  Globe,
  Users,
  BarChart2,
  Zap,
} from "lucide-react";
import { useAssets, useCategories } from "../hooks/queries";
import { getBrandName, getBrandTagline } from "../lib/brand";
import { AnimatedCard, AnimatedListingCard, StaggeredCards, AnimatedStatTile } from "../components/ui/AnimatedCard";
import { ErrorState, SkeletonGrid } from "../components/ui/States";
import { LinkButton } from "../components/ui/Button";
import PageSEO from "../components/PageSEO";
import JsonLd from "../components/JsonLd";
import { gsap } from "gsap";
import { useAnimation, prefersReducedMotion } from "../lib/animations";

/**
 * Marketing and discovery entry point. Listing rails are driven by the same
 * queries as the marketplace, so the home page can never show stale inventory.
 */

const TRUST_PILLARS = [
  {
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
    title: "Seller verification",
    description: "Identity, contact and ownership-authority checks before a seller can transact.",
  },
  {
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    ),
    title: "Protected payments",
    description: "Funds move through a tracked payment stage, never seller-to-buyer in the dark.",
  },
  {
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "Buyer confirmation",
    description: "A deal only completes after the buyer confirms they received the asset.",
  },
  {
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
    title: "Claim window",
    description: "Raise a documented claim if the asset does not match what was listed.",
  },
];

const STEPS = [
  { 
    number: 1,
    title: "Browse reviewed assets", 
    description: "Every listing is screened for eligibility and transferability before it appears here — no unvetted inventory.",
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
      </svg>
    ),
  },
  { 
    number: 2,
    title: "Ask the seller directly", 
    description: "Request evidence, revenue records and handover detail through on-platform enquiries, on a documented trail.",
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h4m4 0h4m-4 4v4m0-4v-4m-8 4h4m-4-4l-4 4m4-4l4 4m-4-4v4m0-4v-4" />
      </svg>
    ),
  },
  { 
    number: 3,
    title: "Agree a price and pay", 
    description: "Payment is recorded against the transaction, then held while the transfer is arranged — nothing moves in the dark.",
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  { 
    number: 4,
    title: "Take ownership", 
    description: "The seller transfers credentials and assets, then you confirm receipt to release the sale and close the loop.",
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 13l4 4L19 7" />
      </svg>
    ),
  },
];

const FAQ_ITEMS = [
  {
    question: "What can I actually sell here?",
    answer:
      "Transferable digital assets: websites, domains, operating e-commerce and SaaS businesses, mobile applications, licensed software, digital brands and content libraries. Listings that cannot be lawfully transferred, or that breach a third-party platform's terms, are rejected at review.",
  },
  {
    question: "How does listing review work?",
    answer:
      "You submit ownership evidence and a description of the asset. Our team checks the domain or account records, revenue claims and transferability, then either publishes the listing or returns it with the specific evidence still needed.",
  },
  {
    question: "When does a seller get paid?",
    answer:
      "After the buyer confirms they have received and can control the asset. The platform's commission is deducted from the agreed price at that point.",
  },
  {
    question: "What happens if the asset is not as described?",
    answer:
      "Open a claim from the transaction page with your evidence. The transaction moves to a disputed state while an administrator reviews both sides and issues a resolution, which can include a refund.",
  },
  {
    question: "Which countries can use the platform?",
    answer:
      "The marketplace is international. Listings are priced in the seller's chosen currency, and we cannot serve users in jurisdictions where digital-asset trading or our payment processing is restricted.",
  },
];

function SectionHeading({
  title,
  description,
  action,
  eyebrow,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  eyebrow?: string;
}) {
  return (
    <div className="mb-12 lg:mb-16 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
      <div className="max-w-2xl">
        {eyebrow && (
          <span className="inline-block mb-3 text-sm font-semibold uppercase tracking-widest text-primary-600">
            {eyebrow}
          </span>
        )}
        <h2 className="font-display font-bold text-ink tracking-tight text-3xl sm:text-4xl lg:text-5xl">
          {title}
        </h2>
        {description && <p className="mt-4 text-lg text-neutral-600 max-w-xl">{description}</p>}
      </div>
      {action && <div className="flex-shrink-0 mt-6 lg:mt-0">{action}</div>}
    </div>
  );
}

function Hero() {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const searchRef = useRef<HTMLFormElement>(null);

  // Entrance animation
  useAnimation((_ctx) => {
    if (prefersReducedMotion()) return;

    const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

    tl.from(
      ".hero-eyebrow",
      { opacity: 0, y: 20, duration: 0.6 }
    )
    .from(
      ".hero-title .line",
      { opacity: 0, y: 40, duration: 0.8, stagger: 0.1 }, "-=0.3"
    )
    .from(
      ".hero-description",
      { opacity: 0, y: 20, duration: 0.6 }, "-=0.4"
    )
    .from(
      ".hero-search",
      { opacity: 0, y: 30, scale: 0.95, duration: 0.7 }, "-=0.3"
    )
    .from(
      ".hero-trust",
      { opacity: 0, y: 20, duration: 0.5, stagger: 0.1 }, "-=0.3"
    );
  }, []);

  return (
    <section className="relative overflow-hidden bg-white border-b border-neutral-200 isolate">
      {/* Background decoration */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-r from-primary-50/50 to-accent-50/50 rounded-full blur-3xl opacity-50" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-gradient-to-tr from-primary-100/30 to-transparent rounded-full blur-3xl opacity-50" />
      </div>

      <div className="relative container section grid-hero">
        <div>
          <span className="hero-eyebrow inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-50 border border-primary-100 text-sm font-medium text-primary-700">
            <span className="relative flex h-5 w-5 items-center justify-center">
              <svg className="h-3.5 w-3.5 text-success" fill="currentColor" viewBox="0 0 20 20" aria-hidden>
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span className="absolute inset-0 rounded-full bg-success/20 animate-pulse" />
            </span>
            Every listing reviewed before it goes live
          </span>

          <h1 className="hero-title mt-6 font-display font-bold text-ink tracking-[-0.02em] text-[32px] leading-[38px] sm:text-[44px] sm:leading-[50px]">
            <span className="line block">Buy and sell digital assets</span>
            <span className="line block text-primary-700">without the guesswork</span>
          </h1>

          <p className="hero-description mt-6 text-lg sm:text-xl text-neutral-600 max-w-2xl leading-relaxed">
            {getBrandTagline()}
          </p>

          <form
            ref={searchRef}
            className="hero-search mt-8 flex flex-col gap-3 sm:flex-row max-w-xl"
            onSubmit={(event) => {
              event.preventDefault();
              navigate(term.trim() ? `/marketplace?q=${encodeURIComponent(term.trim())}` : "/marketplace");
            }}
            role="search"
          >
            <label htmlFor="hero-search" className="sr-only">
              Search listings
            </label>
            <div className="relative flex-1 group">
              <Search
                className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-500 group-focus-within:text-primary-500 transition-colors"
                aria-hidden
              />
              <input
                id="hero-search"
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                placeholder="SaaS with recurring revenue, aged domains, Shopify stores…"
                className="w-full h-14 rounded-xl border border-neutral-200 bg-white px-12 pr-4 py-3 text-base text-ink placeholder:text-neutral-500 focus:border-primary-400 focus:outline-none focus:ring-4 focus:ring-primary-100 transition-all"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-primary px-8 text-base font-semibold text-white transition-all hover:bg-primary-900 hover:shadow-lg hover:shadow-primary-500/25 focus:outline-none focus:ring-4 focus:ring-primary-200 group"
            >
              Search listings
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
          </form>

          <div className="hero-trust mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm text-neutral-500">
            <span className="inline-flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-success" aria-hidden />
              Verified sellers
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-success" aria-hidden />
              Documented transfers
            </span>
            <span className="inline-flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-success" aria-hidden />
              Claims &amp; refunds
            </span>
          </div>
        </div>



        {/* Visual element - stats preview */}
        <div className="relative hidden lg:block">
          <div className="relative aspect-square max-w-md mx-auto" style={{ maxWidth: "420px" }}>
            {/* Floating cards animation */}
            <div className="absolute inset-0" aria-hidden="true">
              {[1, 2, 3, 4].map((i) => (
                <AnimatedCard
                  key={i}
                  variant="scale"
                  delay={0.5 + i * 0.15}
                  scrollTrigger={false}
                  hover="lift"
                  className={`absolute ${[
                    "top-4 left-4",
                    "top-4 right-4",
                    "bottom-4 left-4",
                    "bottom-4 right-4",
                  ][i - 1]} w-48`}
                >
                  <div className="p-4 space-y-2">
                    <div className="h-3 w-1/2 bg-primary-100 rounded" />
                    <div className="h-4 w-3/4 bg-neutral-200 rounded" />
                    <div className="h-3 w-full bg-neutral-100 rounded" />
                    <div className="h-6 w-1/2 bg-primary-500 rounded" />
                  </div>
                </AnimatedCard>
              ))}
            </div>
            
            {/* Central badge */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-48 h-48 rounded-2xl bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center shadow-2xl">
                <ShieldCheck className="h-16 w-16 text-white" aria-hidden />
                <div className="absolute inset-0 rounded-2xl border border-white/20" />
                <div className="absolute inset-[4px] rounded-2xl border border-white/10" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function LiveStats() {
  const { data: categories } = useCategories();
  const { data: inventory } = useAssets({ limit: 100 });

  const totalListings = categories?.categories.reduce((sum, c) => sum + c.count, 0) ?? 0;
  const sellers = new Set(inventory?.items.map((a) => a.sellerId) ?? []).size;
  const median = (() => {
    const prices = (inventory?.items ?? []).map((a) => Number(a.askingPrice)).sort((a, b) => a - b);
    if (!prices.length) return null;
    const mid = Math.floor(prices.length / 2);
    return prices.length % 2 ? prices[mid] : (prices[mid - 1] + prices[mid]) / 2;
  })();

  const stats = [
    { 
      label: "Published listings", 
      value: totalListings,
      suffix: "+",
      icon: <Globe className="h-5 w-5" />,
      description: "Active across all categories"
    },
    { 
      label: "Active sellers", 
      value: sellers, 
      suffix: "+",
      icon: <Users className="h-5 w-5" />,
      description: "Verified and transacting"
    },
    { 
      label: "Median asking price", 
      value: median ?? 0, 
      prefix: "$",
      icon: <BarChart2 className="h-5 w-5" />,
      description: "Across all asset types"
    },
    { 
      label: "Asset categories", 
      value: categories?.categories.length ?? 0,
      icon: <Zap className="h-5 w-5" />,
      description: "Curated and vetted"
    },
  ];

  // Scroll-triggered counter animation
  useAnimation((_ctx) => {
    if (prefersReducedMotion()) return;

    gsap.fromTo(
      ".stat-tile",
      { opacity: 0, y: 30 },
      {
        opacity: 1,
        y: 0,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.1,
        scrollTrigger: {
          trigger: ".stats-section",
          start: "top 80%",
        },
      }
    );
  }, []);

  return (
    <section className="stats-section bg-neutral-50 border-y border-neutral-200 section">
      <h1>Assetora Stats</h1>
      <div className="container">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <AnimatedStatTile
              key={stat.label}
              value={stat.value}
              label={stat.label}
              prefix={stat.prefix}
              suffix={stat.suffix}
              icon={stat.icon}
              description={stat.description}
              delay={i * 0.1}
              className="stat-tile"
            />
          ))}
        </div>
        <p className="mt-8 text-center text-sm text-neutral-500">
          Figures are calculated from currently published listings and refresh as inventory changes.
        </p>
      </div>
    </section>
  );
}

function TrustPillars() {
  return (
    <section className="section bg-white">
      <div className="container">
        <SectionHeading
          title={getBrandName() + " is different"}
          description="Four pillars that make every transaction verifiable, protected, and fair."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {TRUST_PILLARS.map((pillar, i) => (
            <AnimatedCard
              key={pillar.title}
              variant="fade-up"
              delay={i * 0.1}
              hover="glow"
              className="p-6 h-full"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 p-3 bg-primary-50 rounded-xl text-primary-600">
                  {pillar.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-ink">{pillar.title}</h3>
                  <p className="mt-1.5 text-sm text-neutral-600 leading-relaxed text-wrap-pretty">{pillar.description}</p>
                </div>
              </div>
            </AnimatedCard>
          ))}
        </div>
      </div>
    </section>
  );
}

function CategoryRail() {
  const { data, isPending, isError, refetch } = useCategories();

  return (
    <section className="section bg-neutral-50">
      <div className="container">
        <SectionHeading
          title="Browse assets by category"
          description="Counts reflect live published listings, not a marketing figure."
          action={
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 text-sm font-semibold text-primary-700 hover:text-primary-800 transition-colors"
            >
              View all listings
              <ArrowRight className="h-4 w-4 transition-transform hover:translate-x-1" aria-hidden />
            </Link>
          }
        />

        {isPending && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from({ length: 10 }, (_, i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-neutral-200" />
            ))}
          </div>
        )}
        {isError && <ErrorState message="Categories could not be loaded." onRetry={() => void refetch()} />}

        {data && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {data.categories.map((category, i) => (
              <Link
                key={category.id}
                to={`/marketplace?category=${category.slug}`}
                className="group p-5 text-center block"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="group-hover:-translate-y-1 transition-transform duration-300 ease-out h-full flex flex-col items-center">
                  <div className="mb-3 p-3 bg-white rounded-xl border border-neutral-200 group-hover:border-primary-200 group-hover:shadow-md transition-all">
                    <span className="text-2xl font-display font-bold text-primary-600">
                      {category.name.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                  <p className="font-semibold text-ink group-hover:text-primary-700 transition-colors">
                    {category.name}
                  </p>
                  <p className="mt-1 text-sm font-medium text-neutral-600">
                    {category.count} listing{category.count === 1 ? "" : "s"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function ListingRails() {
  const featured = useAssets({ sort: "featured", limit: 6, verifiedOnly: true });
  const recent = useAssets({ sort: "newest", limit: 6 });

  return (
    <section className="section bg-white">
      <div className="container space-y-16 lg:space-y-20">
        <div>
          <SectionHeading
            title="Verified assets ready for due diligence"
            action={
              <LinkButton to="/marketplace?verified=true" variant="outline" size="sm">
                See verified listings
              </LinkButton>
            }
          />
          {featured.isPending && <SkeletonGrid count={3} />}
          {featured.isError && (
            <ErrorState message="Featured listings could not be loaded." onRetry={() => void featured.refetch()} />
          )}
          {featured.data && featured.data.items.length > 0 && (
            <StaggeredCards columns={3} stagger={0.1}>
              {featured.data.items.map((asset) => (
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
                  delay={0}
                />
              ))}
            </StaggeredCards>
          )}
        </div>

        <div>
          <SectionHeading
            title="Recently published"
            action={
              <LinkButton to="/marketplace?sort=newest" variant="outline" size="sm">
                Browse newest
              </LinkButton>
            }
          />
          {recent.isPending && <SkeletonGrid count={3} />}
          {recent.data && recent.data.items.length > 0 && (
            <StaggeredCards columns={3} stagger={0.1}>
              {recent.data.items.map((asset) => (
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
                  delay={0}
                />
              ))}
            </StaggeredCards>
          )}
        </div>
      </div>
    </section>
  );
}

function ProcessSection() {
  return (
    <section className="section bg-neutral-50">
      <div className="container">
        <SectionHeading
          title="Four stages, documented end to end"
          description="Each stage changes the transaction status, so both parties always know what has happened and what is outstanding."
        />
        <div className="relative">
          {/* Connecting line */}
          <div className="hidden lg:block absolute left-1/2 top-10 bottom-10 w-0.5 bg-gradient-to-b from-primary-200 via-primary-400 to-primary-200 -translate-x-1/2" />
          
          <div className="grid gap-8 lg:grid-cols-2 lg:grid-cols-4 relative z-10">
            {STEPS.map((step, index) => (
              <AnimatedCard
                key={step.title}
                variant="fade-up"
                delay={index * 0.1}
                hover="glow"
                className="relative p-6 lg:p-8"
              >
                <div className="relative flex items-start gap-4">
                  {/* Number badge */}
                  <div className="relative flex-shrink-0">
                    <span className="relative z-10 inline-flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white font-display font-bold text-xl">
                      {step.number}
                    </span>
                    {/* Pulse ring */}
                    <div className="absolute inset-0 rounded-full bg-primary/20 animate-pulse" aria-hidden />
                  </div>
                  
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-ink">{step.title}</h3>
                    <p className="mt-2 text-sm text-neutral-600 leading-relaxed text-wrap-pretty">{step.description}</p>
                  </div>
                </div>
              </AnimatedCard>
            ))}
          </div>
        </div>
        <div className="mt-10 text-center">
          <LinkButton to="/how-it-works" variant="outline" size="lg">
            Read the full process
            <ArrowRight className="h-5 w-5" aria-hidden />
          </LinkButton>
        </div>
      </div>
    </section>
  );
}

function FaqSection() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="section bg-white">
      <div className="container max-w-3xl">
        <SectionHeading title="What members ask before they commit" />
        <div className="divide-y divide-neutral-200 rounded-xl border border-neutral-200 overflow-hidden">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = open === index;
            return (
              <div key={item.question} className="bg-white">
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-neutral-50"
                >
                  <span className="text-base font-medium text-ink pr-4">{item.question}</span>
                  <ChevronDown
                    className={`flex-shrink-0 h-5 w-5 text-neutral-400 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-6 animate-in fade-in slide-in-from-top-2 duration-300">
                    <p className="text-base leading-relaxed text-neutral-600 text-wrap-pretty max-w-[65ch]">{item.answer}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="section relative overflow-hidden isolate">
      <div className="absolute inset-0 -z-10 bg-primary" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-gradient-to-r from-accent-500/20 to-transparent rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-gradient-to-tr from-primary-700/30 to-transparent rounded-full blur-3xl" />
      </div>
      
      <div className="container relative">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-xl text-center lg:text-left">
            <h2 className="font-display font-bold text-white tracking-tight text-3xl sm:text-4xl lg:text-5xl">
              Selling a business you built?
            </h2>
            <p className="mt-4 text-lg text-primary-100 leading-relaxed text-wrap-pretty">
              List on {getBrandName()} and reach buyers who already trust the paperwork. You set the
              price; we handle verification, the payment trail and the handover record.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-end w-full lg:w-auto">
            <LinkButton
              to="/auth/register?role=seller"
              variant="secondary"
              size="lg"
              className="bg-white text-primary-700 hover:bg-neutral-100 border border-white/20 w-full sm:w-auto"
            >
              <TrendingUp className="h-5 w-5" aria-hidden />
              Start selling
            </LinkButton>
            <LinkButton
              to="/how-it-works"
              variant="ghost"
              size="lg"
              className="border border-white/30 text-white hover:bg-white/10 w-full sm:w-auto"
            >
              How it works
            </LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": getBrandName(),
    "url": window.location.origin,
    "logo": `${window.location.origin}/logo.png`,
    "description": getBrandTagline(),
    "sameAs": [
      "https://twitter.com/assetora",
      "https://linkedin.com/company/assetora"
    ]
  };

  return (
    <PageSEO title="Verified Digital Asset Marketplace">
      <JsonLd data={orgSchema} />
      <Hero />
      <LiveStats />
      <TrustPillars />
      <CategoryRail />
      <ListingRails />
      <ProcessSection />
      <FaqSection />
      <ClosingCta />
    </PageSEO>
  );
}
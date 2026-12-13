import { Link } from "react-router-dom";
import { Bookmark, TrendingUp, MapPin } from "lucide-react";
import type { Asset } from "../../types";
import { formatMoney } from "../../utils/format";
import Badge, { EligibilityBadge, VerificationBadge, EscrowBadge } from "./Badge";

type ListingCardProps = {
  asset: Asset;
  /** When the card is rendered in a saved-lists context, show the bookmark state. */
  saved?: boolean;
  /** Called when the bookmark affordance is pressed. */
  onToggleSave?: (saved: boolean) => void;
};

/**
 * The marketplace listing card used by the home page, search results, saved
 * listings and related-asset rails. It renders only fields the API guarantees,
 * with graceful fallbacks for the optional metrics.
 */
export default function ListingCard({ asset, saved, onToggleSave }: ListingCardProps) {
  const cover = asset.images?.[0];
  const revenue = asset.monthlyRevenue ? Number(asset.monthlyRevenue) : null;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-card border border-line bg-white shadow-sm transition hover:border-primary-200 hover:shadow-md">
      <Link to={`/asset/${asset.slug}`} className="flex h-full flex-col">
        <div className="relative h-40 shrink-0 overflow-hidden bg-gradient-to-br from-primary-50 to-slate-100">
          {cover ? (
            <img
              src={cover.url}
              alt={cover.altText ?? asset.title}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="grid h-full w-full place-items-center" aria-hidden>
              <span className="text-3xl font-semibold tracking-tight text-primary-700">
                {asset.category?.name?.slice(0, 2).toUpperCase() ?? "DA"}
              </span>
            </div>
          )}
          <div className="absolute left-3 top-3">
            <EligibilityBadge status={asset.eligibilityStatus} />
          </div>
          {onToggleSave && (
            <button
              type="button"
              aria-label={saved ? "Remove from saved listings" : "Save listing"}
              aria-pressed={saved}
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onToggleSave(!saved);
              }}
              className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-ink shadow-sm ring-1 ring-line backdrop-blur transition hover:bg-white"
            >
              <Bookmark className={`h-4 w-4 ${saved ? "fill-current text-primary-600" : "text-muted"}`} aria-hidden />
            </button>
          )}
        </div>

        <div className="flex flex-1 flex-col p-5">
          {asset.category?.name && (
            <p className="text-xs font-medium uppercase tracking-wide text-muted">
              {asset.category.name}
            </p>
          )}
          <h3 className="mt-1.5 line-clamp-2 text-base font-semibold text-ink group-hover:text-primary-700">
            {asset.title}
          </h3>
          <p className="mt-2 line-clamp-2 text-sm text-slate-600 text-wrap-pretty">
            {asset.shortDescription}
          </p>

          <dl className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
            {revenue !== null && revenue > 0 && (
              <div className="flex items-center gap-1">
                <dt className="sr-only">Monthly revenue</dt>
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-success/10 text-success">
                  <TrendingUp className="h-3.5 w-3.5" aria-hidden />
                </span>
                <dd>{formatMoney(revenue, asset.currency)} / mo</dd>
              </div>
            )}
            {asset.yearsOperating != null && (
              <div className="flex items-center gap-1">
                <dt className="sr-only">Age</dt>
                <dd>{asset.yearsOperating} yr{asset.yearsOperating === 1 ? "" : "s"} old</dd>
              </div>
            )}
            {asset.location && (
              <div className="flex items-center gap-1">
                <dt className="sr-only">Location</dt>
                <MapPin className="h-3.5 w-3.5" aria-hidden />
                <dd>{asset.location}</dd>
              </div>
            )}
          </dl>

          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <EscrowBadge />
            {asset.transferable && <Badge tone="neutral">Transferable</Badge>}
          </div>

          <div className="mt-auto flex items-end justify-between gap-3 pt-4">
            <div>
              <p className="font-mono text-base font-semibold text-ink tabular-nums">
                {formatMoney(asset.askingPrice, asset.currency)}
              </p>
              {asset.priceNegotiable && (
                <p className="text-xs text-slate-600">Offers considered</p>
              )}
            </div>
            {asset.seller?.verified && (
              <VerificationBadge status="verified" />
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}

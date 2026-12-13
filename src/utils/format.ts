/**
 * Presentation helpers shared across the marketplace pages.
 *
 * Prices arrive from the API as decimal strings (Prisma `Decimal`), so every
 * formatter accepts `string | number` and never assumes a bare number.
 */

const currencyFormatter = (currency: string, opts: Intl.NumberFormatOptions = {}) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
    ...opts,
  });

/** "$45,000" — no decimals by default, listings quote whole amounts. */
export function formatMoney(value: string | number | null | undefined, currency = "USD"): string {
  const amount = toNumber(value);
  if (amount === null) return "—";
  try {
    return currencyFormatter(currency).format(amount);
  } catch {
    // Unknown ISO code — fall back to a plain grouped number.
    return new Intl.NumberFormat("en-US").format(amount);
  }
}

/** Same as formatMoney but keeps cents, for commission and payout lines. */
export function formatMoneyExact(value: string | number | null | undefined, currency = "USD"): string {
  const amount = toNumber(value);
  if (amount === null) return "—";
  try {
    return currencyFormatter(currency, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount);
  } catch {
    return new Intl.NumberFormat("en-US", { minimumFractionDigits: 2 }).format(amount);
  }
}

/** Compact form for stat tiles: "$1.2M", "48k". */
export function formatCompact(value: string | number | null | undefined, currency?: string): string {
  const amount = toNumber(value);
  if (amount === null) return "—";
  const formatted = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
  return currency ? `${currency === "USD" ? "$" : ""}${formatted}` : formatted;
}

/** "6%" from a stored rate of "0.0600". */
export function formatPercent(value: string | number | null | undefined): string {
  const amount = toNumber(value);
  if (amount === null) return "—";
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(amount * 100)}%`;
}

function toNumber(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") return null;
  const amount = typeof value === "number" ? value : Number(value);
  return Number.isFinite(amount) ? amount : null;
}

export function formatDate(value: string | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return "—";
  return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

export function formatDateTime(value: string | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** "3 days ago" / "in 2 hours" — used on listings, activity feeds and messages. */
export function formatRelativeTime(value: string | Date | null | undefined): string {
  const date = toDate(value);
  if (!date) return "—";

  const divisorMs = 1000;
  const elapsed = (date.getTime() - Date.now()) / divisorMs;
  const units: Array<[Intl.RelativeTimeFormatUnit, number]> = [
    ["year", 31_536_000],
    ["month", 2_592_000],
    ["week", 604_800],
    ["day", 86_400],
    ["hour", 3_600],
    ["minute", 60],
  ];

  const rtf = new Intl.RelativeTimeFormat("en-US", { numeric: "auto" });
  for (const [unit, seconds] of units) {
    if (Math.abs(elapsed) >= seconds) {
      return rtf.format(Math.round(elapsed / seconds), unit);
    }
  }
  return "just now";
}

function toDate(value: string | Date | null | undefined): Date | null {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** "Jules Whitfield" or falls back to the email local-part. */
export function formatDisplayName(
  profile?: { firstName?: string | null; lastName?: string | null; businessName?: string | null } | null,
  fallback = "Assetora member",
): string {
  const first = profile?.firstName?.trim();
  const last = profile?.lastName?.trim();
  const full = [first, last].filter(Boolean).join(" ");
  return full || profile?.businessName?.trim() || fallback;
}

/** Mask an email in admin tables so support staff can eyeball without leaking. */
export function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  const head = local.slice(0, Math.min(2, local.length));
  return `${head}${"•".repeat(Math.max(1, local.length - head.length))}@${domain}`;
}

/** URL-safe slug used to build listing links from form input. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

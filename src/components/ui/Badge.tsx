import type { ReactNode } from "react";
import { ShieldCheck, ShieldAlert, ShieldX, Clock, Check, X } from "lucide-react";
import type { AssetStatus, EligibilityStatus, TransactionStatus, VerificationStatus } from "../../types";

type Tone = "success" | "warning" | "danger" | "info" | "neutral";

const TONES: Record<Tone, string> = {
  success: "bg-green-50 text-green-700 ring-green-600/20",
  warning: "bg-amber-50 text-amber-800 ring-amber-600/20",
  danger: "bg-red-50 text-red-700 ring-red-600/20",
  info: "bg-primary-50 text-primary-700 ring-primary-500/20",
  neutral: "bg-slate-100 text-slate-700 ring-slate-500/20",
};

export default function Badge({
  tone = "neutral",
  children,
  icon,
  className = "",
}: {
  tone?: Tone;
  children: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 font-mono text-xs font-semibold uppercase tracking-[-0.02em] ring-1 ring-inset ${TONES[tone]} ${className}`}
    >
      {icon}
      {children}
    </span>
  );
}

/** Escrow trust signal — teal pill surfaced on every public listing card. */
export function EscrowBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md bg-escrow px-2 py-0.5 font-mono text-xs font-semibold uppercase tracking-[-0.02em] text-on-escrow ring-1 ring-inset ring-on-escrow/10 ${className}`}
    >
      <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
      Escrow protected
    </span>
  );
}

/* --------------------------------------------------------------------------
 * Domain-aware badges — keep status vocabulary consistent across every page.
 * ----------------------------------------------------------------------- */

const ELIGIBILITY: Record<EligibilityStatus, { tone: Tone; label: string; icon: ReactNode }> = {
  eligible: { tone: "success", label: "Verified", icon: <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> },
  restricted: { tone: "warning", label: "Restricted", icon: <ShieldAlert className="h-3.5 w-3.5" aria-hidden /> },
  ineligible: { tone: "danger", label: "Not eligible", icon: <ShieldX className="h-3.5 w-3.5" aria-hidden /> },
};

export function EligibilityBadge({ status }: { status: EligibilityStatus | null }) {
  if (!status) return <Badge tone="neutral">Pending review</Badge>;
  const cfg = ELIGIBILITY[status];
  return <Badge tone={cfg.tone} icon={cfg.icon}>{cfg.label}</Badge>;
}

const ASSET_STATUS: Record<AssetStatus, { tone: Tone; label: string }> = {
  draft: { tone: "neutral", label: "Draft" },
  submitted: { tone: "info", label: "Submitted" },
  under_review: { tone: "warning", label: "Under review" },
  approved: { tone: "success", label: "Approved" },
  published: { tone: "success", label: "Published" },
  sold: { tone: "neutral", label: "Sold" },
  suspended: { tone: "danger", label: "Suspended" },
};

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  const cfg = ASSET_STATUS[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

const TXN_STATUS: Record<TransactionStatus, { tone: Tone; label: string }> = {
  purchase_requested: { tone: "info", label: "Request sent" },
  seller_accepted: { tone: "info", label: "Accepted by seller" },
  awaiting_payment: { tone: "warning", label: "Awaiting payment" },
  payment_confirmed: { tone: "info", label: "Payment confirmed" },
  transfer_in_progress: { tone: "warning", label: "Transfer in progress" },
  awaiting_buyer_verification: { tone: "warning", label: "Confirm receipt" },
  completed: { tone: "success", label: "Completed" },
  disputed: { tone: "danger", label: "Disputed" },
  cancelled: { tone: "neutral", label: "Cancelled" },
  refund_pending: { tone: "warning", label: "Refund pending" },
  refunded: { tone: "neutral", label: "Refunded" },
};

/** Ordered journey used by the transaction progress tracker. */
export const TRANSACTION_JOURNEY: TransactionStatus[] = [
  "purchase_requested",
  "awaiting_payment",
  "payment_confirmed",
  "transfer_in_progress",
  "awaiting_buyer_verification",
  "completed",
];

export function TransactionStatusBadge({ status }: { status: TransactionStatus }) {
  const cfg = TXN_STATUS[status];
  const icon =
    status === "completed" ? <Check className="h-3.5 w-3.5" aria-hidden />
      : status === "cancelled" || status === "disputed" ? <X className="h-3.5 w-3.5" aria-hidden />
        : status === "transfer_in_progress" || status === "awaiting_payment" ? <Clock className="h-3.5 w-3.5" aria-hidden />
          : undefined;
  return <Badge tone={cfg.tone} icon={icon}>{cfg.label}</Badge>;
}

const VERIFICATION_STATUS: Record<VerificationStatus, { tone: Tone; label: string }> = {
  pending: { tone: "warning", label: "Pending" },
  verified: { tone: "success", label: "Verified" },
  rejected: { tone: "danger", label: "Rejected" },
  expired: { tone: "neutral", label: "Expired" },
};

export function VerificationBadge({ status }: { status: VerificationStatus }) {
  const cfg = VERIFICATION_STATUS[status];
  return <Badge tone={cfg.tone}>{cfg.label}</Badge>;
}

import type { LucideIcon } from "lucide-react";
import { TrendingDown, TrendingUp } from "lucide-react";

/**
 * Dashboard metric tile. `hint` carries the definition of the number so staff
 * and members read the same figure the same way.
 */
export default function StatTile({
  label,
  value,
  icon: Icon,
  hint,
  trend,
  tone = "default",
}: {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  hint?: string;
  /** Signed change since the previous period, rendered with an arrow. */
  trend?: number;
  tone?: "default" | "warning" | "danger" | "success";
}) {
  const accent = {
    default: "bg-primary-50 text-primary-700",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-red-50 text-red-700",
    success: "bg-green-50 text-green-700",
  }[tone];

  return (
    <div className="rounded-card border border-line bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        {Icon && (
          <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${accent}`}>
            <Icon className="h-4 w-4" aria-hidden />
          </span>
        )}
      </div>

      <p className="mt-2 text-2xl font-bold tracking-tight text-ink tabular-nums">{value}</p>

      <div className="mt-1 flex items-center gap-2">
        {trend !== undefined && trend !== 0 && (
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-medium ${
              trend > 0 ? "text-success" : "text-danger"
            }`}
          >
            {trend > 0 ? (
              <TrendingUp className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" aria-hidden />
            )}
            {Math.abs(trend)}%
          </span>
        )}
        {hint && <p className="text-xs text-muted">{hint}</p>}
      </div>
    </div>
  );
}

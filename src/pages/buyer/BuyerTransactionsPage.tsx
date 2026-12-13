import { Card, CardBody, CardHeader, CardTitle } from "../../components/ui/Card";
import { Link } from "react-router-dom";
import { TransactionStatusBadge } from "../../components/ui/Badge";
import { LinkButton } from "../../components/ui/Button";
import { EmptyState, ErrorState, Spinner } from "../../components/ui/States";
import { useAuth } from "../../context/auth-context";
import { useTransactions } from "../../hooks/queries";
import { formatDate, formatMoney } from "../../utils/format";
import type { Transaction } from "../../types";

export default function BuyerTransactionsPage() {
  const { user } = useAuth();
  const { data, isPending, isError, refetch } = useTransactions(!!user);

  const transactions: Transaction[] = data?.transactions ?? [];
  const active = transactions.filter(
    (t) => t.transactionStatus !== "completed" && t.transactionStatus !== "cancelled" && t.transactionStatus !== "refunded",
  );
  const closed = transactions.filter((t) => !active.includes(t));

  const renderRows = (rows: Transaction[]) =>
    rows.length === 0 ? (
      <EmptyState title="Nothing here yet" message="Transactions will appear in this list as they progress." />
    ) : (
      <div className="divide-y divide-line">
        {rows.map((tx) => (
          <Link
            key={tx.id}
            to={`/buyer/transactions/${tx.id}`}
            className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0 hover:bg-slate-50/60 rounded-lg px-2 -mx-2 transition"
          >
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-ink">#{tx.id}</span>
              <TransactionStatusBadge status={tx.transactionStatus} />
            </div>
            <div className="flex items-center gap-4 text-xs text-muted">
              <span>{formatDate(tx.createdAt)}</span>
              <span className="text-sm font-semibold text-ink">{formatMoney(tx.agreedPrice)}</span>
            </div>
          </Link>
        ))}
      </div>
    );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Transaction History</h1>
          <p className="mt-1 text-sm text-muted">Your active and completed purchases, from offer to handover.</p>
        </div>
        <LinkButton to="/buyer" variant="outline" size="sm">
          Back to dashboard
        </LinkButton>
      </div>

      {isPending ? (
        <Card>
          <CardBody>
            <Spinner label="Loading your transactions…" />
          </CardBody>
        </Card>
      ) : isError ? (
        <ErrorState message="Could not load your transaction history." onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>In Progress ({active.length})</CardTitle>
            </CardHeader>
            <CardBody>{renderRows(active)}</CardBody>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Completed &amp; Closed ({closed.length})</CardTitle>
            </CardHeader>
            <CardBody>{renderRows(closed)}</CardBody>
          </Card>
        </div>
      )}
    </div>
  );
}

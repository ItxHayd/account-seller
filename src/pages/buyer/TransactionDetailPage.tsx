import { useParams } from "react-router-dom";
import { Card, CardBody, CardHeader, CardTitle } from "../../components/ui/Card";
import { LinkButton } from "../../components/ui/Button";
import { TransactionStatusBadge } from "../../components/ui/Badge";
import { ErrorState, Spinner } from "../../components/ui/States";
import { useTransaction } from "../../hooks/queries";
import { formatDate, formatMoney } from "../../utils/format";

export default function TransactionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: tx, isPending, isError } = useTransaction(id);

  if (isPending) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Spinner label="Loading transaction details…" />
      </div>
    );
  }

  if (isError || !tx) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState
          title="Transaction not found"
          message="We couldn't find a transaction with that ID, or you don't have permission to view it."
        />
        <div className="mt-6 flex justify-center">
          <LinkButton to="/buyer/transactions" variant="outline">
            Back to transactions
          </LinkButton>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Transaction #{tx.id}</h1>
          <p className="mt-1 text-sm text-muted">Started on {formatDate(tx.createdAt)}</p>
        </div>
        <LinkButton to="/buyer/transactions" variant="outline" size="sm">
          Back
        </LinkButton>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Overview</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            <div className="flex items-center justify-between py-1 border-b border-line last:border-0">
              <span className="text-sm text-muted">Status</span>
              <TransactionStatusBadge status={tx.transactionStatus} />
            </div>
            <div className="flex items-center justify-between py-1 border-b border-line last:border-0">
              <span className="text-sm text-muted">Amount</span>
              <span className="text-sm font-semibold text-ink">{formatMoney(tx.agreedPrice)}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-line last:border-0">
              <span className="text-sm text-muted">Buyer ID</span>
              <span className="text-sm font-medium text-ink">{tx.buyerId}</span>
            </div>
            <div className="flex items-center justify-between py-1 border-b border-line last:border-0">
              <span className="text-sm text-muted">Seller ID</span>
              <span className="text-sm font-medium text-ink">{tx.sellerId}</span>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Transfer Information</CardTitle>
          </CardHeader>
          <CardBody className="space-y-4">
            <p className="text-sm text-slate-600">
              {tx.transferInitiated
                ? "The seller has initiated the asset transfer process."
                : "Awaiting seller to initiate asset transfer."}
            </p>
            <div className="flex items-center gap-4">
               <div className={`h-2.5 w-2.5 rounded-full ${tx.transferInitiated ? 'bg-success' : 'bg-slate-200'}`} />
               <span className="text-sm font-medium">Initiated</span>
               <span className="text-xs text-muted">—</span>
               <div className={`h-2.5 w-2.5 rounded-full ${tx.transferCompleted ? 'bg-success' : 'bg-slate-200'}`} />
               <span className="text-sm font-medium">Completed</span>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

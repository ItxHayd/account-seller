import { Bookmark, ShoppingBag, Clock, CheckCircle2 } from "lucide-react";
import StatTile from "../../components/ui/StatTile";
import ListingCard from "../../components/ui/ListingCard";
import { Card, CardBody, CardHeader, CardTitle } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import { LinkButton } from "../../components/ui/Button";
import { EmptyState, ErrorState, Spinner } from "../../components/ui/States";
import { useAuth } from "../../context/auth-context";
import { useSavedListings, useTransactions } from "../../hooks/queries";
import { formatDate, formatMoney } from "../../utils/format";

export default function BuyerDashboardPage() {
  const { user } = useAuth();
  const { data: savedData, isLoading: savedLoading, isError: savedError } = useSavedListings(!!user);
  const { data: txData, isLoading: txLoading, isError: txError } = useTransactions(!!user);

  const transactions = txData?.transactions ?? [];
  const savedListings = savedData?.items ?? [];

  const activeTx = transactions.filter((t) => t.transactionStatus !== "completed" && t.transactionStatus !== "cancelled");
  const completedTx = transactions.filter((t) => t.transactionStatus === "completed");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Buyer Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Track your saved listings, purchase offers, and active escrow transactions.
          </p>
        </div>
        <div className="flex gap-3">
          <LinkButton to="/marketplace" variant="outline" size="sm">
            Browse Marketplace
          </LinkButton>
          <LinkButton to="/buyer/transactions" variant="primary" size="sm">
            All Transactions
          </LinkButton>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Saved Listings"
          value={savedListings.length}
          icon={Bookmark}
          hint="Assets on your watchlist"
        />
        <StatTile
          label="Active Deals"
          value={activeTx.length}
          icon={Clock}
          tone={activeTx.length > 0 ? "warning" : "default"}
          hint="In escrow or verification"
        />
        <StatTile
          label="Completed Purchases"
          value={completedTx.length}
          icon={CheckCircle2}
          tone="success"
          hint="Successfully transferred"
        />
        <StatTile
          label="Total Transactions"
          value={transactions.length}
          icon={ShoppingBag}
          hint="Lifetime activity"
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Saved Listings */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Saved Assets</CardTitle>
              <LinkButton to="/buyer/saved" variant="ghost" size="sm">
                View all ({savedListings.length})
              </LinkButton>
            </CardHeader>
            <CardBody>
              {savedLoading ? (
                <Spinner label="Loading saved listings…" />
              ) : savedError ? (
                <ErrorState message="Could not load your saved listings." />
              ) : savedListings.length === 0 ? (
                <EmptyState
                  title="No saved listings"
                  message="Bookmark assets while browsing the marketplace to compare them here."
                  action={
                    <LinkButton to="/marketplace" variant="outline" size="sm">
                      Explore marketplace
                    </LinkButton>
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {savedListings.slice(0, 4).map((asset) => (
                    <ListingCard key={asset.id} asset={asset} />
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <LinkButton to="/buyer/transactions" variant="ghost" size="sm">
                View all
              </LinkButton>
            </CardHeader>
            <CardBody>
              {txLoading ? (
                <Spinner label="Loading transactions…" />
              ) : txError ? (
                <ErrorState message="Could not load transaction activity." />
              ) : transactions.length === 0 ? (
                <EmptyState
                  title="No transactions yet"
                  message="When you request to purchase or make an offer on an asset, details will appear here."
                />
              ) : (
                <div className="divide-y divide-line">
                  {transactions.slice(0, 5).map((tx) => (
                    <div key={tx.id} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-ink text-sm">Transaction #{tx.id}</span>
                        <Badge
                          tone={
                            tx.transactionStatus === "completed"
                              ? "success"
                              : tx.transactionStatus === "disputed" || tx.transactionStatus === "cancelled"
                              ? "danger"
                              : "warning"
                          }
                        >
                          {tx.transactionStatus.replace(/_/g, " ")}
                        </Badge>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-xs text-muted">
                        <span>{formatDate(tx.createdAt)}</span>
                        <span className="font-semibold text-ink">{formatMoney(tx.agreedPrice)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}

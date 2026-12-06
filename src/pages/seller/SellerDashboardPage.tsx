import { useAuth } from "../../context/auth-context";
import { useMyListings, useTransactions } from "../../hooks/queries";
import ListingCard from "../../components/ui/ListingCard";
import { ErrorState, Spinner } from "../../components/ui/States";
import { LinkButton } from "../../components/ui/Button";

/**
 * Seller dashboard - shows their own listings and transaction history.
 * In production, this would be populated with real data from the backend.
 */
export default function SellerDashboardPage() {
  const { user } = useAuth();
  const { data: myListings, isPending, isError } = useMyListings(!!user);
  const { data: myTransactions, isPending: txLoading, isError: txError } = useTransactions(!!user);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="mb-6 flex gap-4">
        <LinkButton to="/seller/listings" variant="outline">
          View my listings
        </LinkButton>
        <LinkButton to="/seller/transactions" variant="outline">
          View my transactions
        </LinkButton>
      </div>

      {isError && <ErrorState title="Dashboard could not be loaded" message="Try refreshing or contact support." />}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="md:col-span-2 lg:col-span-2">
          <h2 className="text-xl font-semibold text-ink">My Listings</h2>
          {isPending && <Spinner label="Loading listings…" />}
          {isError && <ErrorState message="Listing data unavailable." />}
          {myListings?.items.length && (
            <div className="space-y-3">
              {myListings.items.map((listing) => listing.asset && (
                <ListingCard key={listing.asset.id} asset={listing.asset} />
              ))}
            </div>
          )}
        </div>

        <div className="md:col-span-2 lg:col-span-2">
          <h2 className="text-xl font-semibold text-ink">Recent Transactions</h2>
          {txLoading && <Spinner label="Loading transactions…" />}
          {txError && <ErrorState message="Transaction data unavailable." />}
          {myTransactions?.transactions.length && (
            <div className="space-y-3">
              {myTransactions.transactions.map((tx) => (
                <div key={tx.id} className="rounded-card border border-line bg-white p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-ink">Transaction {tx.id}</p>
                      <p className="text-xs text-slate-600">Status: {tx.transactionStatus}</p>
                    </div>
                    <span className="text-sm font-medium text-blue-600">{tx.agreedPrice}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
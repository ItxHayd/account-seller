import { Card, CardBody, CardHeader, CardTitle } from "../../components/ui/Card";
import { LinkButton } from "../../components/ui/Button";
import { AssetStatusBadge } from "../../components/ui/Badge";
import { EmptyState, ErrorState, Spinner } from "../../components/ui/States";
import { useAuth } from "../../context/auth-context";
import { useMyListings } from "../../hooks/queries";
import { formatMoney } from "../../utils/format";

export default function SellerListingsPage() {
  const { user } = useAuth();
  const { data, isPending, isError, refetch } = useMyListings(!!user);

  const listings = data?.items ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">My Listings</h1>
          <p className="mt-1 text-sm text-muted">Manage your active, pending, and sold digital assets.</p>
        </div>
        <LinkButton to="/seller/listings/new" variant="primary" size="sm">
          New Listing
        </LinkButton>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Listings ({listings.length})</CardTitle>
        </CardHeader>
        <CardBody>
          {isPending ? (
            <Spinner label="Loading your listings…" />
          ) : isError ? (
            <ErrorState message="Could not load your listings." onRetry={() => void refetch()} />
          ) : listings.length === 0 ? (
            <EmptyState
              title="No listings yet"
              message="Create your first listing to start receiving buyer enquiries."
              action={
                <LinkButton to="/seller/listings/new" variant="outline">
                  Create your first listing
                </LinkButton>
              }
            />
          ) : (
            <div className="space-y-4">
              {listings.map((listing) => {
                const asset = listing.asset;
                return (
                  <div
                    key={listing.id}
                    className="flex flex-col gap-3 rounded-lg border border-line p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-ink">{asset?.title ?? `Listing #${listing.id}`}</h3>
                        <AssetStatusBadge status={listing.status} />
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        {asset ? `Asking ${formatMoney(asset.askingPrice)}` : "—"}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <LinkButton to={`/asset/${asset?.slug ?? listing.assetId}`} variant="outline" size="sm">
                        View
                      </LinkButton>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

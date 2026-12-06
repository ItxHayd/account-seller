import { Card, CardBody, CardHeader, CardTitle } from "../../components/ui/Card";
import { AssetStatusBadge } from "../../components/ui/Badge";
import Button, { LinkButton } from "../../components/ui/Button";
import { EmptyState, ErrorState, Spinner } from "../../components/ui/States";
import { useAuth } from "../../context/auth-context";
import { useAdminListings, useUpdateListingStatus } from "../../hooks/queries";
import { formatMoney } from "../../utils/format";

export default function AdminListingsPage() {
  const { user } = useAuth();
  const { data, isPending, isError } = useAdminListings(!!user);
  const updateStatus = useUpdateListingStatus();

  const listings = data?.items ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Listing Management</h1>
          <p className="mt-1 text-sm text-muted">Review, approve, or reject asset listings pending compliance.</p>
        </div>
        <LinkButton to="/admin" variant="outline" size="sm">
          Back to dashboard
        </LinkButton>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Review ({listings.length})</CardTitle>
        </CardHeader>
        <CardBody>
          {isPending ? (
            <Spinner label="Loading listings…" />
          ) : isError ? (
            <ErrorState message="Could not load the admin listing queue." />
          ) : listings.length === 0 ? (
            <EmptyState title="Nothing to review" message="All listings have been processed. New submissions will appear here." />
          ) : (
            <div className="space-y-4">
              {listings.map((listing) => {
                const asset = listing.asset;
                const busy = updateStatus.isPending;
                return (
                  <div key={listing.id} className="rounded-lg border border-line p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-ink">{asset?.title ?? `Listing #${listing.id}`}</span>
                          <AssetStatusBadge status={listing.status} />
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          {asset ? `Asking ${formatMoney(asset.askingPrice)} • ` : ""}
                          Category {asset?.category?.name ?? "—"}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={busy}
                          onClick={() => updateStatus.mutate({ id: listing.id, status: "approved" })}
                        >
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={busy}
                          onClick={() => updateStatus.mutate({ id: listing.id, status: "suspended" })}
                        >
                          Reject
                        </Button>
                      </div>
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

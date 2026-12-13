import { Card } from "../../components/ui/Card";
import ListingCard from "../../components/ui/ListingCard";
import { LinkButton } from "../../components/ui/Button";
import { EmptyState, ErrorState, Spinner } from "../../components/ui/States";
import { useAuth } from "../../context/auth-context";
import { useSavedListings, useToggleSavedListing } from "../../hooks/queries";

export default function BuyerSavedPage() {
  const { user } = useAuth();
  const { data, isPending, isError } = useSavedListings(!!user);
  const toggleSaved = useToggleSavedListing();

  const saved = data?.items ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-ink">Saved Listings</h1>
        <p className="mt-1 text-sm text-muted">Assets on your watchlist. Unsave or jump straight back to any of them.</p>
      </div>

      <Card>
        {isPending ? (
          <div className="p-8">
            <Spinner label="Loading your saved listings…" />
          </div>
        ) : isError ? (
          <div className="p-8">
            <ErrorState message="Could not load your saved listings." />
          </div>
        ) : saved.length === 0 ? (
          <div className="p-8">
            <EmptyState
              title="No saved listings yet"
              message="Tap the bookmark on any asset to keep it here for later."
              action={
                <LinkButton to="/marketplace" variant="outline" size="sm">
                  Browse assets
                </LinkButton>
              }
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((asset) => (
              <ListingCard
                key={asset.id}
                asset={asset}
                saved
                onToggleSave={(desired) => toggleSaved.mutate({ assetId: asset.id, saved: desired })}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

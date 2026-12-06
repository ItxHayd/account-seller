import { Shield, FileText, Users, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import StatTile from "../../components/ui/StatTile";
import { Card, CardBody, CardHeader, CardTitle } from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button, { LinkButton } from "../../components/ui/Button";
import { EmptyState, ErrorState, Spinner } from "../../components/ui/States";
import { useAuth } from "../../context/auth-context";
import { useAdminListings, useAuditLogs, useUpdateListingStatus } from "../../hooks/queries";
import { formatDate, formatMoney, formatRelativeTime } from "../../utils/format";

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const { data: listingsData, isLoading: listingsLoading, isError: listingsError } = useAdminListings(!!user);
  const { data: auditData, isLoading: auditLoading } = useAuditLogs(!!user);
  const updateStatusMutation = useUpdateListingStatus();

  const listings = listingsData?.items ?? [];
  const pendingListings = listings.filter((l) => l.status === "submitted" || l.status === "under_review");
  const auditLogs = auditData?.logs ?? [];

  const handleApprove = (id: string) => {
    updateStatusMutation.mutate({ id, status: "approved" });
  };

  const handleReject = (id: string) => {
    updateStatusMutation.mutate({ id, status: "suspended" });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">Admin Console</h1>
            <Badge tone="info">Platform Oversight</Badge>
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Manage listing approvals, seller verifications, claims, and audit activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <LinkButton to="/admin/listings" variant="outline" size="sm">
            All Listings
          </LinkButton>
          <LinkButton to="/admin/users" variant="outline" size="sm">
            User Directory
          </LinkButton>
          <LinkButton to="/admin/claims" variant="outline" size="sm">
            Claims Center
          </LinkButton>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatTile
          label="Pending Review"
          value={pendingListings.length}
          icon={FileText}
          tone={pendingListings.length > 0 ? "warning" : "default"}
          hint="Listings awaiting decision"
        />
        <StatTile
          label="Total Listings"
          value={listings.length}
          icon={Shield}
          hint="Across all statuses"
        />
        <StatTile
          label="Open Claims"
          value={0}
          icon={AlertTriangle}
          tone="default"
          hint="Active buyer disputes"
        />
        <StatTile
          label="Audit Events"
          value={auditLogs.length}
          icon={Users}
          hint="Recorded system logs"
        />
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Pending Listings Review */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Listings Queue ({pendingListings.length})</CardTitle>
              <LinkButton to="/admin/listings" variant="ghost" size="sm">
                View all listings
              </LinkButton>
            </CardHeader>
            <CardBody>
              {listingsLoading ? (
                <Spinner label="Loading verification queue…" />
              ) : listingsError ? (
                <ErrorState message="Failed to load administrative listing queue." />
              ) : pendingListings.length === 0 ? (
                <EmptyState
                  title="Queue is empty"
                  message="There are currently no seller listings waiting for compliance review."
                />
              ) : (
                <div className="space-y-4">
                  {pendingListings.map((listing) => {
                    const asset = listing.asset;
                    const isProcessing = updateStatusMutation.isPending;
                    return (
                      <div
                        key={listing.id}
                        className="rounded-lg border border-line p-4 transition-colors hover:border-slate-300"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold text-ink text-sm sm:text-base">
                                {asset?.title ?? `Listing #${listing.id}`}
                              </h3>
                              <Badge tone="warning">{listing.status.replace(/_/g, " ")}</Badge>
                            </div>
                            <p className="mt-1 text-xs text-slate-600">
                              Asking:{" "}
                              <span className="font-medium text-ink">{formatMoney(asset?.askingPrice)}</span>
                              {" • "}
                              Submitted: {formatDate(listing.createdAt)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="primary"
                              disabled={isProcessing}
                              onClick={() => handleApprove(listing.id)}
                            >
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="danger"
                              disabled={isProcessing}
                              onClick={() => handleReject(listing.id)}
                            >
                              <XCircle className="h-4 w-4 mr-1" />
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

        {/* Audit Log Stream */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Audit Log</CardTitle>
            </CardHeader>
            <CardBody>
              {auditLoading ? (
                <Spinner label="Loading audit trail…" />
              ) : auditLogs.length === 0 ? (
                <EmptyState title="No audit records" message="Audit logs will record platform actions here." />
              ) : (
                <div className="space-y-3 text-xs">
                  {auditLogs.slice(0, 8).map((log) => (
                    <div key={log.id} className="rounded border border-line bg-slate-50 p-2.5">
                      <div className="flex items-center justify-between font-mono font-medium text-ink">
                        <span>{log.action}</span>
                        <span className="text-slate-600 font-sans text-[11px]">
                          {formatRelativeTime(log.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-slate-600 text-[11px]">
                        Entity: {log.entityType} ({log.entityId})
                        {log.actorId && ` by ${log.actorId}`}
                      </p>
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

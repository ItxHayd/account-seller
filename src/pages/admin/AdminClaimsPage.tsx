import { Card, CardBody, CardHeader, CardTitle } from "../../components/ui/Card";
import { LinkButton } from "../../components/ui/Button";
import { EmptyState } from "../../components/ui/States";

export default function AdminClaimsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight text-ink">Claims &amp; Disputes</h1>
        <p className="mt-1 text-sm text-muted">Review and resolve transaction claims raised by buyers.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Open Claims</CardTitle>
        </CardHeader>
        <CardBody>
          <EmptyState
            title="No open claims"
            message="When a buyer raises a dispute, it will appear here for investigation and resolution."
            action={
              <LinkButton to="/admin" variant="outline" size="sm">
                Back to dashboard
              </LinkButton>
            }
          />
        </CardBody>
      </Card>
    </div>
  );
}

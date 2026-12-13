import { Card, CardBody, CardHeader, CardTitle } from "../../components/ui/Card";
import { LinkButton } from "../../components/ui/Button";
import { EmptyState, ErrorState, Spinner } from "../../components/ui/States";
import { useAuth } from "../../context/auth-context";
import { useAdminUsers } from "../../hooks/queries";
import { formatRelativeTime, maskEmail } from "../../utils/format";

const roleTone: Record<string, string> = {
  admin: "bg-primary-50 text-primary-700",
  seller: "bg-green-50 text-green-700",
  buyer: "bg-slate-100 text-slate-700",
};

export default function AdminUsersPage() {
  const { user } = useAuth();
  const { data, isPending, isError } = useAdminUsers(!!user);

  const users = data?.items ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">User Directory</h1>
          <p className="mt-1 text-sm text-muted">View platform members, their roles, and account status.</p>
        </div>
        <LinkButton to="/admin" variant="outline" size="sm">
          Back to dashboard
        </LinkButton>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Members ({users.length})</CardTitle>
        </CardHeader>
        <CardBody>
          {isPending ? (
            <Spinner label="Loading users…" />
          ) : isError ? (
            <ErrorState message="Could not load the user directory." />
          ) : users.length === 0 ? (
            <EmptyState title="No users found" message="Registered members will appear here." />
          ) : (
            <div className="divide-y divide-line">
              {users.map((member) => (
                <div key={member.id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium text-ink">{maskEmail(member.email)}</p>
                    <p className="text-xs text-muted">Joined {formatRelativeTime(member.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-medium capitalize ${roleTone[member.role] ?? roleTone.buyer}`}
                    >
                      {member.role}
                    </span>
                    <span className={`text-xs ${member.status === "active" ? "text-success" : "text-danger"}`}>
                      {member.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

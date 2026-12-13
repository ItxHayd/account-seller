import { Card, CardBody, CardHeader, CardTitle } from "../../components/ui/Card";
import Button, { LinkButton } from "../../components/ui/Button";
import { VerificationBadge } from "../../components/ui/Badge";
import { ErrorState, Spinner } from "../../components/ui/States";
import { useSellerVerification, useSubmitVerification } from "../../hooks/queries";
import { useAuth } from "../../context/auth-context";

export default function SellerVerificationPage() {
  const { user } = useAuth();
  const { data: verification, isPending, isError } = useSellerVerification(!!user);
  const submitVerification = useSubmitVerification();

  if (isPending) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Spinner label="Loading verification status…" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <ErrorState message="Could not load your verification status." />
      </div>
    );
  }

  const isVerified = verification?.status === "verified";
  const isPendingReview = verification?.status === "pending";

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Identity Verification</h1>
          <p className="mt-1 text-sm text-muted">Verification build trust with buyers and is required for large listings.</p>
        </div>
        <LinkButton to="/seller" variant="outline" size="sm">Back</LinkButton>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Current Status</CardTitle>
          {verification && <VerificationBadge status={verification.status} />}
        </CardHeader>
        <CardBody className="space-y-6">
          {isVerified ? (
            <div className="rounded-lg bg-green-50 p-4 text-sm text-green-800">
              Your identity has been verified. You can now list assets with the "Verified Seller" badge.
            </div>
          ) : isPendingReview ? (
            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
              Your documents are currently under review by our compliance team. This typically takes 24-48 hours.
            </div>
          ) : (
            <>
              <p className="text-sm text-slate-600">
                To maintain a safe marketplace, we require sellers to verify their identity. You will need to
                upload a valid government-issued ID and a proof of address.
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-ink">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700">1</span>
                  Government-issued photo ID
                </div>
                <div className="flex items-center gap-2 text-sm text-ink">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700">2</span>
                  Recent utility bill or bank statement
                </div>
                <div className="flex items-center gap-2 text-sm text-ink">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-100 text-[10px] font-bold text-primary-700">3</span>
                  Selfie for liveness verification
                </div>
              </div>
              <Button
                className="w-full"
                loading={submitVerification.isPending}
                onClick={() => submitVerification.mutate({})}
              >
                Submit documents for review
              </Button>
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

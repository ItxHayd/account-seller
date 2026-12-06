import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { useAuth } from "../../context/auth-context";
import { LinkButton } from "../../components/ui/Button";
import { Card, CardBody } from "../../components/ui/Card";
import { Spinner } from "../../components/ui/States";

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const { verifyEmail } = useAuth();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("No verification token was provided in the link.");
      return;
    }
    let cancelled = false;
    void verifyEmail(token)
      .then(() => {
        if (!cancelled) setStatus("success");
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setStatus("error");
          setMessage(err instanceof Error ? err.message : "Email verification failed.");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [token, verifyEmail]);

  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <Card>
        <CardBody className="py-10">
          {status === "loading" && <Spinner label="Verifying your email address…" />}

          {status === "success" && (
            <div className="space-y-4">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-green-50 text-success">
                <CheckCircle2 className="h-6 w-6" aria-hidden />
              </span>
              <h1 className="text-xl font-bold text-ink">Email verified successfully</h1>
              <p className="text-sm text-slate-600">Your account is fully active and ready to transact.</p>
              <div className="pt-2">
                <LinkButton to="/buyer">Go to dashboard</LinkButton>
              </div>
            </div>
          )}

          {status === "error" && (
            <div className="space-y-4">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-red-50 text-danger">
                <TriangleAlert className="h-6 w-6" aria-hidden />
              </span>
              <h1 className="text-xl font-bold text-ink">Verification failed</h1>
              <p className="text-sm text-slate-600">{message}</p>
              <div className="pt-2">
                <LinkButton to="/contact" variant="outline">Contact support</LinkButton>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

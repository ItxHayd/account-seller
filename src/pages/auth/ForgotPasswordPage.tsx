import { useState } from "react";
import { Link } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/auth-context";
import Button, { LinkButton } from "../../components/ui/Button";
import { Card, CardBody } from "../../components/ui/Card";
import { Input } from "../../components/ui/Field";

export default function ForgotPasswordPage() {
  const { requestPasswordReset } = useAuth();
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await requestPasswordReset(email);
      setSubmitted(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Password reset request failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2.5">
          <ShieldCheck className="h-6 w-6 text-primary-600" aria-hidden />
          <h1 className="text-2xl font-bold tracking-tight text-ink">Reset your password</h1>
        </div>
        <p className="mt-2 text-sm text-slate-600">We will send a secure reset link to your email.</p>
      </div>

      <Card className="mt-8">
        <CardBody>
          {submitted ? (
            <div className="space-y-4 text-center">
              <p className="text-sm text-slate-700">
                If an account exists for <span className="font-semibold text-ink">{email}</span>, you will
                receive password reset instructions shortly.
              </p>
              <LinkButton to="/auth/login" variant="secondary" className="w-full">
                Return to sign in
              </LinkButton>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              {error && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-danger">
                  {error}
                </div>
              )}
              <Input
                label="Email address"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <Button type="submit" loading={loading} className="w-full">
                Send reset link
              </Button>
              <div className="text-center pt-2">
                <Link to="/auth/login" className="text-sm font-medium text-primary-700 hover:text-primary-800">
                  Back to sign in
                </Link>
              </div>
            </form>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

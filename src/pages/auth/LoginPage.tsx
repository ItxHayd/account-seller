import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/auth-context";
import { getBrandName } from "../../lib/brand";
import Button from "../../components/ui/Button";
import { Card, CardBody } from "../../components/ui/Card";
import { Input } from "../../components/ui/Field";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string })?.from ?? "/buyer";
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setError("");
    try {
      await login(values.email, values.password);
      navigate(from, { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Sign in failed. Check your details and try again.");
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2.5">
          <ShieldCheck className="h-6 w-6 text-primary-600" aria-hidden />
          <h1 className="text-2xl font-bold tracking-tight text-ink">Sign in to {getBrandName()}</h1>
        </div>
        <p className="mt-2 text-sm text-slate-600">Access your saved listings, enquiries and transactions.</p>
      </div>

      <Card className="mt-8">
        <CardBody>
          {error && (
            <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-danger">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Email address"
              type="email"
              autoComplete="email"
              error={errors.email?.message}
              {...register("email")}
            />
            <div>
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                error={errors.password?.message}
                {...register("password")}
              />
              <div className="mt-1.5 flex justify-end">
                <Link to="/auth/forgot-password" className="text-xs font-medium text-primary-700 hover:text-primary-800">
                  Forgot password?
                </Link>
              </div>
            </div>

            <Button type="submit" loading={isSubmitting} className="w-full">
              Sign in
            </Button>
          </form>

          <div className="mt-6 border-t border-line pt-4 text-center text-sm text-slate-600">
            Need an account?{" "}
            <Link to="/auth/register" className="font-semibold text-primary-700 hover:text-primary-800">
              Create one for free
            </Link>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

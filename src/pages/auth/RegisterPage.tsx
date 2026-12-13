import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShieldCheck, Store, ShoppingBag } from "lucide-react";
import { useAuth } from "../../context/auth-context";
import { getBrandName } from "../../lib/brand";
import type { UserRole } from "../../types";
import Button from "../../components/ui/Button";
import { Card, CardBody } from "../../components/ui/Card";
import { Input, Checkbox } from "../../components/ui/Field";

const schema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  acceptedTerms: z.boolean().refine((v) => v, { message: "You must accept the terms of service" }),
});

type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialRole: UserRole = params.get("role") === "seller" ? "seller" : "buyer";
  const [role, setRole] = useState<UserRole>(initialRole);
  const [error, setError] = useState("");
  const [confirmEmail, setConfirmEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema), defaultValues: { acceptedTerms: false } });

  const onSubmit = async (values: FormValues) => {
    setError("");
    try {
      await registerAccount({
        email: values.email,
        password: values.password,
        role,
        firstName: values.firstName,
        lastName: values.lastName,
        acceptedTerms: values.acceptedTerms,
      });
      navigate(role === "seller" ? "/seller" : "/buyer", { replace: true });
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === "email_confirmation_required") {
        setConfirmEmail(values.email);
        return;
      }
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    }
  };

  if (confirmEmail) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="text-center">
          <div className="flex items-center justify-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-primary-600" aria-hidden />
            <h1 className="text-2xl font-bold tracking-tight text-ink">Almost there</h1>
          </div>
          <p className="mt-2 text-sm text-slate-600">Your account has been created.</p>
        </div>

        <Card className="mt-8">
          <CardBody>
            <div className="rounded-lg border border-primary-200 bg-primary-50/50 p-4 text-sm text-ink">
              <p className="font-semibold">Check your inbox</p>
              <p className="mt-1 text-slate-600">
                We sent a confirmation link to <span className="font-medium text-ink">{confirmEmail}</span>. Click it to
                activate your account, then sign in to continue.
              </p>
            </div>

            <div className="mt-6 border-t border-line pt-4 text-center text-sm text-slate-600">
              <Link to="/auth/login" className="font-semibold text-primary-700 hover:text-primary-800">
                Go to sign in
              </Link>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2.5">
          <ShieldCheck className="h-6 w-6 text-primary-600" aria-hidden />
          <h1 className="text-2xl font-bold tracking-tight text-ink">Create your {getBrandName()} account</h1>
        </div>
        <p className="mt-2 text-sm text-slate-600">Join the international marketplace for verified digital assets.</p>
      </div>

      <Card className="mt-8">
        <CardBody>
          {error && (
            <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-danger">
              {error}
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium text-ink mb-2">I want to</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("buyer")}
                className={`flex items-center gap-3 rounded-lg border p-3.5 text-left transition ${
                  role === "buyer"
                    ? "border-primary-500 bg-primary-50/50 ring-2 ring-primary-200"
                    : "border-line bg-white hover:border-slate-300"
                }`}
              >
                <ShoppingBag className={`h-5 w-5 ${role === "buyer" ? "text-primary" : "text-muted"}`} aria-hidden />
                <div>
                  <p className="text-sm font-semibold text-ink">Buy assets</p>
                  <p className="text-xs text-muted">Browse & acquire</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setRole("seller")}
                className={`flex items-center gap-3 rounded-lg border p-3.5 text-left transition ${
                  role === "seller"
                    ? "border-primary-500 bg-primary-50/50 ring-2 ring-primary-200"
                    : "border-line bg-white hover:border-slate-300"
                }`}
              >
                <Store className={`h-5 w-5 ${role === "seller" ? "text-primary" : "text-muted"}`} aria-hidden />
                <div>
                  <p className="text-sm font-semibold text-ink">Sell assets</p>
                  <p className="text-xs text-muted">List & transfer</p>
                </div>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div className="grid grid-cols-2 gap-3">
              <Input label="First name" error={errors.firstName?.message} {...register("firstName")} />
              <Input label="Last name" error={errors.lastName?.message} {...register("lastName")} />
            </div>

            <Input label="Email address" type="email" error={errors.email?.message} {...register("email")} />
            <Input
              label="Password"
              type="password"
              hint="At least 8 characters"
              error={errors.password?.message}
              {...register("password")}
            />

            <Checkbox
              label={
                <span>
                  I agree to the{" "}
                  <Link to="/legal/terms" target="_blank" className="font-medium text-primary-700 underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link to="/legal/privacy" target="_blank" className="font-medium text-primary-700 underline">
                    Privacy Policy
                  </Link>
                </span>
              }
              error={errors.acceptedTerms?.message}
              {...register("acceptedTerms")}
            />

            <Button type="submit" loading={isSubmitting} className="w-full">
              Create account
            </Button>
          </form>

          <div className="mt-6 border-t border-line pt-4 text-center text-sm text-slate-600">
            Already have an account?{" "}
            <Link to="/auth/login" className="font-semibold text-primary-700 hover:text-primary-800">
              Sign in
            </Link>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

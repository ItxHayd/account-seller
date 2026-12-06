import { ShieldCheck, Scale } from "lucide-react";

/**
 * Marketing page. The shared Layout (header/footer) is applied by the router,
 * so pages render only their own content.
 */
export default function TrustPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold tracking-tight text-ink">Trust &amp; Protection</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Assetora verifies sellers and assets before they go live, and keeps every
        transaction documented from offer to handover confirmation.
      </p>

      <section className="mt-10">
        <h2 className="text-xl font-semibold text-ink">Seller Verification</h2>
        <p className="mt-2 text-slate-600">
          All sellers must complete identity verification and provide ownership
          authority evidence before listing assets. Verification status is
          visible to buyers where applicable.
        </p>
        <ul className="mt-4 space-y-2 text-slate-700">
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            Identity verification via government-issued documentation
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            Contact verification via email confirmation
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            Ownership authority declaration for digital assets
          </li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink">Asset Verification</h2>
        <p className="mt-2 text-slate-600">
          Each asset undergoes systematic checks for ownership, transferability,
          authenticity, history, and existing restrictions. Category-specific
          eligibility rules apply.
        </p>
        <ul className="mt-4 space-y-2 text-slate-700">
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            Ownership verification
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            Transferability checks
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            Authenticity verification
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            Asset history review
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
            Existing restrictions check
          </li>
        </ul>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink">Transaction Documentation</h2>
        <p className="mt-2 text-slate-600">
          Every transaction is tracked with status history, milestones, and audit
          logs. Transfer confirmation is required before completion.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink">Claims &amp; Dispute Resolution</h2>
        <p className="mt-2 text-slate-600">
          Buyers can submit claims for issues like misrepresentation,
          ownership fraud, or transfer failure. Claims are investigated with
          evidence, and remedies are determined by evidence and policy.
        </p>
        <p className="mt-2 text-sm text-slate-500">
          Assetora does not guarantee that external platforms won't suspend or
          restrict assets after purchase. This system focuses on pre-transaction
          verification and post-sale support.
        </p>
      </section>

      <div className="mt-12 flex items-start gap-2 rounded-card border border-line bg-white p-4 text-sm text-slate-600">
        <Scale className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden />
        <span>
          Draft legal content — pending professional review before launch.
        </span>
      </div>
    </div>
  );
}

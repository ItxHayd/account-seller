import { getBrandName } from "../lib/brand";
import { LinkButton } from "../components/ui/Button";

/**
 * Marketing page explaining the transaction journey. The shared Layout
 * (header/footer) is applied by the router, so this renders content only.
 */

const BUYER_STEPS = [
  { title: "Browse", detail: "Explore reviewed digital assets across categories, each screened for eligibility and transferability." },
  { title: "Evaluate", detail: "Compare revenue, age, location and verification status on the detail page before you reach out to the seller." },
  { title: "Request & pay", detail: "Send a purchase request; funds are recorded against the transaction and held while the transfer is arranged." },
  { title: "Confirm & own", detail: "Receive the credentials, confirm control of the asset, and release the sale to complete the handover." },
];

const SELLER_STEPS = [
  { title: "Register & verify", detail: "Complete identity, contact and ownership-authority checks before you can list or transact." },
  { title: "List the asset", detail: "Submit ownership evidence and a clear description; our team reviews it before it goes live." },
  { title: "Review & approve", detail: "The listing is screened for eligibility and authenticity before it reaches the marketplace." },
  { title: "Transfer & get paid", detail: "Hand over the asset securely, then receive your payout once the buyer confirms control." },
];

function StepGrid({ label, steps }: { label: string; steps: typeof BUYER_STEPS }) {
  return (
    <section className="mt-12">
      <h2 className="text-xl font-semibold text-ink sm:text-2xl">{label}</h2>
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ title, detail }, index) => (
          <div key={title} className="rounded-card border border-line bg-white p-5">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground tabular-nums">
                {index + 1}
              </span>
              <h3 className="font-semibold text-ink">{title}</h3>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 text-wrap-pretty">{detail}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function HowItWorksPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-[28px] font-bold tracking-[-0.02em] text-ink sm:text-[32px] leading-[34px]">
          How {getBrandName()} works
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600 text-wrap-pretty">
          {getBrandName()} connects verified buyers and sellers in a transparent marketplace for
          legitimate digital assets. Every listing is screened, ownership is verified, and funds move
          through escrow so both sides always know what has happened.
        </p>
      </div>

      <StepGrid label="For buyers" steps={BUYER_STEPS} />
      <StepGrid label="For sellers" steps={SELLER_STEPS} />

      <div className="mt-12 flex flex-wrap gap-3">
        <LinkButton to="/marketplace" variant="primary">
          Browse the marketplace
        </LinkButton>
        <LinkButton to="/auth/register?role=seller" variant="outline">
          Start selling
        </LinkButton>
      </div>
    </div>
  );
}

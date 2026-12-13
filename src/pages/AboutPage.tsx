import { Building2 } from "lucide-react";
import { getBrandName } from "../lib/brand";

/**
 * Marketing page. The shared Layout (header/footer) is applied by the router,
 * so pages render only their own content.
 */

const VALUES = [
  "Customer satisfaction",
  "Trust and transparency",
  "Security and privacy",
  "Legal and platform-policy compliance",
  "Fair treatment of buyers and sellers",
  "Accountability",
  "Continuous improvement",
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-[28px] font-bold tracking-[-0.02em] text-ink sm:text-[32px] leading-[34px]">About {getBrandName()}</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600 text-wrap-pretty">
          {getBrandName()} is a global marketplace for legitimate, transferable digital assets.
          We operate as an intermediary, managing each transaction from listing through
          transfer verification to post-sale protection.
        </p>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink sm:text-2xl">What we stand for</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="font-semibold text-ink">Our mission</h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 text-wrap-pretty">
              Make buying and selling digital assets safer, more transparent and more
              accessible, through rigorous verification, structured transactions and
              dependable post-sale protection.
            </p>
          </div>

          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="font-semibold text-ink">Core values</h3>
            <ul className="mt-4 space-y-2.5">
              {VALUES.map((value) => (
                <li key={value} className="flex items-start gap-2 text-sm text-slate-600">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" aria-hidden />
                  {value}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="font-semibold text-ink">How we operate</h3>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 text-wrap-pretty">
              As the party between verified buyers and sellers, {getBrandName()} verifies
              ownership, holds funds in escrow and documents every stage of the transfer,
              so both sides always know what has happened and what is still outstanding.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-12 max-w-3xl">
        <h2 className="text-xl font-semibold text-ink sm:text-2xl">Mission statement</h2>
        <p className="mt-4 max-w-[70ch] text-base leading-relaxed text-slate-700 text-wrap-pretty">
          "To become a trusted global marketplace for legitimate digital-asset
          transactions, where customers can deal with confidence because ownership,
          eligibility, transfer process and post-sale responsibilities are taken
          seriously."
        </p>
      </section>

      <div className="mt-12 flex max-w-3xl items-start gap-3 rounded-card border border-line bg-white p-4 text-sm text-slate-600">
        <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden />
        <span>© {new Date().getFullYear()} {getBrandName()}. Draft content — pending professional review before launch.</span>
      </div>
    </div>
  );
}

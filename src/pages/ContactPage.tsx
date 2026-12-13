import { useState } from "react";
import { Mail, Clock, Send, MapPin, CheckCircle } from "lucide-react";
import Button from "../components/ui/Button";
import { getBrandName } from "../lib/brand";

const INPUT_CLASS =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-base sm:text-sm text-ink " +
  "placeholder:text-slate-500 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-200";

/**
 * Marketing page. The shared Layout (header/footer) is applied by the router,
 * so pages render only their own content.
 */
export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="text-[28px] font-bold tracking-[-0.02em] text-ink sm:text-[32px] leading-[34px]">Contact us</h1>
        <p className="mt-4 text-lg leading-relaxed text-slate-600 text-wrap-pretty">
          Have questions about buying or selling an asset, or need help with a
          transaction? Reach the support team on any part of the marketplace.
        </p>
      </div>

      <section className="mt-12">
        <h2 className="text-xl font-semibold text-ink sm:text-2xl">How to reach us</h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="text-base font-semibold text-ink">Support email</h3>
            <p className="mt-4 flex items-center gap-2 text-sm text-slate-600">
              <Mail className="h-4 w-4 shrink-0 text-primary-600" aria-hidden />
              support@assetora.com
            </p>
            <p className="mt-2 text-sm text-slate-600 text-wrap-pretty">
              We reply to every inquiry within 24 to 48 hours.
            </p>
          </div>

          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="text-base font-semibold text-ink">Support form</h3>
            {sent ? (
              <div className="mt-4 flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-800">
                <CheckCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                Message received. The team will reply to the address you provided.
              </div>
            ) : (
              <form
                className="mt-4 space-y-4"
                onSubmit={(event) => {
                  event.preventDefault();
                  setSent(true);
                }}
              >
                <div>
                  <label htmlFor="contact-name" className="mb-1 block text-sm font-medium text-ink">
                    Name
                  </label>
                  <input id="contact-name" type="text" required className={INPUT_CLASS} placeholder="Your full name" />
                </div>
                <div>
                  <label htmlFor="contact-email" className="mb-1 block text-sm font-medium text-ink">
                    Email
                  </label>
                  <input id="contact-email" type="email" required className={INPUT_CLASS} placeholder="Your email address" />
                </div>
                <div>
                  <label htmlFor="contact-message" className="mb-1 block text-sm font-medium text-ink">
                    Message
                  </label>
                  <textarea id="contact-message" rows={5} required className={INPUT_CLASS} placeholder="How can we help?" />
                </div>
                <Button type="submit">
                  <Send className="h-4 w-4" aria-hidden />
                  Send message
                </Button>
              </form>
            )}
          </div>

          <div className="rounded-card border border-line bg-white p-6">
            <h3 className="text-base font-semibold text-ink">Business hours</h3>
            <p className="mt-4 flex items-center gap-2 text-sm text-slate-600">
              <Clock className="h-4 w-4 shrink-0 text-primary-600" aria-hidden />
              Monday to Friday, 9:00 AM to 6:00 PM ET
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-slate-600">
              <Clock className="h-4 w-4 shrink-0 text-primary-600" aria-hidden />
              Weekends: closed
            </p>
            <p className="mt-3 text-sm text-slate-600 text-wrap-pretty">
              Inquiries outside these hours are answered at the start of the next business day.
            </p>
          </div>
        </div>
      </section>

      <div className="mt-12 flex max-w-3xl items-start gap-3 rounded-card border border-line bg-white p-4 text-sm text-slate-600">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" aria-hidden />
        <span>© {new Date().getFullYear()} {getBrandName()}. Draft contact content — pending professional review before launch.</span>
      </div>
    </div>
  );
}

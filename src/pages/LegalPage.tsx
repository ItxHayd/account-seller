import { Link, useParams } from "react-router-dom";

/**
 * Marketing page. The shared Layout (header/footer) is applied by the router,
 * so pages render only their own content.
 */
export default function LegalPage() {
  const { slug } = useParams<{ slug: string }>();

  const legalPages: Record<string, string> = {
    terms: `<h1 className="text-3xl font-bold tracking-tight text-ink mb-4">Terms of Service</h1>
<p className="text-sm text-muted mb-6"><strong>Last Updated: December 2026</strong></p>
<p className="mb-4">These Terms of Service govern your use of the Assetora marketplace ("the Service"). By accessing or using the Service, you agree to be bound by these Terms. If you disagree with any part of the terms, you may not access the Service.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">1. Agreement to Terms</h2>
<p className="mb-4">These Terms constitute a legally binding agreement between you and Assetora. By registering an account on the Service, you agree to these Terms. If you do not agree to these Terms, do not use the Service.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">2. Service Description</h2>
<p className="mb-4">The Service is a marketplace for eligible digital assets. We facilitate transactions between buyers and sellers but do not claim to provide regulated escrow services without proper authorization.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">3. Eligibility</h2>
<p className="mb-4">Only eligible digital assets may be listed. Assets that cannot be transferred under applicable law or platform rules will be excluded. Buyers and sellers must be at least 18 years of age.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">4. User Conduct</h2>
<p className="mb-4">Users must not list or transfer assets that are prohibited by platform policy or applicable law. Providing false information about asset ownership or eligibility is prohibited.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">5. Transaction Process</h2>
<p className="mb-4">The platform manages the transaction workflow. All transactions are subject to verification, eligibility checks, and platform policy compliance. The platform charges a commission on successful transactions.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">6. Termination</h2>
<p className="mb-4">Assetora may terminate or suspend user accounts at its discretion for violation of these Terms or for any other reason.</p>`,

    privacy: `<h1 className="text-3xl font-bold tracking-tight text-ink mb-4">Privacy Policy</h1>
<p className="text-sm text-muted mb-6"><strong>Last Updated: December 2026</strong></p>
<p className="mb-4">This Privacy Policy describes how Assetora collects, uses, and protects information about users of the marketplace.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">1. Information We Collect</h2>
<ul className="list-disc list-inside space-y-1 text-slate-700 mb-4">
<li>Personal information: name, email address, phone number</li>
<li>Account information: username, password hash, profile data</li>
<li>Transaction information: purchase history, payment details</li>
<li>Asset information: listing details, verification documents</li>
<li>Usage data: IP address, browser type, pages visited</li>
</ul>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">2. How We Use Your Information</h2>
<p className="mb-4">We use information to operate the Service, process transactions, verify users, send administrative communications, and improve our services.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">3. Information Sharing</h2>
<p className="mb-4">We may share information as required by law, to protect our rights, or to investigate violations. Payment information is shared only with our integrated payment provider.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">4. Data Security</h2>
<p className="mb-4">We implement appropriate technical and organizational measures to protect user data. Sensitive verification documents are stored with restricted access.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">5. Your Rights</h2>
<p className="mb-4">You may request access to, correction of, or deletion of your personal data. Contact us at privacy@assetora.com.</p>`,

    refund: `<h1 className="text-3xl font-bold tracking-tight text-ink mb-4">Refund Policy</h1>
<p className="text-sm text-muted mb-6"><strong>Last Updated: December 2026</strong></p>
<p className="mb-4">Refunds are handled on a case-by-case basis depending on the nature of the claim, applicable law, and our policies.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">1. Eligibility</h2>
<p className="mb-4">Buyers may submit claims for: seller misrepresentation, ownership fraud, undisclosed restrictions, transfer failure, or materially inaccurate asset information.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">2. Claim Process</h2>
<p className="mb-4">Buyers may submit a claim within 30 days of transaction completion. Claims require evidence submission and will be investigated by our team.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">3. Resolution Outcomes</h2>
<p className="mb-4">Resolutions may include: partial or full refund, asset replacement, or transaction cancellation. Assetora does not guarantee refunds for all post-sale issues.</p>`,

    disputes: `<h1 className="text-3xl font-bold tracking-tight text-ink mb-4">Dispute Resolution Policy</h1>
<p className="text-sm text-muted mb-6"><strong>Last Updated: December 2026</strong></p>
<p className="mb-4">Assetora provides a structured dispute resolution process for transaction-related problems.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">1. Claim Submission</h2>
<p className="mb-4">Buyers or sellers may submit a claim for contractual problems including seller misrepresentation, ownership fraud, stolen assets, undisclosed restrictions, transfer failure, or seller reclaiming access.</p>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">2. Claim Statuses</h2>
<ul className="list-disc list-inside space-y-1 text-slate-700 mb-4">
<li><strong>Submitted:</strong> Initial claim filed</li>
<li><strong>Under Review:</strong> Being investigated by our team</li>
<li><strong>Evidence Requested:</strong> Additional documentation needed</li>
<li><strong>Resolved:</strong> Claim concluded with resolution</li>
<li><strong>Rejected:</strong> Claim does not meet criteria for resolution</li>
<li><strong>Escalated:</strong> Requires higher-level review</li>
</ul>

<h2 className="text-xl font-semibold text-ink mt-8 mb-2">3. Resolution</h2>
<p className="mb-4">Resolutions are based on evidence, contractual responsibilities, and applicable law. Our team provides written outcomes with rationale.</p>`,
  };

  const content = legalPages[slug ?? ""] ?? `<h1 className="text-3xl font-bold tracking-tight text-ink mb-4">Legal Page</h1><p className="text-slate-600">Page not found.</p>`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <ol className="flex items-center gap-1.5">
          <li><Link to="/marketplace" className="hover:text-primary-700">Home</Link></li>
          <li aria-hidden>·</li>
          <li><Link to="/legal/terms" className="hover:text-primary-700">Legal</Link></li>
          <li aria-hidden>·</li>
          <li aria-current="page" className="text-slate-500 capitalize">{slug ?? "terms"}</li>
        </ol>
      </nav>

      <div className="prose prose-lg max-w-none text-slate-700" dangerouslySetInnerHTML={{ __html: content }} />

      <div className="mt-12 flex items-start gap-2 rounded-card border border-line bg-white p-4 text-sm text-slate-600">
        <span>Draft legal content — pending professional review before launch.</span>
      </div>
    </div>
  );
}

/**
 * Brand configuration.
 *
 * Every brand-facing string resolves from an environment variable first, so the
 * whole platform can be re-skinned for a new market or entity without touching
 * component code. Set these in `.env` / `.env.production`:
 *
 *   VITE_BRAND_NAME=Assetora
 *   VITE_BRAND_LEGAL_NAME="Assetora Holdings Ltd."
 *   VITE_BRAND_TAGLINE=...
 */

const env = import.meta.env;

function readEnv(value: string | undefined, fallback: string): string {
  const trimmed = (value ?? "").trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

export const BRAND = {
  name: readEnv(env.VITE_BRAND_NAME, "Assetora"),
  legalName: readEnv(env.VITE_BRAND_LEGAL_NAME, readEnv(env.VITE_BRAND_NAME, "Assetora")),
  tagline: readEnv(
    env.VITE_BRAND_TAGLINE,
    "The international marketplace for legitimate digital assets",
  ),
  description: readEnv(
    env.VITE_BRAND_DESCRIPTION,
    "A global marketplace connecting sellers of eligible digital assets with buyers worldwide, with verification at every step.",
  ),
  supportEmail: readEnv(env.VITE_BRAND_SUPPORT_EMAIL, "support@assetora.com"),
  launchYear: readEnv(env.VITE_BRAND_LAUNCH_YEAR, "2026"),
} as const;

export const getBrandName = () => BRAND.name;
export const getBrandLegalName = () => BRAND.legalName;
export const getBrandTagline = () => BRAND.tagline;

/** "© 2026 Assetora" style copyright line used in footers. */
export const getCopyrightLine = () => `© ${new Date().getFullYear()} ${BRAND.name}`;

export default BRAND;

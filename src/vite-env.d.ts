/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL of the Assetora API, e.g. "http://localhost:4000/api" or "/api". */
  readonly VITE_API_BASE_URL?: string;
  /** When "true", the API client uses the in-browser mock backend instead of HTTP. */
  readonly VITE_USE_MOCK_API?: string;
  /** Brand-facing name shown throughout the UI. */
  readonly VITE_BRAND_NAME?: string;
  readonly VITE_BRAND_LEGAL_NAME?: string;
  readonly VITE_BRAND_TAGLINE?: string;
  readonly VITE_BRAND_DESCRIPTION?: string;
  readonly VITE_BRAND_SUPPORT_EMAIL?: string;
  readonly VITE_BRAND_LAUNCH_YEAR?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

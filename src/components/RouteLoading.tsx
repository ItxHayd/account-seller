import { SkeletonGrid } from "./ui/States";

/**
 * Suspense fallback for lazy-loaded routes. Keeps the header and footer in place
 * (they live in Layout) and previews the page body so navigation feels instant.
 */
export default function RouteLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3">
        <div className="h-8 w-56 animate-pulse rounded bg-slate-200" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-slate-100" />
      </div>
      <SkeletonGrid count={6} />
    </div>
  );
}

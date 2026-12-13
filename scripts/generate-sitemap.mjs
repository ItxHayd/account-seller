import { writeFileSync } from "node:fs";
import { join } from "node:path";

const PUBLIC_ORIGIN = process.env.SITE_ORIGIN ?? "https://assetora.com";
const LASTMOD = new Date().toISOString().split("T")[0];

// Static public routes extracted from src/router.tsx.
// Dynamic routes like /asset/:slug are intentionally omitted here because
// they require database enumeration at build time. Add them once you have
// a build-step that queries your asset table.
const STATIC_ROUTES = [
  { path: "/", priority: "1.0", changefreq: "weekly" },
  { path: "/marketplace", priority: "0.9", changefreq: "daily" },
  { path: "/how-it-works", priority: "0.8", changefreq: "monthly" },
  { path: "/trust", priority: "0.8", changefreq: "monthly" },
  { path: "/about", priority: "0.7", changefreq: "monthly" },
  { path: "/contact", priority: "0.7", changefreq: "monthly" },
  { path: "/legal/terms", priority: "0.5", changefreq: "yearly" },
  { path: "/legal/privacy", priority: "0.5", changefreq: "yearly" },
  { path: "/legal/refunds", priority: "0.5", changefreq: "yearly" },
  { path: "/legal/disputes", priority: "0.5", changefreq: "yearly" },
];

const urlset = STATIC_ROUTES.map(
  ({ path, priority, changefreq }) => `  <url>
    <loc>${PUBLIC_ORIGIN}${path}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
).join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlset}
</urlset>
`;

const outDir = join(process.cwd(), "public");
writeFileSync(join(outDir, "sitemap.xml"), xml, "utf8");

console.log(`Generated sitemap.xml with ${STATIC_ROUTES.length} static routes.`);

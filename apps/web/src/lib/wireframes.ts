/**
 * Product screens drawn as wireframes with mock data. Served by `next dev`,
 * and by a production build only when ENABLE_WIREFRAMES=1 (for a Vercel
 * preview the founder can open on a phone). Never set it in production.
 */
export function wireframesEnabled(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.ENABLE_WIREFRAMES === "1";
}

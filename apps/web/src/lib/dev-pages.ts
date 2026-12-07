/**
 * The pages that are not the product yet: the wireframes (/building,
 * /floor/*, /threshold/*), the brand specimens (/dev/brand) and the PDK
 * bench (/dev/pdk). Served everywhere, production included, while the
 * project is private in practice (founder's call, 2026-12-07).
 *
 * Set HIDE_DEV_PAGES=1 in production before the landing page launches
 * (BACKLOG, landing launch blockers); they then answer "not found".
 */
export function devPagesEnabled(): boolean {
  return process.env.HIDE_DEV_PAGES !== "1";
}

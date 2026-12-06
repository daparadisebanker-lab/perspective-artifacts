/**
 * The oxblood seal (kit A): the closing mark. One per page; it closes
 * letters, the box and the session. Never in any colour but oxblood.
 * The inner ring belongs to the large seal; small seals go without it.
 */
export function Seal({ size = 72, ring = false }: { size?: number; ring?: boolean }) {
  const inset = Math.round(size * 0.055);
  return (
    <span
      aria-hidden="true"
      className="bg-oxblood text-ivory font-display relative inline-flex shrink-0 items-center justify-center rounded-full leading-none font-light italic"
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {ring ? (
        <span className="border-seal-ring absolute rounded-full border" style={{ inset }} />
      ) : null}
      P·A
    </span>
  );
}
